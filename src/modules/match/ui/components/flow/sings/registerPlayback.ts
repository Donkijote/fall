import gsap from "gsap";

export const registerTiming = { enter: 0.55, seal: 1.65, withdraw: 4.2, end: 5.8 } as const;

/** One cancellation owner for board, independently registered ranks, seals and title. */
export function registerPlayback(
  root: HTMLElement,
  reduced: boolean,
  speed: number,
  complete: () => void,
) {
  const board = root.querySelector<HTMLElement>("[data-register-board]")!;
  const plaques = root.querySelectorAll<HTMLElement>("[data-register-plaque]");
  const seals = root.querySelectorAll<HTMLElement>("[data-register-seal]");
  const title = root.querySelector<HTMLElement>("[data-register-title]")!;
  const timeline = gsap.timeline({ onComplete: complete });
  timeline.data = "register-board";
  timeline.timeScale(speed);
  timeline.set(root, { opacity: 1 });
  if (reduced) {
    return timeline
      .set([board, ...plaques, ...seals, title], { opacity: 1 })
      .to({}, { duration: 2.5 })
      .set(root, { opacity: 0 });
  }
  timeline
    .fromTo(
      board,
      { opacity: 0, yPercent: -15 },
      { opacity: 1, yPercent: 0, duration: 0.7, ease: "power2.out" },
      0,
    )
    .fromTo(
      plaques,
      { opacity: 1, yPercent: 110 },
      { yPercent: 0, duration: 0.85, stagger: 0.16, ease: "power2.out" },
      registerTiming.enter,
    )
    .fromTo(
      seals,
      { opacity: 0, scale: 1.65, rotation: -12 },
      { opacity: 1, scale: 1, rotation: 0, duration: 0.32, stagger: 0.24, ease: "back.out(1.4)" },
      registerTiming.seal,
    )
    .fromTo(
      title,
      { opacity: 0, yPercent: 100 },
      { opacity: 1, yPercent: 0, duration: 0.65, ease: "sine.out" },
      1.4,
    )
    .to(
      plaques,
      { yPercent: 110, duration: 0.75, stagger: 0.12, ease: "power2.in" },
      registerTiming.withdraw,
    )
    .to(title, { opacity: 0, yPercent: 100, duration: 0.65, ease: "sine.in" }, 4.45)
    .to(board, { yPercent: 15, opacity: 0, duration: 0.6, ease: "sine.in" }, 5.2)
    .set(root, { opacity: 0 }, registerTiming.end);
  return timeline;
}
