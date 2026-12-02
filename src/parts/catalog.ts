import type { PartCategory, PartKind, Vec3 } from '../state/types';
export interface PartDefinition {
  kind: PartKind;
  name: string;
  description: string;
  category: Exclude<PartCategory, 'All parts'>;
  color: string;
  size: Vec3;
}
export const PARTS: PartDefinition[] = [
  { kind: 'block', name: 'Block', description: 'A solid starting point', category: 'Shapes', color: '#80957A', size: [1.5, 0.65, 1] },
  { kind: 'sphere', name: 'Sphere', description: 'Think outside the box', category: 'Shapes', color: '#E59470', size: [1, 1, 1] },
  { kind: 'cylinder', name: 'Cylinder', description: 'A different kind of round', category: 'Shapes', color: '#AFA6CB', size: [0.7, 1.4, 0.7] },
  { kind: 'panel', name: 'Panel', description: 'Make a little more space', category: 'Surfaces', color: '#F5BE60', size: [1.8, 0.15, 1.3] },
  { kind: 'wedge', name: 'Wedge', description: 'Give your idea an angle', category: 'Shapes', color: '#985454', size: [1.3, 0.9, 1] },
  { kind: 'ring', name: 'Ring', description: 'Room for something new', category: 'Shapes', color: '#A42670', size: [1.2, 0.3, 1.2] },
];
export const getPartDefinition = (kind: PartKind) => PARTS.find((part) => part.kind === kind)!;
