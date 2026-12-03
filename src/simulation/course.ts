import type { Vec3 } from "../state/types";

export interface BoxRegion {
  position: Vec3;
  size: Vec3;
}
export interface BoxCollider extends BoxRegion {
  shape: "box";
  rotation: Vec3;
}
export interface IslandDefinition {
  id: string;
  position: Vec3;
  size: Vec3;
  collider: BoxCollider;
  palms: { position: Vec3; height: number; lean: number }[];
}
export interface DockDefinition {
  id: string;
  position: Vec3;
  size: Vec3;
  rotation: Vec3;
  collider: BoxCollider;
}
export interface RockDefinition {
  id: string;
  position: Vec3;
  size: Vec3;
  rotation: Vec3;
  collider: BoxCollider;
}
export interface CurrentDefinition extends BoxRegion {
  id: string;
  direction: Vec3;
  speedUnitsPerSecond: number;
  arrows: Vec3[];
}
export interface MarkerDefinition {
  id: string;
  kind: "start" | "finish";
  position: Vec3;
  facing: number;
}
export interface BoundaryDefinition {
  id: string;
  from: Vec3;
  to: Vec3;
  collider: BoxCollider;
}
export interface DecorationDefinition {
  id: string;
  kind: "coral" | "barrel" | "crate" | "flag" | "treasure-stand";
  position: Vec3;
  rotation: number;
  scale: number;
}
export interface CourseDefinition {
  id: string;
  title: string;
  units: { metersPerUnit: number; up: "y" };
  simulationAvailable: true;
  water: BoxRegion & { surfaceY: number };
  bounds: BoxRegion;
  launch: BoxRegion & { heading: number };
  cargoSpawn: Vec3;
  finish: BoxRegion;
  sections: { id: string; name: string; fromZ: number; toZ: number }[];
  islands: IslandDefinition[];
  docks: DockDefinition[];
  rocks: RockDefinition[];
  currents: CurrentDefinition[];
  markers: MarkerDefinition[];
  boundaries: BoundaryDefinition[];
  decorations: DecorationDefinition[];
  camera: {
    overviewPosition: Vec3;
    overviewTarget: Vec3;
    fov: number;
    far: number;
  };
}
const collider = (
  position: Vec3,
  size: Vec3,
  rotation: Vec3 = [0, 0, 0],
): BoxCollider => ({ shape: "box", position, size, rotation });
const rock = (
  id: string,
  position: Vec3,
  size: Vec3,
  yaw: number,
): RockDefinition => ({
  id,
  position,
  size,
  rotation: [0, yaw, 0],
  collider: collider(position, size, [0, yaw, 0]),
});
const dock = (id: string, position: Vec3): DockDefinition => {
  const size: Vec3 = [4, 0.35, 18];
  return {
    id,
    position,
    size,
    rotation: [0, 0, 0],
    collider: collider(
      [position[0], position[1] - 0.7, position[2]],
      [size[0] + 0.5, 3, size[2]],
    ),
  };
};
const boundary = (id: string, from: Vec3, to: Vec3): BoundaryDefinition => {
  const position = from.map((n, i) => (n + to[i]) / 2) as Vec3;
  const size: Vec3 = [
    Math.abs(to[0] - from[0]) || 0.5,
    6,
    Math.abs(to[2] - from[2]) || 0.5,
  ];
  return { id, from, to, collider: collider(position, size) };
};

