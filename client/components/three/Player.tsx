"use client";

import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import {
  BOUNDARY_RADIUS,
  PLAYER_RADIUS,
  PLAYER_EYE_HEIGHT,
  PLAYER_WALK_SPEED,
  PLAYER_RUN_SPEED,
  PLAYER_EXHAUSTED_SPEED,
  PLAYER_GRAVITY,
  PLAYER_JUMP_VELOCITY,
  PLAYER_JUMP_COST,
  PLAYER_COYOTE_TIME,
  PLAYER_JUMP_BUFFER,
  STAMINA_RUN_DRAIN,
  STAMINA_IDLE_RECOVER,
  STAMINA_WALK_RECOVER,
  STAMINA_EXHAUSTED,
  STAMINA_RUN_RESUME,
  STAMINA_RECOVERING,
  RUN_FOV,
  WALK_FOV,
  WELCOME_ZONE,
  STATIONS,
  SCROLL_ARRIVAL_DISTANCE,
  SCROLL_TRAVEL_DURATION,
  SCROLL_LOOK_Y,
  SCROLL_COOLDOWN,
  getStationBoxColliders,
  getStationWorldCollider,
} from "./constants";
import { moveWithBoxCollisions } from "./collision";
import {
  moodFromLocomotion,
  staminaAfter,
  type LocomotionGait,
} from "./locomotion";
import { useStationStore } from "@/stores/useStationStore";
import { useLocomotionStore } from "@/stores/useLocomotionStore";

const moveVec = new THREE.Vector3();
const forwardVec = new THREE.Vector3();
const rightVec = new THREE.Vector3();
const rayDir = new THREE.Vector3();
const raycaster = new THREE.Raycaster();
const STATION_COLLIDERS = getStationBoxColliders();

// Scratch objects reused while building scroll-travel targets.
const travelMatrix = new THREE.Matrix4();
const travelDirVec = new THREE.Vector3();
const travelLookAt = new THREE.Vector3();

// Head-bob tuning. The bob runs on its own continuous time/phase so it stays
// smooth regardless of frame-rate, and its intensity eases in/out separately
// from the actual walking movement.
const BOB_FREQUENCY = 9; // oscillations speed (radians/sec scale)
const BOB_VERTICAL = 0.06; // peak vertical offset (meters)
const BOB_LATERAL = 0.035; // peak side-to-side sway (meters)
const BOB_RAMP = 6; // how fast the bob eases in when walking / out when idle
const RUN_BOB_FREQUENCY = 13.5;
const RUN_BOB_VERTICAL = 0.09;
const RUN_BOB_LATERAL = 0.05;

