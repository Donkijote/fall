import gsap from "gsap";

import {
  counterTiming,
  type CounterClock,
  type CounterImpact,
} from "../../../../application/counterMotion";

export const kindCountersTiming = counterTiming;

/** One clock drives the coordinated flip/roll, row, triangular pile, title and contacts. */
export function kindCountersPlayback(
  root: HTMLElement,
  reduced: boolean,
  speed: number,
  complete: () => void,
  motion: { clock: CounterClock; impacts: CounterImpact[]; clack: (strength: number) => void } = {
    clock: { time: 0 },
    impacts: [],
    clack: () => {},
  },
) {
  const counters = root.querySelectorAll<HTMLElement>("[data-kind-counter]");
  const title = root.querySelector<HTMLElement>("[data-kind-counter-title]")!;
  const timeline = gsap.timeline({ onComplete: complete });
  timeline.data = "kind-counters";
  timeline.timeScale(speed);
  timeline.set(root, { opacity: 1 });
  if (reduced) {
    return timeline
      .set([...counters, title], { opacity: 1 })
      .to({}, { duration: 2.5 })
      .set(root, { opacity: 0 });
  }
  timeline
    .fromTo(
      motion.clock,
      { time: 0 },
      { time: counterTiming.end, duration: counterTiming.end, ease: "none" },
      0,
    )
    .fromTo(
      title,
      { opacity: 0, yPercent: 70 },
      { opacity: 1, yPercent: 0, duration: 0.6, ease: "sine.out" },
      counterTiming.settle,
    )
    .to(root, { opacity: 0, duration: 0.8, ease: "sine.inOut" }, counterTiming.exit)
    .set(root, { opacity: 0 }, counterTiming.end);
  [
    ...motion.impacts,
    { time: counterTiming.gatherContact, strength: 0.55 },
    { time: counterTiming.topLanding, strength: 0.65 },
  ].forEach((impact) => {
    timeline.call(() => motion.clack(impact.strength), [], impact.time);
  });
  return timeline;
}
