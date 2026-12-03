import { PHYSICS } from "../simulation/constants";
import { reasonText, type TestRecord } from "../simulation/types";
export type GuideLevel = "Nudge" | "Clue" | "Explain";
type Topic =
  | "flotation"
  | "balance"
  | "drive"
  | "clearance"
  | "cargo"
  | "controls"
  | "explore";
const guidance: Record<Topic, Record<GuideLevel, string>> = {
  flotation: {
    Nudge: "What could help your invention stay afloat?",
    Clue: "Floating depends on the balance between weight and the water a shape can push aside.",
    Explain:
      "Water pushes upward on submerged parts. If their combined lift cannot balance the weight, the invention sinks. What could you change about its weight or flotation, then test again?",
  },
  balance: {
    Nudge: "Where is most of the weight sitting?",
    Clue: "The height and position of the weight can change how easily a floating structure tips.",
    Explain:
      "Weight pulls down through the center of mass, while water pushes up on submerged parts. Their positions affect roll and pitch. How could you explore a different weight arrangement without changing everything at once?",
  },
  drive: {
    Nudge: "What could help turn power into movement?",
    Clue: "A motor and propeller need a drive connection. A separate powered piece cannot pull the whole invention along.",
    Explain:
      "An enabled motor supplies a directly connected propeller. Thrust follows the direction the propeller faces; drag resists movement. Which connection, setting, or orientation would you like to investigate?",
  },
  clearance: {
    Nudge: "Could the shape of your invention help it through?",
    Clue: "Width, turning space, and the path you choose can all affect obstacle clearance.",
    Explain:
      "Collisions use the positions and sizes of the assembled pieces. A shape may fit one passage and struggle in another. What could you learn by changing the shape or trying another route?",
  },
  cargo: {
    Nudge: "How could you keep the treasure more secure?",
    Clue: "The treasure needs support or a cargo connection, and it needs to stay above the water.",
    Explain:
      "Loose treasure can slide off a supporting surface. A cargo socket holds it in place, but even secured treasure can get wet if the structure sits too low or tips. What would you like to try changing?",
  },
  controls: {
    Nudge: "What could you try with the movement controls?",
    Clue: "This build had connected propulsion, but no powered input was recorded.",
    Explain:
      "W or the Forward button asks a connected propeller to push. S reverses at reduced power. A and D need a rudder and water flow to steer. What do you notice when you try one control at a time?",
  },
  explore: {
    Nudge: "What would you like to find out on your next try?",
    Clue: "Changing one thing can make its effect easier to notice.",
    Explain:
      "Your results are clues about your own design. You could compare another arrangement, a different route, or a new way to carry the treasure. There is more than one way to invent a crossing.",
  },
};
export function attemptTitle(test: TestRecord) {
  return test.outcome === "success"
    ? "Treasure delivered"
    : test.outcome === "stopped"
      ? "Test stopped"
      : reasonText[test.reason!];
}
export function guideTopic(test: TestRecord): Topic {
  if (test.outcome === "success") return "explore";
  if (
    test.reason === "sunk" ||
    (test.reason === "cargo-wet" &&
      test.build.groups === 1 &&
      test.build.massKg > test.build.displacedVolumeM3 * PHYSICS.waterDensity)
  )
    return "flotation";
  if (
    (test.evidence?.maxTiltRadians ?? 0) > Math.PI / 3 &&
    test.cargo === "wet"
  )
    return "balance";
  if (test.reason === "cargo-lost" || test.reason === "cargo-wet")
    return "cargo";
  if (test.reason === "stuck" || (test.evidence?.rocksTouched ?? 0) > 0)
    return "clearance";
  if (test.duration >= 3 && test.distanceM < 0.5) {
    const powered =
      test.evidence?.hasConnectedPropulsion ?? test.build.poweredPropellers > 0;
    if (!powered) return "drive";
    if (test.evidence?.poweredSeconds === 0) return "controls";
    return "drive";
  }
  return "explore";
}
export function guideFor(test: TestRecord) {
  return guidance[guideTopic(test)];
}
export function mainObservation(test: TestRecord): string {
  if (test.outcome === "success")
    return "Your invention carried the treasure to the finish and kept it dry.";
  if (test.reason === "sunk")
    return "The main connected structure stayed fully underwater.";
  if (
    (test.evidence?.maxTiltRadians ?? 0) > Math.PI / 3 &&
    test.cargo === "wet"
  )
    return "The invention tilted strongly during this run, and the treasure got wet.";
  if (test.reason === "cargo-lost")
    return "The treasure lost support during this run.";
  if (test.reason === "cargo-wet") return "The treasure touched the water.";
  if ((test.evidence?.rocksTouched ?? 0) > 0)
    return test.reason === "stuck"
      ? "The invention contacted a rock and stayed blocked under power."
      : "The invention made contact with a rock during this run.";
  if (test.reason === "stuck")
    return "The invention stayed against an obstacle while power was requested.";
  if (
    test.duration >= 3 &&
    test.distanceM < 0.5 &&
    (test.evidence?.hasConnectedPropulsion === false ||
      test.build.poweredPropellers === 0)
  )
    return "The main structure had no connected propulsion and travelled less than half a metre.";
  return test.outcome === "stopped"
    ? `You ended this test after reaching ${test.section.toLowerCase()}.`
    : `The treasure reached ${test.section.toLowerCase()} before time ran out.`;
}
export function compareAttempts(current: TestRecord, previous?: TestRecord) {
  if (!previous || previous.projectId !== current.projectId) return null;
  if (current.outcome === "success" && previous.outcome === "success")
    return "Both attempts carried the treasure to the finish. What else could you explore?";
  if (current.section === previous.section && current.cargo === previous.cargo)
    return `Both attempts reached ${current.section.toLowerCase()} with cargo ${current.cargo}.`;
  return `Previous attempt: ${previous.section}, cargo ${previous.cargo}. This time: ${current.section}, cargo ${current.cargo}.`;
}
