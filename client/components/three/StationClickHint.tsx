"use client";

import { motion } from "framer-motion";
import { Html } from "@react-three/drei";
import { ClickCursorIcon } from "./ClickCursorIcon";

export interface IStationClickHintProps {
  visible: boolean;
  label: string;
  position?: [number, number, number];
}

export function StationClickHint({
  visible,
  label,
  position = [0, 1.35, 0.85],
}: IStationClickHintProps) {
  if (!visible) return null;

  return (
    <Html
      position={position}
      center
      distanceFactor={7}
      zIndexRange={[1350, 1350]}
      style={{ pointerEvents: "none" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: [6, -2, 6] }}
        exit={{ opacity: 0, y: 6 }}
        transition={{
          opacity: { duration: 0.25 },
          y: {
            duration: 1.6,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          },
        }}
        className="flex flex-col items-center gap-1.5 select-none"
      >
        <motion.div
          animate={{ scale: [1, 0.88, 1] }}
          transition={{
            duration: 1.2,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
          className="drop-shadow-[0_2px_8px_rgba(1,65,255,0.45)]"
        >
          <ClickCursorIcon />
        </motion.div>
        <span className="dark surface-3d-chip px-3 py-1 pb-1.5 rounded-full bg-black/70 backdrop-blur-md text-white text-xs font-medium whitespace-nowrap">
          {label}
        </span>
      </motion.div>
    </Html>
  );
}
