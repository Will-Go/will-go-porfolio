// Player
export const PLAYER_RADIUS = 0.35;
export const PLAYER_EYE_HEIGHT = 1.7;
export const PLAYER_SPEED = 7;
export const PLAYER_WALK_SPEED = PLAYER_SPEED;
export const PLAYER_RUN_SPEED = 12.4;
export const PLAYER_EXHAUSTED_SPEED = 4.1;
export const PLAYER_GRAVITY = 24;
export const PLAYER_JUMP_VELOCITY = 7.5;
export const PLAYER_JUMP_COST = 0.16;
export const PLAYER_COYOTE_TIME = 0.1;
export const PLAYER_JUMP_BUFFER = 0.12;
export const STAMINA_RUN_DRAIN = 0.23;
export const STAMINA_IDLE_RECOVER = 0.34;
export const STAMINA_WALK_RECOVER = 0.15;
export const STAMINA_EXHAUSTED = 0.03;
export const STAMINA_RUN_RESUME = 0.24;
export const STAMINA_RECOVERING = 0.985;
export const RUN_FOV = 81;
export const WALK_FOV = 75;
export const EYE = PLAYER_EYE_HEIGHT;
export const RADIUS = PLAYER_RADIUS;
export const SPEED = PLAYER_SPEED;

// Open world bounds — circular boundary keeps the player from getting lost
export const BOUNDARY_RADIUS = 24;
export const GROUND_SIZE = 64;

// Path / station visuals
export const PATH_WIDTH = 1.6;
export const STATION_CIRCLE_RADIUS = 3;

// Scroll-to-travel (wheel) auto-walk between stations
export const SCROLL_ARRIVAL_DISTANCE = 3.5; // stop just outside the station ring (radius 3)
export const SCROLL_TRAVEL_DURATION = 1.1; // seconds per station hop
export const SCROLL_LOOK_Y = 1.2; // look slightly down toward the desk
export const SCROLL_COOLDOWN = 0.12; // s; ignore extra wheel deltas mid-gesture

// voxel_computer_table.glb placement (tuned for the model's native scale)
export const COMPUTER_SCALE = 0.35;
export const COMPUTER_Y = 0;
export const STATION_PROP_SCALE = 1;

export interface IStationCollider {
  halfWidth: number;
  halfDepth: number;
  height: number;
  centerY: number;
}

// Welcome keeps the original desk volume. The other stations use the
// measured footprint of their Blender props, plus a little padding.
export const STATION_COLLIDER: IStationCollider = {
  halfWidth: 1.2,
  halfDepth: 1.2,
  height: 2,
  centerY: 1,
};

export const STATION_COLLIDERS: Record<string, IStationCollider> = {
  welcome: STATION_COLLIDER,
  about: { halfWidth: 0.95, halfDepth: 0.5, height: 2.15, centerY: 1.075 },
  projects: { halfWidth: 1.15, halfDepth: 0.58, height: 1.85, centerY: 0.925 },
  skills: { halfWidth: 1.05, halfDepth: 0.52, height: 1.95, centerY: 0.975 },
  education: { halfWidth: 1.08, halfDepth: 0.48, height: 2.35, centerY: 1.175 },
  experience: { halfWidth: 1.16, halfDepth: 0.56, height: 1.7, centerY: 0.85 },
};

export function getStationCollider(stationId: string): IStationCollider {
  return STATION_COLLIDERS[stationId] ?? STATION_COLLIDER;
}

// Spawn sits on +Z of Welcome. Each later station faces the previous one so
// the prop front greets the player arriving along the path.
const STATION_SPAWN: [number, number, number] = [0, 0, 20.5];

export function getStationYaw(stationId: string): number {
  const index = STATIONS.findIndex((station) => station.id === stationId);
  if (index < 0) return 0;
  const station = STATIONS[index];
  const from = index === 0 ? STATION_SPAWN : STATIONS[index - 1].position;
  const dx = from[0] - station.position[0];
  const dz = from[2] - station.position[2];
  // Prop front is +Z. rotation.y = atan2(dx, dz) turns +Z toward (dx, dz).
  return Math.atan2(dx, dz);
}

export function getStationFront(stationId: string): [number, number] {
  const yaw = getStationYaw(stationId);
  return [Math.sin(yaw), Math.cos(yaw)];
}

export function getStationWorldCollider(stationId: string): IStationCollider {
  const collider = getStationCollider(stationId);
  const yaw = getStationYaw(stationId);
  const c = Math.abs(Math.cos(yaw));
  const s = Math.abs(Math.sin(yaw));
  return {
    halfWidth: c * collider.halfWidth + s * collider.halfDepth,
    halfDepth: s * collider.halfWidth + c * collider.halfDepth,
    height: collider.height,
    centerY: collider.centerY,
  };
}

export interface IStationBoxCollider {
  centerX: number;
  centerZ: number;
  halfWidth: number;
  halfDepth: number;
}

// Station data — ordered walkthrough sequence
export interface IStation {
  id: string;
  step: number;
  position: [number, number, number];
  titleKey: string;
}

export const STATIONS: IStation[] = [
  {
    id: "welcome",
    step: 1,
    position: [0, 0, 16],
    titleKey: "threeExperience.welcome.title",
  },
  { id: "about", step: 2, position: [-7, 0, 9], titleKey: "about.title" },
  { id: "projects", step: 3, position: [7, 0, 3], titleKey: "projects.title" },
  { id: "skills", step: 4, position: [-7, 0, -3], titleKey: "skills.title" },
  {
    id: "education",
    step: 5,
    position: [7, 0, -9],
    titleKey: "education.title",
  },
  {
    id: "experience",
    step: 6,
    position: [0, 0, -16],
    titleKey: "experience.title",
  },
];

export function getStationBoxColliders(): IStationBoxCollider[] {
  return STATIONS.map((station) => {
    const collider = getStationWorldCollider(station.id);
    return {
      centerX: station.position[0],
      centerZ: station.position[2],
      halfWidth: collider.halfWidth,
      halfDepth: collider.halfDepth,
    };
  });
}

// Welcome zone — anchored to the welcome station so the floating-head bubble
// still triggers when the player approaches the start of the path.
export const WELCOME_ZONE = { x: 0, z: 16, r: 5 };

/** Panels built from the 2D components, which follow the site theme. */
export const THEMED_PANELS = new Set(["projects", "skills", "experience"]);
