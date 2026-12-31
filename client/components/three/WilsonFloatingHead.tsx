"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import {
  HEAD_MOOD_MIX,
  HEAD_MORPHS,
  HEAD_OVERLAY_MIX,
  type HeadMood,
  type HeadMorph,
  type MouthLine,
} from "@/components/three/headMorphs";

const MODEL_URL = "/models/WilsonFloatingHead.glb";

const MAX_YAW = 0.55;
const MAX_PITCH_UP = 0.28;
const MAX_PITCH_DOWN = 0.42;
const EYE_ANCHOR_Y = 0.36;
const FOCAL_SCALE = 0.85;
const MOUSE_SMOOTH_SPEED = 7;
const ROTATION_DAMP = 4.5;
const MORPH_DAMP = 10;

const LOCKED_YAW = -0.5;
const LOCKED_PITCH = -0.1;
const ASIDE_YAW = 0.42;
const ASLEEP_PITCH = 0.22;

const LID_NAMES = ["LidL", "LidR"] as const;
const LASH_NAMES = ["LashL", "LashR"] as const;
const LINE_KEYS: MouthLine[] = ["smile", "flat", "frown"];
const OVERLAY_NAMES = new Set([
  "LidL",
  "LidR",
  "LashL",
  "LashR",
  "MouthCavity",
  "MouthCover",
  "MouthLine",
  "MouthRim",
  "MouthTeeth",
]);

const OVERLAY_COLOR: Record<string, string> = {
  LidL: "#ead3c7",
  LidR: "#ead3c7",
  MouthCover: "#ead3c7",
  LashL: "#1c1210",
  LashR: "#1c1210",
  MouthLine: "#2a1814",
  MouthCavity: "#3a1816",
  MouthRim: "#8d463c",
  MouthTeeth: "#e7d9c8",
};

export interface WilsonFloatingHeadProps {
  locked?: boolean;
  mood?: HeadMood;
  talking?: boolean;
  talkBeat?: number;
  look?: "pointer" | "aside" | "front";
  bob?: boolean;
}

function findMesh(root: THREE.Object3D, name: string): THREE.Mesh | null {
  let found: THREE.Mesh | null = null;
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!found && mesh.isMesh && mesh.name === name) {
      found = mesh;
    }
  });
  return found;
}

function dampMorph(
  mesh: THREE.Mesh | null,
  key: string,
  target: number,
  delta: number,
) {
  if (!mesh?.morphTargetInfluences || !mesh.morphTargetDictionary) return;
  const index = mesh.morphTargetDictionary[key];
  if (index === undefined) return;
  mesh.morphTargetInfluences[index] = THREE.MathUtils.damp(
    mesh.morphTargetInfluences[index] ?? 0,
    target,
    MORPH_DAMP,
    delta,
  );
}

function setMorph(mesh: THREE.Mesh | null, key: string, value: number) {
  if (!mesh?.morphTargetInfluences || !mesh.morphTargetDictionary) return;
  const index = mesh.morphTargetDictionary[key];
  if (index === undefined) return;
  mesh.morphTargetInfluences[index] = value;
}

function overlayMap(mesh: THREE.Mesh): THREE.Texture | null {
  if (mesh.name !== "MouthCover") return null;
  const source = Array.isArray(mesh.material)
    ? mesh.material[0]
    : mesh.material;
  if (!source || !("emissiveMap" in source)) return null;
  const material = source as THREE.MeshStandardMaterial;
  return material.emissiveMap ?? material.map ?? null;
}

