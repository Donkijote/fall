import gsap from "gsap";

export const patrolTiming = { title: 0.9, crossing: 6, step: 0.5, end: 6.4 } as const;
// Continue offscreen at the same pace until the soft trailing edge clears the vignette.
export const patrolTravel = { start: -110, end: 130, fadeBehind: 22, fadeWidth: 14 } as const;

/** The march and every stride share one cancellable animation clock. */
export function patrolPlayback(
  root: HTMLElement,
  reduced: boolean,
  speed: number,
  complete: () => void,
) {
  const path = root.querySelector<HTMLElement>("[data-patrol-path]")!;
  const title = root.querySelector<HTMLElement>("[data-patrol-title]")!;
  const guards = root.querySelectorAll<HTMLElement>("[data-patrol-guard]");
  const timeline = gsap.timeline({ onComplete: complete });
  timeline.data = "patrol-march";
  timeline.timeScale(speed);
  timeline.set(root, { opacity: 1 });
  if (reduced) {
    timeline
      .set(root, { "--patrol-pass": 0 })
      .set([path, title], { opacity: 1 })
      .set(root.querySelectorAll("[data-patrol-leg-front]"), { rotation: -10 })
      .set(root.querySelectorAll("[data-patrol-leg-back]"), { rotation: 10 })
      .to({}, { duration: 2.5 })
      .set(root, { opacity: 0 });
    return timeline;
  }
  timeline
    .fromTo(path, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "sine.out" }, 0)
    .fromTo(
      root,
      { "--patrol-pass": patrolTravel.start },
      { "--patrol-pass": patrolTravel.end, duration: patrolTiming.end, ease: "none" },
      0,
    )
    .fromTo(
      title,
      { opacity: 0, yPercent: 80 },
      { opacity: 1, yPercent: 0, duration: 0.8, ease: "sine.out" },
      patrolTiming.title,
    )
    .set(root, { opacity: 0 }, patrolTiming.end);
  guards.forEach((guard, index) => {
    const phase = index * 0.13;
    const front = guard.querySelector<HTMLElement>("[data-patrol-leg-front]")!;
    const back = guard.querySelector<HTMLElement>("[data-patrol-leg-back]")!;
    const body = guard.querySelector<HTMLElement>("[data-patrol-body]")!;
    const cloak = guard.querySelector<HTMLElement>("[data-patrol-cloak]")!;
    timeline
      .fromTo(
        front,
        { rotation: -18 },
        { rotation: 18, duration: patrolTiming.step, repeat: 11, yoyo: true, ease: "sine.inOut" },
        phase,
      )
      .fromTo(
        back,
        { rotation: 18 },
        { rotation: -18, duration: patrolTiming.step, repeat: 11, yoyo: true, ease: "sine.inOut" },
        phase,
      )
      .fromTo(
        body,
        { yPercent: 0 },
        {
          yPercent: -1,
          duration: patrolTiming.step / 2,
          repeat: 23,
          yoyo: true,
          ease: "sine.inOut",
        },
        phase,
      )
      .fromTo(
        cloak,
        { rotation: -4 },
        { rotation: 5, duration: 0.75, repeat: 7, yoyo: true, ease: "sine.inOut" },
        phase,
      );
    guard.querySelectorAll<HTMLElement>("[data-patrol-dust]").forEach((dust, dustIndex) => {
      // Reuse each puff on later footfalls, at the same slower step cadence.
      for (
        let start = 0.45 + phase + dustIndex * patrolTiming.step;
        start + 0.5 <= patrolTiming.crossing;
        start += 6 * patrolTiming.step
      ) {
        timeline
          .fromTo(
            dust,
            { x: 0, y: 0, scale: 0.4, opacity: 0 },
            {
              x: -9 - (dustIndex % 2) * 3,
              y: -5,
              scale: 1.8,
              opacity: 0.5,
              duration: 0.22,
              ease: "sine.out",
            },
            start,
          )
          .to(dust, { x: -18, y: -9, scale: 2.5, opacity: 0, duration: 0.28 }, start + 0.22);
      }
    });
  });
  return timeline;
}
