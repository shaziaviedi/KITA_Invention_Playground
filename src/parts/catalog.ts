import type {
  PartCategory,
  PartKind,
  PartProperties,
  SocketKind,
  Vec3,
} from "../state/types";
import { palette } from "../styles/palette";

export interface AttachmentPoint {
  id: string;
  kind: SocketKind;
  position: Vec3;
  normal: Vec3;
  up?: Vec3;
  polarity?: "input" | "output";
}
export interface CollisionBox {
  size: Vec3;
  center: Vec3;
}
export interface PartDefinition {
  id: PartKind;
  kind: PartKind;
  name: string;
  description: string;
  category: Exclude<PartCategory, "All parts">;
  color: string;
  size: Vec3;
  mass: number;
  volume: number;
  material: { name: string; roughness: number; metalness: number };
  buoyancy: { displacedVolume: number; watertight: boolean };
  sockets: AttachmentPoint[];
  collisionBoxes?: CollisionBox[];
  functional: {
    role: "passive" | "power" | "thrust" | "steering" | "holder" | "cargo";
    maxPowerW?: number;
    maxThrustN?: number;
    maxSteeringAngle?: number;
  };
}
export const METERS_PER_UNIT = 0.1;
export const defaultProperties = (): PartProperties => ({
  enabled: true,
  powerLevel: 1,
  steeringAngle: 0,
});

function faceSockets([x, y, z]: Vec3): AttachmentPoint[] {
  return [
    {
      id: "left",
      kind: "structural",
      position: [-x / 2, 0, 0],
      normal: [-1, 0, 0],
    },
    {
      id: "right",
      kind: "structural",
      position: [x / 2, 0, 0],
      normal: [1, 0, 0],
    },
    {
      id: "bottom",
      kind: "structural",
      position: [0, -y / 2, 0],
      normal: [0, -1, 0],
    },
    {
      id: "top",
      kind: "structural",
      position: [0, y / 2, 0],
      normal: [0, 1, 0],
    },
    {
      id: "back",
      kind: "structural",
      position: [0, 0, -z / 2],
      normal: [0, 0, -1],
    },
    {
      id: "front",
      kind: "structural",
      position: [0, 0, z / 2],
      normal: [0, 0, 1],
    },
  ];
}
type DefinitionInput = Pick<
  PartDefinition,
  "kind" | "name" | "description" | "category" | "color" | "size" | "mass"
> &
  Partial<Omit<PartDefinition, "id">>;