// Y is up; all lengths use the same 10 cm units as the editor. The simulation converts lengths to metres.
export const COURSE: CourseDefinition = {
  id: "treasure-voyage",
  title: "Treasure Voyage",
  units: { metersPerUnit: 0.1, up: "y" },
  simulationAvailable: true,
  water: { position: [0, -1.2, 0], size: [100, 2.4, 124], surfaceY: 0 },
  bounds: { position: [0, 4, 0], size: [72, 20, 112] },
  launch: { position: [0, 0.12, -25], size: [26, 28, 26], heading: 0 },
  cargoSpawn: [-10, 1.7, -42],
  finish: { position: [0, 6, 34], size: [30, 18, 8] },
  sections: [
    { id: "launch", name: "Starting island", fromZ: -54, toZ: -12 },
    { id: "open-water", name: "Open water", fromZ: -12, toZ: 2 },
    { id: "rocky-passage", name: "Rocky passage", fromZ: 2, toZ: 20 },
    { id: "current-zone", name: "Current zone", fromZ: 20, toZ: 30 },
    { id: "destination", name: "Destination island", fromZ: 30, toZ: 55 },
  ],
  islands: [
    {
      id: "starting-island",
      position: [0, 0.55, -46],
      size: [32, 1.6, 16],
      collider: collider([0, 0.55, -46], [32, 1.6, 16]),
      palms: [
        { position: [-6, 1.4, -47], height: 10, lean: -0.13 },
        { position: [5, 1.4, -48], height: 8, lean: 0.12 },
        { position: [11, 1.4, -45], height: 6.5, lean: -0.1 },
      ],
    },
    {
      id: "destination-island",
      position: [0, 0.55, 46],
      size: [34, 1.6, 18],
      collider: collider([0, 0.55, 46], [34, 1.6, 18]),
      palms: [
        { position: [-8, 1.4, 46], height: 10, lean: 0.15 },
        { position: [8, 1.4, 49], height: 8, lean: -0.12 },
      ],
    },
  ],
  docks: [
    dock("starting-dock", [-15, 0.8, -36]),
    dock("finish-dock", [15, 0.8, 36]),
  ],
  rocks: [
    rock("split-rock", [-10, 0.9, 6], [6, 5, 6], 0.3),
    rock("tall-rock", [3, 1.1, 10], [7, 6, 6], -0.35),
    rock("west-rock", [-14, 0.6, 16], [5, 4, 5], 0.1),
    rock("east-rock", [8, 0.45, 17], [4, 3, 4], -0.4),
  ],
  currents: [
    {
      id: "cross-current",
      position: [0, 0, 25],
      size: [64, 4, 10],
      direction: [1, 0, 0],
      speedUnitsPerSecond: 3,
      arrows: [-24, -12, 0, 12, 24].flatMap(
        (x) =>
          [
            [x, 0.045, 22],
            [x, 0.045, 28],
          ] as Vec3[],
      ),
    },
  ],
  markers: [
    { id: "start-marker", kind: "start", position: [-15, 1, -28], facing: 0 },
    {
      id: "finish-marker",
      kind: "finish",
      position: [15, 1, 29],
      facing: Math.PI,
    },
  ],
  boundaries: [
    boundary("west", [-36, 0, -56], [-36, 0, 56]),
    boundary("east", [36, 0, -56], [36, 0, 56]),
    boundary("south", [-36, 0, -56], [36, 0, -56]),
    boundary("north", [-36, 0, 56], [36, 0, 56]),
  ],
  decorations: [
    {
      id: "start-crate",
      kind: "crate",
      position: [-8, 1.6, -43],
      rotation: 0.15,
      scale: 1.1,
    },
    {
      id: "start-barrel",
      kind: "barrel",
      position: [-11, 1.6, -45],
      rotation: 0,
      scale: 1,
    },
    {
      id: "start-flag",
      kind: "flag",
      position: [0, 1.5, -49],
      rotation: 0.2,
      scale: 1,
    },
    {
      id: "finish-stand",
      kind: "treasure-stand",
      position: [5, 1.5, 43],
      rotation: Math.PI,
      scale: 1.2,
    },
    {
      id: "finish-barrel",
      kind: "barrel",
      position: [11, 1.5, 44],
      rotation: 0,
      scale: 1,
    },
    {
      id: "west-coral",
      kind: "coral",
      position: [-17, -0.1, -43],
      rotation: 0.3,
      scale: 1.3,
    },
    {
      id: "east-coral",
      kind: "coral",
      position: [18, -0.1, 44],
      rotation: -0.4,
      scale: 1.6,
    },
    {
      id: "reef-coral",
      kind: "coral",
      position: [-33, -0.1, 5],
      rotation: 1,
      scale: 1.1,
    },
    {
      id: "finish-coral",
      kind: "coral",
      position: [-18, -0.1, 45],
      rotation: 2,
      scale: 1.4,
    },
  ],
  camera: {
    overviewPosition: [90, 100, -108],
    overviewTarget: [0, 0, 0],
    fov: 48,
    far: 500,
  },
};
