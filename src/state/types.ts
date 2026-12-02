export type Vec3 = [number, number, number];
export type PartKind = 'block' | 'sphere' | 'cylinder' | 'panel' | 'wedge' | 'ring';
export type PartCategory = 'All parts' | 'Shapes' | 'Surfaces';
export interface InventionPart {
  id: string;
  kind: PartKind;
  position: Vec3;
  rotation: Vec3;
  color: string;
}
export interface Project {
  id: string;
  name: string;
  challengeId: 'treasure-voyage';
  parts: InventionPart[];
  updatedAt: string;
}
// Only real simulation runs may produce these records. The preview never writes them.
export interface TestRecord {
  id: string;
  projectId: string;
  startedAt: string;
  outcome: 'completed' | 'stopped';
  notes: string;
}
export type View = 'home' | 'build' | 'test';