interface PlayerProps {
  onWelcomeZoneChange: (inside: boolean) => void;
  onLockChange: (locked: boolean) => void;
  onSectionClick: (id: string) => void;
  onHoverChange: (id: string | null) => void;
  expandedPanel: string | null;
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export default function Player({
  onWelcomeZoneChange,
  onLockChange,
  onSectionClick,
  onHoverChange,
  expandedPanel,
}: PlayerProps) {
  const { camera, gl, scene } = useThree();
  const prefersReducedMotion = usePrefersReducedMotion();
  const keys = useRef<Record<string, boolean>>({});
  const isLocked = useRef(false);
  const inWelcome = useRef(false);
  const euler = useRef(new THREE.Euler(0, 0, 0, "YXZ"));
  const clock = useRef(new THREE.Clock());
  // Logical (un-bobbed) player position — movement & collision act on this so
  // the bob offset never feeds back into the player's real position.
  const basePos = useRef(new THREE.Vector3());
  const verticalVel = useRef(0);
  const grounded = useRef(true);
  const coyoteLeft = useRef(0);
  const jumpBuffer = useRef(0);
  const stamina = useRef(1);
  const exhausted = useRef(false);
  const recovering = useRef(false);
  const bobPhase = useRef(0);
  const bobIntensity = useRef(0);
  const hitTargets = useRef<THREE.Mesh[]>([]);
  const hoveredRef = useRef<string | null>(null);
  const expandedPanelRef = useRef(expandedPanel);
  expandedPanelRef.current = expandedPanel;
  const reducedMotionRef = useRef(prefersReducedMotion);
  reducedMotionRef.current = prefersReducedMotion;

  // Scroll-to-travel auto-walk state. `tourIndex` tracks the station we're
  // heading to / parked at along the ordered STATIONS path (-1 = spawn).
  const tourIndex = useRef(-1);
  const traveling = useRef(false);
  const travelElapsed = useRef(0);
  const lastWheel = useRef(0);
  const startPos = useRef(new THREE.Vector3());
  const targetPos = useRef(new THREE.Vector3());
  const startQuat = useRef(new THREE.Quaternion());
  const targetQuat = useRef(new THREE.Quaternion());

  const publishLocomotion = (
    gait: LocomotionGait,
    nextStamina: number,
    nextRecovering: boolean,
    nextExhausted: boolean,
    nextGrounded: boolean,
  ) => {
    useLocomotionStore.getState().setSnapshot({
      gait,
      stamina: nextStamina,
      recovering: nextRecovering,
      exhausted: nextExhausted,
      grounded: nextGrounded,
      mood: moodFromLocomotion({
        gait,
        stamina: nextStamina,
        recovering: nextRecovering,
        exhausted: nextExhausted,
      }),
    });
    const hud = document.querySelector("[data-locomotion]");
    if (hud instanceof HTMLElement) {
      hud.dataset.playerX = basePos.current.x.toFixed(3);
      hud.dataset.playerY = basePos.current.y.toFixed(3);
      hud.dataset.playerZ = basePos.current.z.toFixed(3);
    }
  };

  // Create invisible hit targets over each station's computer table so the
  // center-ray can detect what the player is aiming at while pointer-locked.
  useEffect(() => {
    const targets = STATIONS.map((station) => {
      const collider = getStationWorldCollider(station.id);
      const geo = new THREE.BoxGeometry(
        collider.halfWidth * 2 + 0.35,
        collider.height + 0.2,
        collider.halfDepth * 2 + 0.35,
      );
      const mat = new THREE.MeshBasicMaterial({ visible: false });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(
        station.position[0],
        collider.centerY,
        station.position[2],
      );
      mesh.userData.sectionId = station.id;
      scene.add(mesh);
      return mesh;
    });
    hitTargets.current = targets;

    return () => {
      for (const mesh of targets) {
        scene.remove(mesh);
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
      }
    };
  }, [scene]);

  useEffect(() => {
    const canvas = gl.domElement;
    if (!canvas) return;

    camera.position.set(
      WELCOME_ZONE.x,
      PLAYER_EYE_HEIGHT,
      WELCOME_ZONE.z + 4.5,
    );
    basePos.current.copy(camera.position);
    camera.rotation.set(-Math.PI / 50, 0, 0);
    useLocomotionStore.getState().reset();

    const onLock = () => {
      isLocked.current = document.pointerLockElement === canvas;
      onLockChange(isLocked.current);
      if (!isLocked.current) {
        hoveredRef.current = null;
        onHoverChange(null);
      }
    };

    const onMouse = (e: MouseEvent) => {
      if (document.pointerLockElement !== canvas) return;
      // Let the scroll-travel slerp own the orientation while gliding.
      if (traveling.current) return;
      euler.current.setFromQuaternion(camera.quaternion);
      euler.current.y -= e.movementX * 0.002;
      euler.current.x -= e.movementY * 0.002;
      euler.current.x = Math.max(
        -Math.PI / 2.5,
        Math.min(Math.PI / 2.5, euler.current.x),
      );
      camera.quaternion.setFromEuler(euler.current);
    };

    const onClick = () => {
      if (document.pointerLockElement) {
        if (hoveredRef.current) {
          onSectionClick(hoveredRef.current);
        }
      } else if (!expandedPanelRef.current) {
        canvas.requestPointerLock();
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) jumpBuffer.current = PLAYER_JUMP_BUFFER;
      }
      keys.current[e.code] = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    const onBlur = () => {
      keys.current = {};
    };

    // Build the camera glide toward a station: stop a few units in front of
    // its desk and orient to face it. `dir` comes from the live camera pos, so
    // scrolling back automatically turns the camera around and walks it back.
    const beginTravel = (station: (typeof STATIONS)[number]) => {
      startPos.current.copy(basePos.current);
      startPos.current.y = PLAYER_EYE_HEIGHT;
      startQuat.current.copy(camera.quaternion);

      travelDirVec.set(
        station.position[0] - basePos.current.x,
        0,
        station.position[2] - basePos.current.z,
      );
      if (travelDirVec.lengthSq() < 1e-6) {
        travelDirVec.set(0, 0, -1);
      }
      travelDirVec.normalize();

      targetPos.current.set(
        station.position[0] - travelDirVec.x * SCROLL_ARRIVAL_DISTANCE,
        PLAYER_EYE_HEIGHT,
        station.position[2] - travelDirVec.z * SCROLL_ARRIVAL_DISTANCE,
      );

      travelLookAt.set(station.position[0], SCROLL_LOOK_Y, station.position[2]);
      travelMatrix.lookAt(targetPos.current, travelLookAt, camera.up);
      targetQuat.current.setFromRotationMatrix(travelMatrix);

      travelElapsed.current = 0;
      traveling.current = true;
      verticalVel.current = 0;
      grounded.current = true;
      jumpBuffer.current = 0;
    };

    const onWheel = (e: WheelEvent) => {
      if (expandedPanelRef.current || traveling.current) return;
      e.preventDefault();
      const now = performance.now() / 1000;
      if (now - lastWheel.current < SCROLL_COOLDOWN) return;
      lastWheel.current = now;

      if (e.deltaY === 0) return;
      const dir = Math.sign(e.deltaY);
      const next = Math.max(
        0,
        Math.min(STATIONS.length - 1, tourIndex.current + dir),
      );
      if (next === tourIndex.current) return;
      tourIndex.current = next;
      beginTravel(STATIONS[next]);
    };

    canvas.addEventListener("click", onClick);
    document.addEventListener("pointerlockchange", onLock);
    document.addEventListener("mousemove", onMouse);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    window.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      canvas.removeEventListener("click", onClick);
      document.removeEventListener("pointerlockchange", onLock);
      document.removeEventListener("mousemove", onMouse);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("wheel", onWheel);
      if (document.pointerLockElement === canvas) {
        document.exitPointerLock();
      }
      useLocomotionStore.getState().reset();
    };
  }, [camera, gl, onLockChange, onSectionClick, onHoverChange]);

