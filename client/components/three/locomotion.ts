import type { HeadMood } from "./headMorphs";

export type LocomotionGait = "idle" | "walk" | "run" | "jump" | "fall";

export interface ILocomotionSnapshot {
  gait: LocomotionGait;
  stamina: number;
  recovering: boolean;
  exhausted: boolean;
  grounded: boolean;
  mood: HeadMood;
}

export const LOCOMOTION_IDLE: ILocomotionSnapshot = {
  gait: "idle",
  stamina: 1,
  recovering: false,
  exhausted: false,
  grounded: true,
  mood: "idle",
};

export function moodFromLocomotion({
  gait,
  stamina,
  recovering,
  exhausted,
}: {
  gait: LocomotionGait;
  stamina: number;
  recovering: boolean;
  exhausted: boolean;
}): HeadMood {
  if (gait === "jump" || gait === "fall") return "surprised";
  if (exhausted || (recovering && stamina < 0.55 && gait !== "run")) {
    return "panting";
  }
  if (gait === "run") return stamina < 0.28 ? "worried" : "run";
  if (recovering && gait === "idle") return "panting";
  if (gait === "walk") return "listening";
  return "idle";
}

export function staminaAfter({
  stamina,
  dt,
  running,
  walking,
  jumped,
  runDrain,
  jumpCost,
  idleRecover,
  walkRecover,
}: {
  stamina: number;
  dt: number;
  running: boolean;
  walking: boolean;
  jumped: boolean;
  runDrain: number;
  jumpCost: number;
  idleRecover: number;
  walkRecover: number;
}): number {
  let next = stamina;
  if (jumped) next -= jumpCost;
  if (running) next -= runDrain * dt;
  else if (walking) next += walkRecover * dt;
  else next += idleRecover * dt;
  return Math.min(1, Math.max(0, next));
}
