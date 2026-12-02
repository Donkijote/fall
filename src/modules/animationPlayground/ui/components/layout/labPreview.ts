import type { createHowlerAudio } from "../../../adapters/audio/howlerAudio";
import { createZustandLabState } from "../../../adapters/state/zustandLabState";
import { createLab } from "../../../application/lab";
import type { CardDropEffect, Experiment } from "../../../application/lab";

// State-driven effects can start in their target state before the next frame.
// Timelines start after their subscribers have attached to the new lab.
const stateDrivenExperiments = new Set<Experiment>([
  "drop-card",
  "shatter-card",
  "drop-hot-card",
  "drop-flame-card",
  "drop",
  "reset-table",
  "count-cards",
]);

// Reset the lab without replacing the viewport or its WebGL context.
export function createPreview(
  audio: ReturnType<typeof createHowlerAudio>,
  revision: number,
  effect: CardDropEffect,
  experiment?: Experiment,
) {
  const state = createZustandLabState();
  // Dependent studies start from a settled dealt hand on every replay.
  if (
    experiment === "play-card" ||
    experiment === "fall-capture" ||
    experiment === "capture-card" ||
    experiment === "cascade-capture"
  ) {
    state.update((current) => ({ ...current, tableDeals: 1 }));
  }
  if (experiment === "capture-card" || experiment === "cascade-capture") {
    state.update((current) => ({
      ...current,
      centerDeals: 1,
      activeCaptureMode: experiment === "cascade-capture" ? "cascade" : "card",
    }));
  }
  const lab = createLab(state, audio);
  lab.setCaptureIntensity(effect);
  const immediate = experiment !== undefined && stateDrivenExperiments.has(experiment);
  if (immediate) lab.run(experiment);
  return { revision, experiment, autoplay: immediate ? undefined : experiment, lab };
}
