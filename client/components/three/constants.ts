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

// Station desk collision — XZ footprint around each VoxelComputerTable
export const STATION_COLLIDER = {
  halfWidth: 1.2,
  halfDepth: 1.2,
  height: 2,
  centerY: 1,
} as const;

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
  return STATIONS.map((station) => ({
    centerX: station.position[0],
    centerZ: station.position[2],
    halfWidth: STATION_COLLIDER.halfWidth,
    halfDepth: STATION_COLLIDER.halfDepth,
  }));
}

// Welcome zone — anchored to the welcome station so the floating-head bubble
// still triggers when the player approaches the start of the path.
export const WELCOME_ZONE = { x: 0, z: 16, r: 5 };

/** Panels built from the 2D components, which follow the site theme. */
export const THEMED_PANELS = new Set(["projects", "skills", "experience"]);
