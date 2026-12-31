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
]);

const OVERLAY_COLOR: Record<string, string> = {
	LidL: "#ead3c7",
	LidR: "#ead3c7",
	MouthCover: "#ead3c7",
	LashL: "#1c1210",
	LashR: "#1c1210",
	MouthLine: "#2a1814",
	MouthCavity: "#241210",
	MouthRim: "#3a1c16",
};

export interface WilsonFloatingHeadProps {
	locked?: boolean;
	mood?: HeadMood;
	talking?: boolean;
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

function prepareOverlayMaterial(mesh: THREE.Mesh) {
	const skin =
		mesh.name === "LidL" || mesh.name === "LidR" || mesh.name === "MouthCover";
	// The scanned head is drawn with an emissive photo texture. Lit overlays
	// shade differently and read as stickers, so the expression pieces stay unlit.
	const material = new THREE.MeshBasicMaterial({
		color: skin ? "#ffffff" : (OVERLAY_COLOR[mesh.name] ?? "#241210"),
		vertexColors: skin,
		transparent: skin,
		alphaTest: 0,
		side: THREE.DoubleSide,
		depthTest: true,
		depthWrite: true,
		polygonOffset: true,
		polygonOffsetFactor: -2,
		polygonOffsetUnits: -2,
		toneMapped: false,
	});
	mesh.material = material;
	mesh.renderOrder = mesh.name === "MouthLine" ? 4 : 3;
}

export default function WilsonFloatingHead({
	locked = false,
	mood = "idle",
	talking = false,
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
		const speaking = talking || mood === "talking" || mood === "laugh";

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

		const bobAmp = prefersReducedMotion || !bob ? 0 : asleep ? 0.018 : 0.035;
		const bobSpeed = asleep ? 1.1 : 1.7;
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

		const talkWave =
			speaking && !prefersReducedMotion
				? 0.28 + 0.42 * (0.5 + 0.5 * Math.sin(t * 11.5))
				: speaking
					? 0.55
					: 0;

		for (const name of HEAD_MORPHS) {
			const index = dict[name];
			if (index === undefined) continue;
			let target = mix[name as HeadMorph] ?? 0;
			if (name === "blink") target = Math.max(target, blink);
			if (name === "jawOpen" && speaking) {
				target = Math.max(target, talkWave);
			}
			if (name === "lipsOpen" && speaking) {
				target = Math.max(target, talkWave * 0.8);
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
		if (mood === "talking" || (speaking && mood !== "laugh" && mood !== "shout")) {
			// The painted smile is wider than the small open hole, so talking uses
			// the wide mouth and keeps it open enough to hide the teeth.
			cavityOpen = 0;
			cavityWide = prefersReducedMotion
				? 0.88
				: Math.max(0.72, Math.min(1, talkWave + 0.4));
			cavityShock = 0;
		}
		dampMorph(cavity, "open", cavityOpen, delta);
		dampMorph(cavity, "wide", cavityWide, delta);
		dampMorph(cavity, "shock", cavityShock, delta);
		const coverOpen = overlay.cover > 0.5 ? 0 : cavityOpen;
		const coverWide = overlay.cover > 0.5 ? 0 : cavityWide;
		const coverShock = overlay.cover > 0.5 ? 0 : cavityShock;
		dampMorph(cover, "close", overlay.cover, delta);
		dampMorph(cover, "open", coverOpen, delta);
		dampMorph(cover, "wide", coverWide, delta);
		dampMorph(cover, "shock", coverShock, delta);
		dampMorph(rim, "open", coverOpen, delta);
		dampMorph(rim, "wide", coverWide, delta);
		dampMorph(rim, "shock", coverShock, delta);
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
