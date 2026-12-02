import gsap from "gsap";

export const bigHouseTiming = {
  open: 0.7,
  title: 1.3,
  close: 4.5,
  retreat: 5.7,
  end: 6.5,
} as const;

/** Kings remain planted; doors alone reveal/conceal them before the house exits. */
export function bigHousePlayback(
  root: HTMLElement,
  reduced: boolean,
  speed: number,
  complete: () => void,
) {
  const manor = root.querySelector<HTMLElement>("[data-big-house-manor]")!;
  const doors = [...root.querySelectorAll<HTMLElement>("[data-big-house-door]")];
  const cloaks = [...root.querySelectorAll<HTMLElement>("[data-big-house-cloak]")];
  const light = root.querySelector<HTMLElement>("[data-big-house-light]")!;
  const glint = root.querySelector<HTMLElement>("[data-big-house-glint]")!;
  const title = root.querySelector<HTMLElement>("[data-big-house-title]")!;
  const timeline = gsap.timeline({ onComplete: complete });
  timeline.data = "big-house-reveal";
  timeline.timeScale(speed);
  timeline.set(root, { opacity: 1 });
  if (reduced) {
    return timeline
      .set([manor, title], { opacity: 1 })
      .set(light, { opacity: 0.8 })
      .set(doors, { opacity: 0 })
      .to({}, { duration: 2.5 })
      .set(root, { opacity: 0 });
  }
  timeline
    .fromTo(
      manor,
      { opacity: 0, yPercent: 8 },
      { opacity: 1, yPercent: 0, duration: 0.8, ease: "sine.out" },
      0,
    )
    .fromTo(
      light,
      { opacity: 0 },
      { opacity: 0.8, duration: 1.1, ease: "sine.inOut" },
      bigHouseTiming.open,
    )
    .fromTo(
      title,
      { opacity: 0, yPercent: 100 },
      { opacity: 1, yPercent: 0, duration: 0.7, ease: "sine.out" },
      bigHouseTiming.title,
    )
    .fromTo(glint, { opacity: 0, xPercent: -150 }, { opacity: 0.8, duration: 0.2 }, 1.9)
    .to(glint, { xPercent: 550, duration: 1.2, ease: "sine.inOut" }, 1.9)
    .to(glint, { opacity: 0, duration: 0.25 }, 2.85)
    .to(light, { opacity: 0, duration: 1.1, ease: "sine.inOut" }, bigHouseTiming.close)
    .to(title, { opacity: 0, yPercent: 70, duration: 0.7, ease: "sine.in" }, 5.5)
    .to(manor, { opacity: 0, yPercent: 12, duration: 0.8, ease: "sine.in" }, bigHouseTiming.retreat)
    .set(root, { opacity: 0 }, bigHouseTiming.end);
  doors.forEach((leaf, index) => {
    timeline
      .fromTo(
        leaf,
        { rotationY: 0 },
        { rotationY: index === 0 ? -78 : 78, duration: 1.1, ease: "sine.inOut" },
        bigHouseTiming.open,
      )
      .to(leaf, { rotationY: 0, duration: 1.1, ease: "sine.inOut" }, bigHouseTiming.close);
  });
  cloaks.forEach((cloak, index) => {
    timeline.fromTo(
      cloak,
      { skewX: index === 0 ? -1 : 1, scaleX: 0.99 },
      {
        skewX: index === 0 ? 1 : -1,
        scaleX: 1.02,
        duration: 0.95,
        repeat: 4,
        yoyo: true,
        ease: "sine.inOut",
      },
      0.8,
    );
  });
  return timeline;
}
