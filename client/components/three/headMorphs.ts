export const HEAD_MORPHS = [
  "blink",
  "squint",
  "wideEyes",
  "browUp",
  "browDown",
  "browInnerUp",
  "browLeftUp",
  "jawOpen",
  "jawWide",
  "lipsOpen",
  "smile",
  "frown",
  "mouthNarrow",
  "cheekUp",
  "mouthClose",
] as const;

export type HeadMorph = (typeof HEAD_MORPHS)[number];

export type HeadMood =
  | "idle"
  | "encouraging"
  | "smile"
  | "laugh"
  | "talking"
  | "listening"
  | "surprised"
  | "sad"
  | "serious"
  | "worried"
  | "skeptical"
  | "asleep"
  | "sneeze"
  | "shout"
  | "run"
  | "panting";

export type HeadMorphMix = Partial<Record<HeadMorph, number>>;

export type MouthLine = "smile" | "flat" | "frown";

export interface HeadOverlayMix {
  lids: number;
  squint: number;
  cavity: number;
  wide: number;
  shock: number;
  cover: number;
  line: MouthLine | null;
}

export const HEAD_MOOD_MIX: Record<HeadMood, HeadMorphMix> = {
  idle: { smile: 0.28 },
  encouraging: { smile: 0.95, cheekUp: 0.45, browUp: 0.15 },
  smile: { smile: 0.75, cheekUp: 0.3 },
  laugh: { smile: 0.55, jawOpen: 0.82, squint: 0.8, cheekUp: 0.75 },
  talking: { jawOpen: 0.02, lipsOpen: 0.04, smile: 0.08 },
  listening: { smile: 0.4, browUp: 0.28 },
  surprised: {
    jawOpen: 0.78,
    wideEyes: 1,
    browUp: 1,
    mouthNarrow: 0.45,
  },
  sad: { frown: 1, browInnerUp: 0.9, mouthClose: 0.85 },
  serious: { browDown: 1, mouthClose: 0.9, mouthNarrow: 0.35 },
  worried: { browInnerUp: 1, frown: 0.7, wideEyes: 0.35, mouthClose: 0.7 },
  skeptical: { browLeftUp: 1, browDown: 0.4, mouthClose: 0.75 },
  asleep: { blink: 1, browDown: 0.35, mouthClose: 0.8 },
  sneeze: { blink: 0.95, jawOpen: 0.72, browDown: 0.75 },
  shout: { jawWide: 1, wideEyes: 0.75, browUp: 0.65 },
  run: {
    smile: 0,
    browDown: 1,
    squint: 0.78,
    mouthClose: 0.92,
    mouthNarrow: 0.42,
  },
  panting: {
    browInnerUp: 0.82,
    frown: 0.28,
    wideEyes: 0.22,
    jawOpen: 0.02,
    lipsOpen: 0.04,
  },
};

export const HEAD_OVERLAY_MIX: Record<HeadMood, HeadOverlayMix> = {
  idle: {
    lids: 0,
    squint: 0,
    cavity: 0,
    wide: 0,
    shock: 0,
    cover: 0,
    line: null,
  },
  encouraging: {
    lids: 0,
    squint: 0,
    cavity: 0,
    wide: 0,
    shock: 0,
    cover: 0,
    line: null,
  },
  smile: {
    lids: 0,
    squint: 0,
    cavity: 0,
    wide: 0,
    shock: 0,
    cover: 0,
    line: null,
  },
  laugh: {
    lids: 1,
    squint: 0,
    cavity: 0,
    wide: 1,
    shock: 0,
    cover: 0,
    line: null,
  },
  talking: {
    lids: 0,
    squint: 0,
    cavity: 1,
    wide: 0,
    shock: 0,
    cover: 0,
    line: null,
  },
  listening: {
    lids: 0,
    squint: 0,
    cavity: 0,
    wide: 0,
    shock: 0,
    cover: 0,
    line: null,
  },
  surprised: {
    lids: 0,
    squint: 0,
    cavity: 0,
    wide: 0,
    shock: 1,
    cover: 0,
    line: null,
  },
  sad: {
    lids: 0,
    squint: 0,
    cavity: 0,
    wide: 0,
    shock: 0,
    cover: 1,
    line: "frown",
  },
  serious: {
    lids: 0,
    squint: 0,
    cavity: 0,
    wide: 0,
    shock: 0,
    cover: 1,
    line: "flat",
  },
  worried: {
    lids: 0,
    squint: 0,
    cavity: 0,
    wide: 0,
    shock: 0,
    cover: 1,
    line: "frown",
  },
  skeptical: {
    lids: 0,
    squint: 0.35,
    cavity: 0,
    wide: 0,
    shock: 0,
    cover: 1,
    line: "flat",
  },
  asleep: {
    lids: 1,
    squint: 0,
    cavity: 0,
    wide: 0,
    shock: 0,
    cover: 1,
    line: "flat",
  },
  sneeze: {
    lids: 1,
    squint: 0,
    cavity: 0,
    wide: 0.85,
    shock: 0,
    cover: 0,
    line: null,
  },
  shout: {
    lids: 0,
    squint: 0,
    cavity: 0,
    wide: 1,
    shock: 0,
    cover: 0,
    line: null,
  },
  run: {
    lids: 0,
    squint: 0.62,
    cavity: 0,
    wide: 0,
    shock: 0,
    cover: 1,
    line: "flat",
  },
  panting: {
    lids: 0,
    squint: 0.12,
    cavity: 1,
    wide: 0,
    shock: 0,
    cover: 0,
    line: null,
  },
};

export const POKE_MOODS: HeadMood[] = [
  "surprised",
  "laugh",
  "sneeze",
  "skeptical",
  "shout",
];
