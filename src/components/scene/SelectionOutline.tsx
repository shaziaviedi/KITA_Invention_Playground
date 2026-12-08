import { useEffect, useMemo } from "react";
import { BoxGeometry, EdgesGeometry, LineBasicMaterial } from "three";
import { getPartDefinition } from "../../parts/catalog";
import type { PartKind } from "../../state/types";
import { palette } from "../../styles/palette";
import { usePartAssets } from "./PartAssets";

export function SelectionOutline({ kind }: { kind: PartKind }) {
  const assets = usePartAssets();
  const material = useMemo(
    () =>
      new LineBasicMaterial({
        color:
          getPartDefinition(kind).color === palette.cyan
            ? palette.honeycomb
            : palette.cyan,
        depthTest: false,
      }),
    [kind],
  );
  useEffect(() => () => material.dispose(), [material]);
  const geometry = assets.geometry(`selection:${kind}`, () => {
    const size = getPartDefinition(kind).size;
    const box = new BoxGeometry(
      ...(size.map((n) => n + 0.04) as [number, number, number]),
    );
    const edges = new EdgesGeometry(box);
    box.dispose();
    return edges;
  });
  return (
    <lineSegments
      geometry={geometry}
      material={material}
      renderOrder={6}
      raycast={() => null}
      dispose={null}
    />
  );
}
