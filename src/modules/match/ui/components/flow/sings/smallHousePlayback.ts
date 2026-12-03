import gsap from "gsap";

export const smallHouseTiming = {
  open: 0.65,
  title: 1.15,
  close: 4.4,
  retreat: 5.6,
  smokeFade: 5.9,
  end: 6.9,
} as const;

/** Shutters reveal stationary knights; chimney smoke drifts through its entire fade. */
export function smallHousePlayback(
  root: HTMLElement,
  reduced: boolean,
  speed: number,
  complete: () => void,
) {
  const lodge = root.querySelector<HTMLElement>("[data-small-house-lodge]")!;
  const motion = root.querySelector<HTMLElement>("[data-small-house-motion]")!;
  const shutters = [...root.querySelectorAll<HTMLElement>("[data-small-house-shutter]")];
  const lights = root.querySelectorAll<HTMLElement>("[data-small-house-light]");
  const wisps = [...root.querySelectorAll<HTMLElement>("[data-small-house-smoke]")];
  const title = root.querySelector<HTMLElement>("[data-small-house-title]")!;
  const timeline = gsap.timeline({ onComplete: complete });
  timeline.data = "small-house-reveal";
  timeline.timeScale(speed);
  timeline.set(root, { opacity: 1 });
  if (reduced) {
    return timeline
      .set([lodge, title], { opacity: 1 })
      .set(shutters, { opacity: 0 })
      .set(lights, { opacity: 0.8 })
      .set(wisps, { opacity: 0.45 })
      .to({}, { duration: 2.5 })
      .set(root, { opacity: 0 });
  }
  timeline
    .fromTo(motion, { yPercent: 8 }, { yPercent: 0, duration: 0.8, ease: "sine.out" }, 0)
    .fromTo(lodge, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "sine.out" }, 0)
    .fromTo(
      lights,
      { opacity: 0 },
      { opacity: 0.8, duration: 1, stagger: 0.12, ease: "sine.inOut" },
      smallHouseTiming.open,
    )
    .fromTo(
      title,
      { opacity: 0, yPercent: 100 },
      { opacity: 1, yPercent: 0, duration: 0.7, ease: "sine.out" },
      smallHouseTiming.title,
    )
    .to(
      lights,
      { opacity: 0, duration: 1, stagger: 0.12, ease: "sine.inOut" },
      smallHouseTiming.close,
    )
    .to(title, { opacity: 0, yPercent: 70, duration: 0.7, ease: "sine.in" }, 5.5)
    .to(
      motion,
      { yPercent: 12, duration: smallHouseTiming.end - smallHouseTiming.retreat, ease: "sine.in" },
      smallHouseTiming.retreat,
    )
    .to(
      lodge,
      { opacity: 0, duration: smallHouseTiming.end - smallHouseTiming.retreat, ease: "sine.in" },
      smallHouseTiming.retreat,
    )
    .to(
      wisps,
      {
        opacity: 0,
        duration: smallHouseTiming.end - smallHouseTiming.smokeFade,
        ease: "sine.inOut",
      },
      smallHouseTiming.smokeFade,
    )
    .set(root, { opacity: 0 }, smallHouseTiming.end);
  shutters.forEach((leaf, index) => {
    const offset = Math.floor(index / 2) * 0.12;
    timeline
      .fromTo(
        leaf,
        { rotationY: 0 },
        { rotationY: index % 2 === 0 ? -110 : 110, duration: 1, ease: "sine.inOut" },
        smallHouseTiming.open + offset,
      )
      .to(leaf, { rotationY: 0, duration: 1, ease: "sine.inOut" }, smallHouseTiming.close + offset);
  });
  wisps.forEach((wisp, index) => {
    timeline
      .set(
        wisp,
        { opacity: 0, skewX: index === 0 ? -4 : 2, scaleX: 1, scaleY: index === 0 ? 1 : 0.9 },
        0,
      )
      .to(
        wisp,
        { opacity: index === 0 ? 0.7 : 0.4, duration: 0.9, ease: "sine.out" },
        0.5 + index * 0.18,
      )
      .to(
        wisp,
        {
          skewX: index === 0 ? 5 : 10,
          scaleX: index === 0 ? 1.12 : 1.2,
          scaleY: index === 0 ? 1.25 : 1.2,
          duration: smallHouseTiming.end,
          ease: "none",
        },
        0,
      );
  });
  return timeline;
}