function definePart(input: DefinitionInput): PartDefinition {
  const volume =
    input.volume ??
    input.size.reduce((total, n) => total * n, METERS_PER_UNIT ** 3);
  return {
    id: input.kind,
    volume,
    material: { name: "Composite", roughness: 0.7, metalness: 0.05 },
    buoyancy: { displacedVolume: volume, watertight: true },
    sockets: faceSockets(input.size),
    functional: { role: "passive" },
    ...input,
  };
}
export const PARTS: PartDefinition[] = [
  definePart({
    kind: "buoyant-block",
    name: "Buoyant block",
    description: "Lightweight flotation",
    category: "Structure",
    color: palette.cyan,
    size: [2, 0.75, 1.25],
    mass: 0.06,
    material: { name: "Closed-cell foam", roughness: 0.9, metalness: 0 },
  }),
  definePart({
    kind: "platform",
    name: "Platform",
    description: "A base for cargo and parts",
    category: "Structure",
    color: palette.honeycomb,
    size: [2.5, 0.2, 1.5],
    mass: 0.34,
    material: { name: "Wood", roughness: 0.8, metalness: 0 },
  }),
  definePart({
    kind: "beam",
    name: "Beam",
    description: "Extend and join structures",
    category: "Structure",
    color: palette.peach,
    size: [2.5, 0.25, 0.25],
    mass: 0.07,
  }),
  definePart({
    kind: "motor",
    name: "Power module",
    description: "Power for a propeller",
    category: "Motion",
    color: palette.violet,
    size: [0.9, 0.75, 0.8],
    mass: 0.35,
    functional: { role: "power", maxPowerW: 12 },
    sockets: [
      ...faceSockets([0.9, 0.75, 0.8]).filter((s) => s.id !== "front"),
      {
        id: "drive",
        kind: "drive",
        polarity: "output",
        position: [0, 0, 0.4],
        normal: [0, 0, 1],
        up: [0, 1, 0],
      },
    ],
  }),
  definePart({
    kind: "propeller",
    name: "Propeller",
    description: "Push in the direction it faces",
    category: "Motion",
    color: palette.orchid,
    size: [1.2, 1.2, 0.45],
    mass: 0.04,
    functional: { role: "thrust", maxThrustN: 2 },
    sockets: [
      {
        id: "drive",
        kind: "drive",
        polarity: "input",
        up: [0, 1, 0],
        position: [0, 0, -0.225],
        normal: [0, 0, -1],
      },
    ],
  }),
  definePart({
    kind: "rudder",
    name: "Rudder",
    description: "Help your invention steer",
    category: "Motion",
    color: palette.jade,
    size: [0.2, 1.1, 0.8],
    mass: 0.05,
    functional: { role: "steering", maxSteeringAngle: Math.PI / 4 },
  }),
  definePart({
    kind: "ballast",
    name: "Ballast weight",
    description: "Add weight and change balance",
    category: "Structure",
    color: palette["astro-dust"],
    size: [0.8, 0.45, 0.65],
    mass: 0.9,
    material: { name: "Steel", roughness: 0.45, metalness: 0.6 },
  }),
  definePart({
    kind: "cargo-holder",
    name: "Cargo holder",
    description: "Keep the treasure in place",
    category: "Cargo",
    color: palette.peach,
    size: [1.7, 0.7, 1.4],
    mass: 0.12,
    volume: 0.000819,
    buoyancy: { displacedVolume: 0.000819, watertight: false },
    functional: { role: "holder" },
    sockets: [
      ...faceSockets([1.7, 0.7, 1.4]).filter((s) => s.id !== "top"),
      {
        id: "cargo",
        kind: "cargo",
        polarity: "output",
        position: [0, -0.2, 0],
        normal: [0, 1, 0],
      },
    ],
    collisionBoxes: [
      { size: [1.7, 0.15, 1.4], center: [0, -0.275, 0] },
      { size: [0.15, 0.55, 1.4], center: [-0.775, 0.075, 0] },
      { size: [0.15, 0.55, 1.4], center: [0.775, 0.075, 0] },
      { size: [1.4, 0.55, 0.15], center: [0, 0.075, -0.625] },
      { size: [1.4, 0.55, 0.15], center: [0, 0.075, 0.625] },
    ],
  }),
  definePart({
    kind: "treasure",
    name: "Treasure chest",
    description: "Cargo to carry across the sea",
    category: "Cargo",
    color: palette.honeycomb,
    size: [1, 0.7, 0.8],
    mass: 0.4,
    functional: { role: "cargo" },
    sockets: [
      {
        id: "cargo",
        kind: "cargo",
        polarity: "input",
        position: [0, -0.35, 0],
        normal: [0, -1, 0],
      },
    ],
  }),
  // Keep the original pieces so existing projects still load unchanged.
  definePart({
    kind: "block",
    name: "Block",
    description: "A solid starting point.",
    category: "Shapes",
    color: palette.jade,
    size: [1.5, 0.65, 1],
    mass: 0.15,
  }),
  definePart({
    kind: "sphere",
    name: "Sphere",
    description: "Think outside the box.",
    category: "Shapes",
    color: palette.peach,
    size: [1, 1, 1],
    mass: 0.08,
    volume: (4 / 3) * Math.PI * 0.5 ** 3 * METERS_PER_UNIT ** 3,
  }),
  definePart({
    kind: "cylinder",
    name: "Cylinder",
    description: "A different kind of round.",
    category: "Shapes",
    color: palette.violet,
    size: [0.7, 1.4, 0.7],
    mass: 0.11,
    volume: Math.PI * 0.35 ** 2 * 1.4 * METERS_PER_UNIT ** 3,
  }),
  definePart({
    kind: "panel",
    name: "Panel",
    description: "Make a little more space.",
    category: "Shapes",
    color: palette.honeycomb,
    size: [1.8, 0.15, 1.3],
    mass: 0.16,
  }),
  definePart({
    kind: "wedge",
    name: "Wedge",
    description: "Give your idea an angle.",
    category: "Shapes",
    color: palette["astro-dust"],
    size: [1.3, 0.9, 1],
    mass: 0.1,
    volume: 0.5 * 1.3 * 0.9 * METERS_PER_UNIT ** 3,
    sockets: [
      {
        id: "left",
        kind: "structural",
        position: [-0.65, 0, 0],
        normal: [-1, 0, 0],
      },
      {
        id: "bottom",
        kind: "structural",
        position: [0, -0.45, 0],
        normal: [0, -1, 0],
      },
      {
        id: "front",
        kind: "structural",
        position: [-0.325, 0, 0.5],
        normal: [0, 0, 1],
      },
      {
        id: "back",
        kind: "structural",
        position: [-0.325, 0, -0.5],
        normal: [0, 0, -1],
      },
    ],
  }),
  definePart({
    kind: "ring",
    name: "Ring",
    description: "Room for something new.",
    category: "Shapes",
    color: palette.orchid,
    size: [1.2, 0.3, 1.2],
    mass: 0.06,
    volume: 2 * Math.PI ** 2 * 0.45 * 0.15 ** 2 * METERS_PER_UNIT ** 3,
    sockets: faceSockets([1.2, 0.3, 1.2]).map((socket) =>
      socket.id === "top" || socket.id === "bottom"
        ? { ...socket, position: [0.45, socket.position[1], 0] }
        : socket,
    ),
  }),
];
export const getPartDefinition = (kind: PartKind) =>
  PARTS.find((part) => part.kind === kind)!;
export const isPartKind = (kind: unknown): kind is PartKind =>
  PARTS.some((part) => part.kind === kind);

export function partDisplayColor(kind: PartKind, color?: string) {
  const oldDefault =
    kind === "buoyant-block"
      ? palette.jade
      : kind === "sphere"
        ? palette.cyan
        : undefined;
  return !color || color.toLowerCase() === oldDefault?.toLowerCase()
    ? getPartDefinition(kind).color
    : color;
}
