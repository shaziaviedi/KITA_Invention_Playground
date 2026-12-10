import { poweredPropeller } from "../editor/assembly";
import { getPartDefinition } from "../parts/catalog";
import { PHYSICS } from "../simulation/constants";
import type { TestRecord } from "../simulation/types";
import type { Project } from "../state/types";
import { guideTopic, mainObservation } from "./inventorGuide";

export const BUILDING_TIPS = [
  {
    id: "flotation",
    title: "Make it float",
    text: "Try adding enough buoyant parts to support the weight of your invention.",
  },
  {
    id: "balance",
    title: "Keep it balanced",
    text: "Think about where you place heavier components. Does your invention tip to one side?",
  },
  {
    id: "drive",
    title: "Give it power",
    text: "A propeller needs a drive connection to an enabled power module. Which direction will it push?",
  },
  {
    id: "cargo",
    title: "Carry the treasure",
    text: "Add a treasure chest and explore a secure place for it on your invention.",
  },
  {
    id: "explore",
    title: "Test and improve",
    text: "If something doesn't work, change one part and try again. What do you notice?",
  },
] as const;
export type BuildingSuggestion = { index: number; observation?: string };

export function buildingSuggestion(
  project: Project,
  lastTest?: TestRecord,
): BuildingSuggestion {
  const tip = (
    id: (typeof BUILDING_TIPS)[number]["id"],
    observation?: string,
  ) => ({
    index: BUILDING_TIPS.findIndex((item) => item.id === id),
    observation,
  });
  if (!project.parts.length) return tip("flotation");
  if (!project.parts.some((part) => part.kind === "treasure"))
    return tip("cargo");
  if (lastTest?.projectId === project.id && lastTest.outcome === "failure") {
    const topic = guideTopic(lastTest);
    const id =
      topic === "flotation" ||
      topic === "balance" ||
      topic === "drive" ||
      topic === "cargo"
        ? topic
        : "explore";
    return tip(id, `Last test: ${mainObservation(lastTest)}`);
  }
  const totals = project.parts.reduce(
    (sum, part) => {
      const definition = getPartDefinition(part.kind);
      return {
        mass: sum.mass + definition.mass,
        volume: sum.volume + definition.buoyancy.displacedVolume,
      };
    },
    { mass: 0, volume: 0 },
  );
  if (totals.mass >= totals.volume * PHYSICS.waterDensity)
    return tip("flotation");
  if (!project.parts.some((part) => poweredPropeller(part.id, project)))
    return tip("drive");
  return tip("explore");
}