function prepareOverlayMaterial(mesh: THREE.Mesh) {
  const skin =
    mesh.name === "LidL" || mesh.name === "LidR" || mesh.name === "MouthCover";
  const cavityShade =
    mesh.name === "MouthCavity" && Boolean(mesh.geometry.attributes.color);
  const map = overlayMap(mesh);
  // The scanned head is drawn with an emissive photo texture. Lit overlays
  // shade differently and read as stickers, so the expression pieces stay unlit.
  // The mouth cover keeps the projected smile and vertex alpha so its edge can fade.
  const material = new THREE.MeshBasicMaterial({
    color:
      skin || cavityShade ? "#ffffff" : (OVERLAY_COLOR[mesh.name] ?? "#241210"),
    map,
    vertexColors: skin || cavityShade,
    transparent: skin,
    alphaTest: mesh.name === "MouthCover" ? 0.42 : 0,
    side: THREE.DoubleSide,
    depthTest: true,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    toneMapped: mesh.name === "MouthCover" || cavityShade,
  });
  if (map) map.colorSpace = THREE.SRGBColorSpace;
  mesh.material = material;
  mesh.renderOrder = mesh.name === "MouthLine" ? 4 : 3;
  if (mesh.name === "MouthRim" || mesh.name === "MouthTeeth") {
    mesh.visible = false;
  }
}

