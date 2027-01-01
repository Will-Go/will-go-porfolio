"use client";

import { useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { MathUtils } from "three";
import { useTranslations } from "next-intl";
import type * as THREE from "three";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";
import VoxelComputerTable from "./VoxelComputerTable";
import StationProp, { type StationPropId } from "./StationProp";
import { StationClickHint } from "./StationClickHint";
import {
  FaHome,
  FaUser,
  FaGithub,
  FaCode,
  FaGraduationCap,
  FaBriefcase,
  FaCheck,
} from "react-icons/fa";
import {
  COMPUTER_Y,
  STATION_CIRCLE_RADIUS,
  getStationCollider,
  getStationFront,
  getStationWorldCollider,
  getStationYaw,
  type IStation,
} from "./constants";

const ACCENT = "#0141ff";
const VISITED = "#22c55e"; // green-500
const RING_SEGMENTS = 32;
const ZONE_CHECK_INTERVAL = 0.12;
const COMPUTER_BOB_AMPLITUDE = 0.04;
const COMPUTER_BOB_SPEED = 1.15;

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  welcome: FaHome,
  about: FaUser,
  projects: FaGithub,
  skills: FaCode,
  education: FaGraduationCap,
  experience: FaBriefcase,
};

export interface IStationProps {
  station: IStation;
  title: string;
  hovered: boolean;
  visited: boolean;
  isNext: boolean;
  panelOpen: boolean;
  onClick: () => void;
}

function isStationPropId(id: string): id is StationPropId {
  return (
    id === "about" ||
    id === "projects" ||
    id === "skills" ||
    id === "education" ||
    id === "experience"
  );
}

export function Station({
  station,
  title,
  hovered,
  visited,
  isNext,
  panelOpen,
  onClick,
}: IStationProps) {
  const tHint = useTranslations("threeExperience");
  const { camera } = useThree();
  const tableRef = useRef<THREE.Group>(null);
  const collider = getStationCollider(station.id);
  const worldCollider = getStationWorldCollider(station.id);
  const yaw = getStationYaw(station.id);
  const front = getStationFront(station.id);
  const hintDistance = collider.halfDepth + 0.45;
  const floorMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
  const ringMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
  const playerInZoneRef = useRef(false);
  const zoneCheckElapsed = useRef(0);
  const [localHover, setLocalHover] = useState(false);
  const [playerInZone, setPlayerInZone] = useState(false);
  const active = hovered || localHover;
  const Icon = ICONS[station.id] ?? FaHome;
  const color = visited ? VISITED : ACCENT;
  const showClickHint = playerInZone && !panelOpen;

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    if (floorMaterialRef.current) {
      floorMaterialRef.current.opacity = MathUtils.damp(
        floorMaterialRef.current.opacity,
        active ? 0.18 : 0.1,
        8,
        delta,
      );
    }

    if (ringMaterialRef.current) {
      const ambientPulse = isNext ? Math.sin(t * 2.1 + station.step) * 0.18 : 0;
      const targetOpacity = MathUtils.clamp(
        0.38 + (active ? 0.26 : 0) + ambientPulse,
        0.16,
        0.78,
      );
      ringMaterialRef.current.opacity = MathUtils.damp(
        ringMaterialRef.current.opacity,
        targetOpacity,
        8,
        delta,
      );
    }

    if (tableRef.current) {
      const targetY =
        active || isNext
          ? COMPUTER_Y +
            Math.sin(t * COMPUTER_BOB_SPEED + station.step) *
              COMPUTER_BOB_AMPLITUDE
          : COMPUTER_Y;
      tableRef.current.position.y = MathUtils.damp(
        tableRef.current.position.y,
        targetY,
        6,
        delta,
      );
    }

    zoneCheckElapsed.current += delta;
    if (zoneCheckElapsed.current < ZONE_CHECK_INTERVAL) return;
    zoneCheckElapsed.current = 0;

    const dx = camera.position.x - station.position[0];
    const dz = camera.position.z - station.position[2];
    const zoneRadius = STATION_CIRCLE_RADIUS + 0.75;
    const inZone = dx * dx + dz * dz < zoneRadius * zoneRadius;
    if (inZone !== playerInZoneRef.current) {
      playerInZoneRef.current = inZone;
      setPlayerInZone(inZone);
    }
  });

  const handleOver = () => {
    setLocalHover(true);
    document.body.style.cursor = "pointer";
  };
  const handleOut = () => {
    setLocalHover(false);
    document.body.style.cursor = "";
  };

  return (
    <group position={station.position}>
      {/* Glowing floor circle */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.015}>
        <circleGeometry args={[STATION_CIRCLE_RADIUS, RING_SEGMENTS]} />
        <meshBasicMaterial
          ref={floorMaterialRef}
          color={color}
          transparent
          opacity={active ? 0.18 : 0.1}
        />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
        <ringGeometry
          args={[
            STATION_CIRCLE_RADIUS - 0.18,
            STATION_CIRCLE_RADIUS,
            RING_SEGMENTS,
          ]}
        />
        <meshBasicMaterial
          ref={ringMaterialRef}
          color={color}
          transparent
          opacity={0.38}
        />
      </mesh>

      <group rotation-y={yaw}>
        {isStationPropId(station.id) ? (
          <StationProp
            ref={tableRef}
            stationId={station.id}
            onClick={onClick}
            onPointerOver={handleOver}
            onPointerOut={handleOut}
          />
        ) : (
          <VoxelComputerTable
            ref={tableRef}
            onClick={onClick}
            onPointerOver={handleOver}
            onPointerOut={handleOut}
          />
        )}
      </group>

      {/* Invisible collision volume — resolved in Player.tsx */}
      <mesh position={[0, worldCollider.centerY, 0]} visible={false}>
        <boxGeometry
          args={[
            worldCollider.halfWidth * 2,
            worldCollider.height,
            worldCollider.halfDepth * 2,
          ]}
        />
      </mesh>

      <StationClickHint
        visible={showClickHint}
        label={tHint(`clickStation.${station.id}`)}
        position={[front[0] * hintDistance, 1.35, front[1] * hintDistance]}
      />

      {/* Step + title label */}
      <Html
        position={[0, Math.max(2.7, collider.height + 0.45), 0]}
        center
        distanceFactor={9}
        zIndexRange={[1400, 1400]}
        style={{ pointerEvents: "auto" }}
      >
        <Button
          type="button"
          variant={active ? "accent" : "outline"}
          size="xl"
          rounded="xl"
          data-station={station.id}
          aria-haspopup="dialog"
          onClick={onClick}
          className={cn(
            "whitespace-nowrap text-white",
            visited &&
              "border-green-500/50 bg-green-500/20 hover:bg-green-500/25",
          )}
        >
          <span
            className={cn(
              "flex items-center justify-center w-5 h-5 rounded-full border text-[10px] font-bold",
              visited
                ? "bg-green-500/30 border-green-500/50 text-green-300"
                : "bg-accent-500/30 border-accent-500/50 text-accent-300",
            )}
          >
            {visited ? <FaCheck className="text-[9px]" /> : station.step}
          </span>
          <Icon
            className={cn(
              "text-base",
              visited ? "text-green-400" : "text-accent-400",
            )}
          />
          {title}
        </Button>
      </Html>
    </group>
  );
}
