import type { TestRecord } from "../../simulation/types";
import { mainObservation, compareAttempts } from "../../learning/inventorGuide";
import { InventorGuide } from "./InventorGuide";
import { ReflectionEditor } from "./ReflectionEditor";
export function AttemptReview({
  test,
  previous,
  showBuild = false,
}: {
  test: TestRecord;
  previous?: TestRecord;
  showBuild?: boolean;
}) {
  const comparison = compareAttempts(test, previous);
  return (
    <div className="attempt-review">
      <p>{mainObservation(test)}</p>
      {comparison && <p className="attempt-comparison">{comparison}</p>}
      {showBuild && (
        <p className="attempt-build">
          {test.build.massKg.toFixed(2)} kg ·{" "}
          {(test.build.displacedVolumeM3 * 1000).toFixed(1)} L displacement ·{" "}
          {test.build.widthUnits.toFixed(1)} units wide · {test.build.groups}{" "}
          {test.build.groups === 1 ? "connected group" : "separate groups"} ·{" "}
          {test.build.poweredPropellers} powered{" "}
          {test.build.poweredPropellers === 1 ? "propeller" : "propellers"} ·{" "}
          {test.build.rudders} {test.build.rudders === 1 ? "rudder" : "rudders"}
        </p>
      )}
      <InventorGuide key={test.id} test={test} />
      <ReflectionEditor test={test} />
    </div>
  );
}
