import gsap from "gsap";

/** Percentages of the complete scroll, shared by layout and the paper aperture. */
export const pairScrollGeometry = { paperTop: 9, paperBottom: 82, rollerTravel: 31 } as const;

export const pairScrollTiming = {
  open: 0.18,
  figures: 0.8,
  title: 1.35,
  close: 3.55,
  end: 4.45,
} as const;

/** Run inside the caller's GSAP context so interruption restores every layer. */
export function pairScrollPlayback(
  root: HTMLElement,
  reduced: boolean,
  speed: number,
  complete: () => void,
) {
  const left = root.querySelector<HTMLElement>("[data-pair-left]")!;
  const right = root.querySelector<HTMLElement>("[data-pair-right]")!;
  const title = root.querySelector<HTMLElement>("[data-pair-title]")!;
  const timeline = gsap.timeline({ onComplete: complete });
  timeline.data = "pair-scroll";
  timeline.timeScale(speed);
  if (reduced) {
    timeline
      .set(root, { opacity: 1 })
      .set(root, { "--pair-roll-offset": 0 })
      .set([left, right], { xPercent: 0, opacity: 1 })
      .set(title, { opacity: 1 })
      .to({}, { duration: 2.25 })
      .set(root, { opacity: 0 });
    return timeline;
  }
  timeline
    .set(root, { opacity: 1 })
    .set(root, { "--pair-roll-offset": pairScrollGeometry.rollerTravel })
    .set(left, { opacity: 0, xPercent: -30 })
    .set(right, { opacity: 0, xPercent: 30 })
    .set(title, { opacity: 0 })
    .fromTo(root, { scale: 0.92 }, { scale: 1, duration: 0.3, ease: "power2.out" }, 0)
    .to(
      root,
      { "--pair-roll-offset": 0, duration: 0.85, ease: "power2.inOut" },
      pairScrollTiming.open,
    )
    .to(
      left,
      { xPercent: 0, opacity: 1, duration: 0.95, ease: "power2.out" },
      pairScrollTiming.figures,
    )
    .to(
      right,
      { xPercent: 0, opacity: 1, duration: 0.95, ease: "power2.out" },
      pairScrollTiming.figures,
    )
    .to(title, { opacity: 1, duration: 0.4, ease: "sine.out" }, pairScrollTiming.title)
    .to(
      root,
      {
        "--pair-roll-offset": pairScrollGeometry.rollerTravel,
        duration: 0.7,
        ease: "power2.inOut",
      },
      pairScrollTiming.close,
    )
    .to(
      root,
      { opacity: 0, scale: 0.94, duration: 0.2, ease: "sine.in" },
      pairScrollTiming.end - 0.2,
    );
  return timeline;
}
