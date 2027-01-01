"use client";

import { forwardRef, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { COMPUTER_Y, STATION_PROP_SCALE } from "./constants";

export const STATION_PROP_URLS = {
  about: "/models/station_about.glb",
  projects: "/models/station_projects.glb",
  skills: "/models/station_skills.glb",
  education: "/models/station_education.glb",
  experience: "/models/station_experience.glb",
} as const;

export type StationPropId = keyof typeof STATION_PROP_URLS;

export interface IStationPropProps {
  stationId: StationPropId;
  onClick?: () => void;
  onPointerOver?: () => void;
  onPointerOut?: () => void;
}

const StationProp = forwardRef<THREE.Group, IStationPropProps>(
  ({ stationId, onClick, onPointerOver, onPointerOut }, ref) => {
    const url = STATION_PROP_URLS[stationId];
    const { scene } = useGLTF(url);
    const model = useMemo(() => scene.clone(true), [scene]);

    return (
      <group
        ref={ref}
        position-y={COMPUTER_Y}
        scale={STATION_PROP_SCALE}
        onClick={(e) => {
          e.stopPropagation();
          onClick?.();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onPointerOver?.();
        }}
        onPointerOut={onPointerOut}
      >
        <primitive object={model} />
      </group>
    );
  },
);

StationProp.displayName = "StationProp";

export default StationProp;

for (const url of Object.values(STATION_PROP_URLS)) {
  useGLTF.preload(url);
}
