import gsap from "gsap";

export const kindHeraldryTiming = {
  unfurl: 0.9,
  laurel: 1.25,
  exit: 5.9,
  end: 6.8,
} as const;

/** Match-winning value declaration only; actual results still settle at deal end. */
export function kindHeraldryPlayback(
  root: HTMLElement,
  reduced: boolean,
  speed: number,
  complete: () => void,
) {
  const shields = [...root.querySelectorAll<HTMLElement>("[data-kind-shield]")];
  const standards = root.querySelectorAll<HTMLElement>("[data-kind-standard]");
  const unfurls = root.querySelectorAll<HTMLElement>("[data-kind-unfurl]");
  const cloth = [...root.querySelectorAll<HTMLElement>("[data-kind-cloth]")];
  const laurels = root.querySelectorAll<HTMLElement>("[data-kind-laurel]");
  const glints = root.querySelectorAll<HTMLElement>("[data-kind-glint]");
  const borders = root.querySelectorAll<HTMLElement>("[data-kind-border-glint]");
  const laurelShine = root.querySelectorAll<HTMLElement>("[data-kind-laurel-glint]");
  const motes = root.querySelectorAll<HTMLElement>("[data-kind-mote]");
  const title = root.querySelector<HTMLElement>("[data-kind-heraldry-title]")!;
  const timeline = gsap.timeline({ onComplete: complete });
  timeline.data = "kind-heraldry";
  timeline.timeScale(speed);
  timeline.set(root, { opacity: 1 });
  if (reduced) {
    return timeline
      .set([...shields, ...standards, ...laurels, title], { opacity: 1 })
      .to({}, { duration: 2.5 })
      .set(root, { opacity: 0 });
  }
  shields.forEach((item, index) => {
    timeline.fromTo(
      item,
      { opacity: 0, xPercent: (index - 1) * 65, yPercent: 35 },
      { opacity: 1, xPercent: 0, yPercent: 0, duration: 1, ease: "power2.out" },
      index * 0.08,
    );
  });
  timeline
    .set(standards, { opacity: 1 }, kindHeraldryTiming.unfurl)
    .fromTo(
      unfurls,
      { clipPath: "inset(0% 0% 100% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, stagger: 0.1, ease: "power2.out" },
      kindHeraldryTiming.unfurl,
    )
    .fromTo(
      laurels,
      { opacity: 0, scaleY: 0.6, clipPath: "inset(100% 0% 0% 0%)" },
      { opacity: 1, scaleY: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "sine.out" },
      kindHeraldryTiming.laurel,
    )
    .fromTo(
      title,
      { opacity: 0, yPercent: 70 },
      { opacity: 1, yPercent: 0, duration: 0.7, ease: "sine.out" },
      1.4,
    )
    .fromTo(
      glints,
      { opacity: 0, xPercent: -180 },
      { opacity: 0.7, duration: 0.15, stagger: 0.08 },
      2,
    )
    .to(glints, { xPercent: 550, duration: 1.1, stagger: 0.08, ease: "sine.inOut" }, 2)
    .to(glints, { opacity: 0, duration: 0.2, stagger: 0.08 }, 2.95)
    .fromTo(motes, { opacity: 0, yPercent: 0 }, { opacity: 0.5, duration: 0.3, stagger: 0.12 }, 2.1)
    .to(motes, { opacity: 0, yPercent: -1400, duration: 2, stagger: 0.12, ease: "sine.out" }, 2.5)
    .to(root, { opacity: 0, duration: 0.9, ease: "sine.inOut" }, kindHeraldryTiming.exit)
    .set(root, { opacity: 0 }, kindHeraldryTiming.end);
  cloth.forEach((fabric, index) => {
    timeline.fromTo(
      fabric,
      { skewY: index === 0 ? -1.5 : 1.5, scaleX: 0.98 },
      {
        skewY: index === 0 ? 1.5 : -1.5,
        scaleX: 1.02,
        duration: (kindHeraldryTiming.end - 0.6) / 8,
        repeat: 7,
        yoyo: true,
        ease: "sine.inOut",
      },
      0.6,
    );
  });
  for (const start of [2.2, 4.1, 5.6]) {
    timeline
      .fromTo(borders, { xPercent: -180, opacity: 0 }, { opacity: 0.95, duration: 0.18 }, start)
      .to(borders, { xPercent: 550, duration: 0.9, ease: "sine.inOut" }, start)
      .to(borders, { opacity: 0, duration: 0.2 }, start + 0.9)
      .fromTo(laurelShine, { yPercent: 380, opacity: 0 }, { opacity: 0.9, duration: 0.18 }, start)
      .to(laurelShine, { yPercent: -150, duration: 0.9, ease: "sine.inOut" }, start)
      .to(laurelShine, { opacity: 0, duration: 0.2 }, start + 0.9);
  }
  return timeline;
}