  useFrame(() => {
    const dt = Math.min(clock.current.getDelta(), 0.1);
    const k = keys.current;
    const panelOpen = Boolean(expandedPanelRef.current);
    const perspective = camera as THREE.PerspectiveCamera;

    const applyFov = (running: boolean) => {
      if (!perspective.isPerspectiveCamera) return;
      const target = reducedMotionRef.current
        ? WALK_FOV
        : running
          ? RUN_FOV
          : WALK_FOV;
      const next = THREE.MathUtils.damp(perspective.fov, target, 8, dt);
      if (Math.abs(next - perspective.fov) > 0.01) {
        perspective.fov = next;
        perspective.updateProjectionMatrix();
      }
    };

    // Scroll-to-travel glide takes over the camera while active, suspending
    // WASD movement and head-bob for the duration of the hop.
    if (traveling.current) {
      travelElapsed.current += dt;
      const raw = Math.min(1, travelElapsed.current / SCROLL_TRAVEL_DURATION);
      const t = raw * raw * (3 - 2 * raw); // smoothstep ease in/out

      camera.position.lerpVectors(startPos.current, targetPos.current, t);
      camera.quaternion.slerpQuaternions(
        startQuat.current,
        targetQuat.current,
        t,
      );
      applyFov(false);

      stamina.current = staminaAfter({
        stamina: stamina.current,
        dt,
        running: false,
        walking: true,
        jumped: false,
        runDrain: STAMINA_RUN_DRAIN,
        jumpCost: PLAYER_JUMP_COST,
        idleRecover: STAMINA_IDLE_RECOVER,
        walkRecover: STAMINA_WALK_RECOVER,
      });
      if (stamina.current >= STAMINA_RUN_RESUME) exhausted.current = false;
      recovering.current = stamina.current < STAMINA_RECOVERING;
      publishLocomotion(
        "walk",
        stamina.current,
        recovering.current,
        exhausted.current,
        true,
      );

      if (raw >= 1) {
        traveling.current = false;
        basePos.current.copy(targetPos.current);
        bobPhase.current = 0;
        bobIntensity.current = 0;
        verticalVel.current = 0;
        grounded.current = true;
        // Re-sync mouse-look so free roam continues from the arrival heading.
        euler.current.setFromQuaternion(camera.quaternion);
        const arrived = STATIONS[tourIndex.current];
        if (arrived) useStationStore.getState().markVisited(arrived.id);
      }
      return;
    }

    camera.getWorldDirection(forwardVec);
    forwardVec.y = 0;
    forwardVec.normalize();
    rightVec.crossVectors(forwardVec, camera.up).normalize();

    const f = panelOpen
      ? 0
      : Number(Boolean(k.KeyW || k.ArrowUp)) -
        Number(Boolean(k.KeyS || k.ArrowDown));
    const s = panelOpen
      ? 0
      : Number(Boolean(k.KeyD || k.ArrowRight)) -
        Number(Boolean(k.KeyA || k.ArrowLeft));
    const wantsMove = f !== 0 || s !== 0;
    const wantsRun = Boolean(k.ShiftLeft || k.ShiftRight);
    const canRun =
      wantsMove &&
      wantsRun &&
      !exhausted.current &&
      stamina.current > STAMINA_EXHAUSTED;
    const running = canRun;
    const walking = wantsMove && !running;
    const moveSpeed = exhausted.current
      ? PLAYER_EXHAUSTED_SPEED
      : running
        ? PLAYER_RUN_SPEED
        : PLAYER_WALK_SPEED;

    if (jumpBuffer.current > 0) jumpBuffer.current -= dt;
    if (grounded.current) coyoteLeft.current = PLAYER_COYOTE_TIME;
    else coyoteLeft.current = Math.max(0, coyoteLeft.current - dt);

    let jumped = false;
    if (
      !panelOpen &&
      jumpBuffer.current > 0 &&
      coyoteLeft.current > 0 &&
      stamina.current >= PLAYER_JUMP_COST
    ) {
      verticalVel.current = PLAYER_JUMP_VELOCITY;
      grounded.current = false;
      coyoteLeft.current = 0;
      jumpBuffer.current = 0;
      jumped = true;
    }

    const speed = moveSpeed * dt;
    moveVec.set(0, 0, 0);
    if (f) moveVec.addScaledVector(forwardVec, f * speed);
    if (s) moveVec.addScaledVector(rightVec, s * speed);

    let nextX = basePos.current.x + moveVec.x;
    let nextZ = basePos.current.z + moveVec.z;

    // Circular boundary — re-project inside the ring so the player can't wander off.
    const maxR = BOUNDARY_RADIUS - PLAYER_RADIUS;
    const distSq = nextX * nextX + nextZ * nextZ;
    if (distSq > maxR * maxR) {
      const dist = Math.sqrt(distSq);
      nextX = (nextX / dist) * maxR;
      nextZ = (nextZ / dist) * maxR;
    }

    ({ x: nextX, z: nextZ } = moveWithBoxCollisions(
      basePos.current.x,
      basePos.current.z,
      nextX,
      nextZ,
      PLAYER_RADIUS,
      STATION_COLLIDERS,
    ));

    basePos.current.x = nextX;
    basePos.current.z = nextZ;

    if (!grounded.current || jumped) {
      verticalVel.current -= PLAYER_GRAVITY * dt;
      basePos.current.y += verticalVel.current * dt;
      if (basePos.current.y <= PLAYER_EYE_HEIGHT) {
        basePos.current.y = PLAYER_EYE_HEIGHT;
        verticalVel.current = 0;
        grounded.current = true;
      }
    } else {
      basePos.current.y = PLAYER_EYE_HEIGHT;
    }

    stamina.current = staminaAfter({
      stamina: stamina.current,
      dt,
      running,
      walking,
      jumped,
      runDrain: STAMINA_RUN_DRAIN,
      jumpCost: PLAYER_JUMP_COST,
      idleRecover: STAMINA_IDLE_RECOVER,
      walkRecover: STAMINA_WALK_RECOVER,
    });
    if (stamina.current <= STAMINA_EXHAUSTED) exhausted.current = true;
    if (stamina.current >= STAMINA_RUN_RESUME) exhausted.current = false;
    recovering.current = stamina.current < STAMINA_RECOVERING && !running;

    let gait: LocomotionGait = "idle";
    if (!grounded.current) gait = verticalVel.current > 0.15 ? "jump" : "fall";
    else if (running) gait = "run";
    else if (walking) gait = "walk";

    publishLocomotion(
      gait,
      stamina.current,
      recovering.current,
      exhausted.current,
      grounded.current,
    );
    applyFov(running);

    // Head bob — runs on its own smooth time/phase, separate from the walking
    // movement. Intensity eases toward 1 while moving and back to 0 when idle.
    const isMoving = wantsMove && grounded.current;
    const target = isMoving ? 1 : 0;
    bobIntensity.current +=
      (target - bobIntensity.current) * Math.min(1, dt * BOB_RAMP);
    const bobFreq = running ? RUN_BOB_FREQUENCY : BOB_FREQUENCY;
    const bobVert = reducedMotionRef.current
      ? 0
      : running
        ? RUN_BOB_VERTICAL
        : BOB_VERTICAL;
    const bobLat = reducedMotionRef.current
      ? 0
      : running
        ? RUN_BOB_LATERAL
        : BOB_LATERAL;
    // Only advance the phase while there's meaningful intensity, and settle the
    // phase back to a neutral 0 once the bob has faded out.
    if (bobIntensity.current > 0.001) {
      bobPhase.current += dt * bobFreq;
    } else {
      bobPhase.current = 0;
    }
    const bobY = Math.sin(bobPhase.current) * bobVert * bobIntensity.current;
    // Lateral sway is half-frequency so it sways once per two vertical bobs.
    const bobSide =
      Math.cos(bobPhase.current * 0.5) * bobLat * bobIntensity.current;

    camera.position.x = basePos.current.x + rightVec.x * bobSide;
    camera.position.z = basePos.current.z + rightVec.z * bobSide;
    camera.position.y = basePos.current.y + bobY;

    // Welcome zone detection — within radius AND facing the sign
    const dx = basePos.current.x - WELCOME_ZONE.x;
    const dz = basePos.current.z - WELCOME_ZONE.z;
    const inRadius = dx * dx + dz * dz < WELCOME_ZONE.r * WELCOME_ZONE.r;
    const toWelcomeX = WELCOME_ZONE.x - basePos.current.x;
    const toWelcomeZ = WELCOME_ZONE.z - basePos.current.z;
    const toWelcomeLen = Math.sqrt(
      toWelcomeX * toWelcomeX + toWelcomeZ * toWelcomeZ,
    );
    const facingWelcome =
      toWelcomeLen > 0.001 &&
      forwardVec.x * (toWelcomeX / toWelcomeLen) +
        forwardVec.z * (toWelcomeZ / toWelcomeLen) >
        0.3;
    const nowInWelcome = inRadius && facingWelcome;
    if (nowInWelcome !== inWelcome.current) {
      inWelcome.current = nowInWelcome;
      onWelcomeZoneChange(nowInWelcome);
    }

    // Raycasting for wall label hover (only when locked)
    if (isLocked.current && hitTargets.current.length > 0) {
      camera.getWorldDirection(rayDir);
      raycaster.set(camera.position, rayDir);
      const hits = raycaster.intersectObjects(hitTargets.current);
      const hitId =
        hits.length > 0 ? (hits[0].object.userData.sectionId as string) : null;
      if (hitId !== hoveredRef.current) {
        hoveredRef.current = hitId;
        onHoverChange(hitId);
      }
    }
  });

  return null;
}
