import gsap from "gsap";

export const watchtowerTiming = { light: 1.05, title: 1.2, retreat: 4.8, end: 6.5 } as const;

/** Mist, lookout light and cloth share one timeline and cancellation owner. */
export function watchtowerPlayback(
  root: HTMLElement,
  reduced: boolean,
  speed: number,
  complete: () => void,
) {
  const tower = root.querySelector<HTMLElement>("[data-watchtower-structure]")!;
  const light = root.querySelector<HTMLElement>("[data-watchtower-light]")!;
  const beam = root.querySelector<HTMLElement>("[data-watchtower-beam]")!;
  const flag = root.querySelector<HTMLElement>("[data-watchtower-pennant]")!;
  const title = root.querySelector<HTMLElement>("[data-watchtower-title]")!;
  const mist = root.querySelectorAll<HTMLElement>("[data-watchtower-mist]");
  const timeline = gsap.timeline({ onComplete: complete });
  timeline.data = "watchtower-lookout";
  timeline.timeScale(speed);
  timeline.set(root, { opacity: 1 });
  if (reduced) {
    timeline
      .set([tower, flag, title, light], { opacity: 1, yPercent: 0 })
      .set(mist, { opacity: 0.45 })
      .set(beam, { opacity: 0 })
      .to({}, { duration: 2.5 })
      .set(root, { opacity: 0 });
    return timeline;
  }
  timeline
    .fromTo(
      tower,
      { yPercent: 12, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 1.2, ease: "power2.out" },
      0.15,
    )
    .fromTo(
      light,
      { opacity: 0, scale: 0.45 },
      { opacity: 0.9, scale: 1, duration: 0.55, ease: "sine.out" },
      watchtowerTiming.light,
    )
    .fromTo(
      beam,
      { opacity: 0, rotation: 155 },
      { opacity: 0.42, duration: 0.65, ease: "sine.out" },
      1.2,
    )
    .to(beam, { rotation: 25, duration: 2.9, ease: "sine.inOut" }, 1.3)
    .to(beam, { opacity: 0, duration: 0.55, ease: "sine.inOut" }, 4.2)
    .to(light, { opacity: 0, scale: 0.6, duration: 0.7, ease: "sine.inOut" }, 4.25)
    .fromTo(
      flag,
      { opacity: 1, skewY: -3, scaleX: 0.94, rotation: -2 },
      {
        skewY: 3,
        scaleX: 1,
        rotation: 1,
        duration: 0.7,
        repeat: 5,
        yoyo: true,
        ease: "sine.inOut",
      },
      0.6,
    )
    .fromTo(
      title,
      { opacity: 0, yPercent: 60 },
      { opacity: 1, yPercent: 0, duration: 0.65, ease: "sine.out" },
      watchtowerTiming.title,
    )
    .to(
      tower,
      { yPercent: 14, opacity: 0, duration: 1.15, ease: "sine.inOut" },
      watchtowerTiming.retreat,
    )
    .to(
      title,
      { opacity: 0, yPercent: 30, duration: 0.85, ease: "sine.inOut" },
      watchtowerTiming.retreat,
    )
    .to(mist, { opacity: 0, duration: 0.8, ease: "sine.inOut" }, 5.7)
    .set(root, { opacity: 0 }, watchtowerTiming.end);
  // Keep the original drift rate, continuing through the full final opacity fade.
  const mistTravel = (17 / 5.5) * watchtowerTiming.end;
  const mistScale = 1 + (0.08 / 5.5) * watchtowerTiming.end;
  mist.forEach((wisp, index) => {
    timeline
      .set(wisp, { xPercent: index === 0 ? -9 : 9, scale: 1, opacity: 0 }, 0)
      .to(wisp, { opacity: index === 0 ? 0.7 : 0.4, duration: 0.8, ease: "sine.out" }, index * 0.12)
      .to(
        wisp,
        {
          xPercent: index === 0 ? -9 + mistTravel : 9 - mistTravel,
          scale: mistScale,
          duration: watchtowerTiming.end,
          ease: "none",
        },
        0,
      )
      .to(wisp, { opacity: index === 0 ? 0.9 : 0.6, duration: 0.65, ease: "sine.inOut" }, 4.55);
  });
  return timeline;
}
