import { create } from "zustand";
import {
  LOCOMOTION_IDLE,
  type ILocomotionSnapshot,
  type LocomotionGait,
} from "@/components/three/locomotion";
import type { HeadMood } from "@/components/three/headMorphs";

interface ILocomotionStore extends ILocomotionSnapshot {
  setSnapshot: (next: ILocomotionSnapshot) => void;
  reset: () => void;
}

function sameSnapshot(
  current: ILocomotionSnapshot,
  next: ILocomotionSnapshot,
): boolean {
  return (
    current.gait === next.gait &&
    current.recovering === next.recovering &&
    current.exhausted === next.exhausted &&
    current.grounded === next.grounded &&
    current.mood === next.mood &&
    Math.abs(current.stamina - next.stamina) < 0.004 &&
    !(next.stamina >= 1 && current.stamina < 1) &&
    !(next.stamina <= 0 && current.stamina > 0)
  );
}

export const useLocomotionStore = create<ILocomotionStore>((set, get) => ({
  ...LOCOMOTION_IDLE,
  setSnapshot: (next) => {
    if (sameSnapshot(get(), next)) return;
    set(next);
  },
  reset: () => set(LOCOMOTION_IDLE),
}));

export type { HeadMood, LocomotionGait };