export default function WilsonFloatingHead({
  locked = false,
  mood = "idle",
  talkBeat = 0,
  look = "pointer",
  bob = true,
}: WilsonFloatingHeadProps) {
  const { scene } = useGLTF(MODEL_URL);
  const { gl } = useThree();
  const prefersReducedMotion = usePrefersReducedMotion();
  const groupRef = useRef<THREE.Group>(null);
  const mouseOffset = useRef({ x: 0, y: 0 });
  const smoothedOffset = useRef({ x: 0, y: 0 });
  const targetRotation = useRef({ x: 0, y: 0 });
  const blinkRef = useRef({ nextAt: 1.6, until: 0 });
  const clockRef = useRef(0);
  const talkOpenRef = useRef(0);
  const talkBeatRef = useRef(talkBeat);
  const talkPulseUntil = useRef(0);

  const cloned = useMemo(() => {
    const next = scene.clone(true);
    next.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.frustumCulled = false;
      if (mesh.morphTargetInfluences) {
        mesh.morphTargetInfluences = mesh.morphTargetInfluences.slice();
      }
      if (OVERLAY_NAMES.has(mesh.name)) {
        prepareOverlayMaterial(mesh);
      }
    });
    return next;
  }, [scene]);

  const morphMesh = useMemo(() => findMesh(cloned, "WilsonHead"), [cloned]);
  const lids = useMemo(
    () => LID_NAMES.map((name) => findMesh(cloned, name)),
    [cloned],
  );
  const lashes = useMemo(
    () => LASH_NAMES.map((name) => findMesh(cloned, name)),
    [cloned],
  );
  const cavity = useMemo(() => findMesh(cloned, "MouthCavity"), [cloned]);
  const cover = useMemo(() => findMesh(cloned, "MouthCover"), [cloned]);
  const line = useMemo(() => findMesh(cloned, "MouthLine"), [cloned]);
  const rim = useMemo(() => findMesh(cloned, "MouthRim"), [cloned]);
  const teeth = useMemo(() => findMesh(cloned, "MouthTeeth"), [cloned]);

  useEffect(() => {
    const canvas = gl.domElement;

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const eyeX = rect.left + rect.width / 2;
      const eyeY = rect.top + rect.height * EYE_ANCHOR_Y;
      mouseOffset.current.x = e.clientX - eyeX;
      mouseOffset.current.y = e.clientY - eyeY;
    };

    const onMouseLeave = () => {
      mouseOffset.current.x = 0;
      mouseOffset.current.y = 0;
    };

    window.addEventListener("mousemove", onMouseMove);
    document.documentElement.addEventListener("mouseleave", onMouseLeave);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [gl]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    clockRef.current += delta;
    const t = clockRef.current;
    const asleep = mood === "asleep";

    if (locked) {
      targetRotation.current.y = LOCKED_YAW;
      targetRotation.current.x = LOCKED_PITCH;
    } else if (asleep) {
      targetRotation.current.y = 0.08;
      targetRotation.current.x = ASLEEP_PITCH;
    } else if (look === "aside") {
      targetRotation.current.y = ASIDE_YAW;
      targetRotation.current.x = -0.04;
    } else if (look === "front") {
      targetRotation.current.y = 0;
      targetRotation.current.x = 0;
    } else {
      const mouseBlend = 1 - Math.exp(-MOUSE_SMOOTH_SPEED * delta);
      smoothedOffset.current.x = THREE.MathUtils.lerp(
        smoothedOffset.current.x,
        mouseOffset.current.x,
        mouseBlend,
      );
      smoothedOffset.current.y = THREE.MathUtils.lerp(
        smoothedOffset.current.y,
        mouseOffset.current.y,
        mouseBlend,
      );

      const rect = gl.domElement.getBoundingClientRect();
      const focal = Math.max(rect.width * FOCAL_SCALE, 60);
      const { x: dx, y: dy } = smoothedOffset.current;

      targetRotation.current.y = THREE.MathUtils.clamp(
        Math.atan2(dx, focal),
        -MAX_YAW,
        MAX_YAW,
      );
      targetRotation.current.x = THREE.MathUtils.clamp(
        Math.atan2(dy, focal),
        -MAX_PITCH_UP,
        MAX_PITCH_DOWN,
      );
    }

    groupRef.current.rotation.y = THREE.MathUtils.damp(
      groupRef.current.rotation.y,
      targetRotation.current.y,
      ROTATION_DAMP,
      delta,
    );
    groupRef.current.rotation.x = THREE.MathUtils.damp(
      groupRef.current.rotation.x,
      targetRotation.current.x,
      ROTATION_DAMP,
      delta,
    );

    const bobAmp =
      prefersReducedMotion || !bob
        ? 0
        : asleep
          ? 0.018
          : mood === "run"
            ? 0.05
            : mood === "panting"
              ? 0.03
              : 0.035;
    const bobSpeed = asleep
      ? 1.1
      : mood === "run"
        ? 2.6
        : mood === "panting"
          ? 2.3
          : 1.7;
    groupRef.current.position.y = THREE.MathUtils.damp(
      groupRef.current.position.y,
      -1 + Math.sin(t * bobSpeed) * bobAmp,
      6,
      delta,
    );

    if (!morphMesh?.morphTargetInfluences || !morphMesh.morphTargetDictionary) {
      return;
    }

    const mix = HEAD_MOOD_MIX[mood];
    const overlay = HEAD_OVERLAY_MIX[mood];
    const breathing = mood === "talking" || mood === "panting";
    const influences = morphMesh.morphTargetInfluences;
    const dict = morphMesh.morphTargetDictionary;

    let blink = mix.blink ?? 0;
    if (!asleep && mood !== "sneeze" && !prefersReducedMotion) {
      if (t >= blinkRef.current.nextAt && blinkRef.current.until === 0) {
        blinkRef.current.until = t + 0.12;
        blinkRef.current.nextAt = t + 2.4 + Math.random() * 2.8;
      }
      if (blinkRef.current.until > 0) {
        if (t <= blinkRef.current.until) blink = 1;
        else blinkRef.current.until = 0;
      }
    }

    if (talkBeat !== talkBeatRef.current) {
      talkBeatRef.current = talkBeat;
      talkPulseUntil.current = t + 0.16;
    }
    const pulse = t < talkPulseUntil.current ? 1 : 0;
    const syllable = prefersReducedMotion
      ? 0.38
      : mood === "panting"
        ? Math.min(1, 0.18 + 0.62 * (0.5 + 0.5 * Math.sin(t * 4.4)))
        : Math.min(
            1,
            0.22 + 0.55 * (0.5 + 0.5 * Math.sin(t * 9.2)) + 0.28 * pulse,
          );
    const talkTarget = breathing ? syllable : 0;
    talkOpenRef.current = THREE.MathUtils.damp(
      talkOpenRef.current,
      talkTarget,
      prefersReducedMotion ? 8 : 14,
      delta,
    );
    const talkOpen = talkOpenRef.current;

    for (const name of HEAD_MORPHS) {
      const index = dict[name];
      if (index === undefined) continue;
      let target = mix[name as HeadMorph] ?? 0;
      if (name === "blink") target = Math.max(target, blink);
      if (
        name === "jawOpen" &&
        (mood === "talking" ||
          mood === "panting" ||
          mood === "laugh" ||
          mood === "surprised" ||
          mood === "sneeze")
      ) {
        // The mouth overlay is seated on the rest smile.
        // Opening the jaw slides the painted teeth out from under it.
        target = Math.min(target, 0.03);
      }
      if (name === "jawWide" && mood === "shout") {
        target = Math.min(target, 0.04);
      }
      if (name === "lipsOpen" && (mood === "talking" || mood === "panting")) {
        target = Math.min(target, 0.04);
      }
      influences[index] = THREE.MathUtils.damp(
        influences[index] ?? 0,
        target,
        MORPH_DAMP,
        delta,
      );
    }

    const lidClose = Math.max(overlay.lids, blink);
    const lidSquint = overlay.squint;
    for (const lid of lids) {
      dampMorph(lid, "close", lidClose, delta);
      dampMorph(lid, "squint", lidClose > 0.5 ? 0 : lidSquint, delta);
    }
    for (const lash of lashes) {
      dampMorph(lash, "close", lidClose, delta);
    }

    let cavityOpen = overlay.cavity;
    let cavityWide = overlay.wide;
    let cavityShock = overlay.shock;
    if (breathing) {
      // Cover stays on the face. talkShut and talk are both seated poses,
      // so blending them opens the lips instead of sliding the patch out.
      cavityOpen = 0;
      cavityWide = 0;
      cavityShock = 0;
      setMorph(cover, "close", 0);
      setMorph(cover, "open", 0);
      setMorph(cover, "wide", 0);
      setMorph(cover, "shock", 0);
      setMorph(cover, "talkShut", 1 - talkOpen);
      setMorph(cover, "talk", talkOpen);
      setMorph(cavity, "talkShut", 1 - talkOpen);
      setMorph(cavity, "talk", talkOpen);
      setMorph(cavity, "open", 0);
      setMorph(cavity, "wide", 0);
      setMorph(cavity, "shock", 0);
      setMorph(rim, "talkShut", 0);
      setMorph(rim, "talk", 0);
      setMorph(rim, "open", 0);
      setMorph(rim, "wide", 0);
      setMorph(rim, "shock", 0);
      setMorph(teeth, "talkShut", 0);
      setMorph(teeth, "talk", 0);
      setMorph(teeth, "open", 0);
      setMorph(teeth, "wide", 0);
      setMorph(teeth, "shock", 0);
    } else {
      dampMorph(cavity, "open", cavityOpen, delta);
      dampMorph(cavity, "wide", cavityWide, delta);
      dampMorph(cavity, "shock", cavityShock, delta);
      dampMorph(cavity, "talk", 0, delta);
      dampMorph(cavity, "talkShut", 0, delta);
      const coverOpen = overlay.cover > 0.5 ? 0 : cavityOpen;
      const coverWide = overlay.cover > 0.5 ? 0 : cavityWide;
      const coverShock = overlay.cover > 0.5 ? 0 : cavityShock;
      dampMorph(cover, "close", overlay.cover, delta);
      dampMorph(cover, "open", coverOpen, delta);
      dampMorph(cover, "wide", coverWide, delta);
      dampMorph(cover, "shock", coverShock, delta);
      dampMorph(cover, "talk", 0, delta);
      dampMorph(cover, "talkShut", 0, delta);
      dampMorph(rim, "open", 0, delta);
      dampMorph(rim, "wide", 0, delta);
      dampMorph(rim, "shock", 0, delta);
      dampMorph(rim, "talk", 0, delta);
      dampMorph(rim, "talkShut", 0, delta);
      dampMorph(teeth, "open", 0, delta);
      dampMorph(teeth, "wide", 0, delta);
      dampMorph(teeth, "shock", 0, delta);
      dampMorph(teeth, "talk", 0, delta);
      dampMorph(teeth, "talkShut", 0, delta);
    }
    for (const key of LINE_KEYS) {
      dampMorph(line, key, overlay.line === key ? overlay.cover : 0, delta);
    }
  });

  return (
    <group ref={groupRef} position={[0, -1, 0]} scale={0.9}>
      <primitive object={cloned} />
    </group>
  );
}

useGLTF.preload(MODEL_URL);
