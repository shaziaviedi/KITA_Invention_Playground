import { resolvePlacement } from "../editor/assembly";
import { defaultProperties, getPartDefinition } from "../parts/catalog";
import type { Assembly, PartKind, Vec3 } from "../state/types";
// These are regression fixtures, never starter templates or automatically supplied inventions.
export function voyageFixture(layout: "wide" | "narrow" = "wide") {
  let assembly: Assembly = { parts: [], connections: [] };
  const add = (kind: PartKind, position: Vec3, rotation: Vec3 = [0, 0, 0]) => {
    position = [position[0], position[1] + 1.1, position[2]];
    const part = {
      id: `${kind}-${assembly.parts.length}`,
      kind,
      position,
      rotation,
      color: getPartDefinition(kind).color,
      properties: defaultProperties(),
    };
    const result = resolvePlacement(part, assembly, false);
    if (result.error) throw new Error(result.error);
    assembly = {
      parts: [...assembly.parts, result.part],
      connections: result.connections,
    };
  };
  if (layout === "wide") {
    for (const x of [-2, 0, 2]) add("buoyant-block", [x, 0.375, 0]);
    add("buoyant-block", [0, 0.375, -1.25]);
    add("buoyant-block", [0, 0.375, 1.25]);
  } else {
    for (const z of [-1.25, 0, 1.25]) add("buoyant-block", [0, 0.375, z]);
  }
  const front = 1.25;
  const back = -1.25;
  add("motor", [0, 0.375, front + 1.025]);
  add("propeller", [0, 0.375, front + 1.65]);
  add("rudder", [0, -0.55, back]);
  add("cargo-holder", [0, 1.1, 0]);
  add("treasure", [0, 1.25, 0]);
  return assembly;
}
