import gsap from "gsap";

import { pairScrollPlayback, pairScrollTiming } from "./pairScrollPlayback";

function fixture(reduced = false, speed = 1) {
  const root = document.createElement("div");
  root.style.opacity = "0";
  root.style.setProperty("--pair-roll-offset", "31");
  root.innerHTML =
    '<div data-pair-paper><div data-pair-left style="opacity:0"></div><div data-pair-right style="opacity:0"></div><span data-pair-title style="opacity:0">Pair</span></div><div data-pair-top></div><div data-pair-bottom></div>';
  document.body.append(root);
  const complete = vi.fn();
  let timeline!: gsap.core.Timeline;
  const context = gsap.context(() => {
    timeline = pairScrollPlayback(root, reduced, speed, complete);
  });
  const value = (selector: string, property: string) =>
    Number(gsap.getProperty(root.querySelector(selector)!, property));
  return { root, timeline, complete, context, value };
}

afterEach(() => {
  gsap.globalTimeline.clear();
  document.body.replaceChildren();
});

test("unrolls first, fades figures inward independently, holds the title, then rolls closed", () => {
  const view = fixture();
  view.timeline.time(0.15);
  expect(Number(view.root.style.getPropertyValue("--pair-roll-offset"))).toBe(31);
  expect(view.value("[data-pair-left]", "opacity")).toBe(0);
  expect(view.value("[data-pair-title]", "opacity")).toBe(0);
  view.timeline.time(1.1);
  expect(Number(view.root.style.getPropertyValue("--pair-roll-offset"))).toBe(0);
  expect(view.value("[data-pair-left]", "xPercent")).toBeLessThan(0);
  expect(view.value("[data-pair-right]", "xPercent")).toBeGreaterThan(0);
  expect(view.value("[data-pair-left]", "opacity")).toBeGreaterThan(0);
  view.timeline.time(2);
  expect(view.value("[data-pair-left]", "xPercent")).toBe(0);
  expect(view.value("[data-pair-right]", "xPercent")).toBe(0);
  expect(view.value("[data-pair-title]", "opacity")).toBe(1);
  expect(view.complete).not.toHaveBeenCalled();
  view.timeline.time(pairScrollTiming.close);
  expect(view.value("[data-pair-left]", "opacity")).toBe(1);
  expect(view.value("[data-pair-right]", "opacity")).toBe(1);
  view.timeline.time(pairScrollTiming.close + 0.35);
  expect(Number(view.root.style.getPropertyValue("--pair-roll-offset"))).toBeGreaterThan(0);
  expect(view.value("[data-pair-left]", "opacity")).toBe(1);
  expect(view.value("[data-pair-right]", "opacity")).toBe(1);
  expect(view.value("[data-pair-title]", "opacity")).toBe(1);
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(pairScrollTiming.end);
  expect(view.root.style.opacity).toBe("0");
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("reduced motion presents a static open scroll, retains a reading interval, then clears", () => {
  const view = fixture(true);
  view.timeline.time(0.01);
  expect(view.value("[data-pair-left]", "opacity")).toBe(1);
  expect(view.value("[data-pair-left]", "xPercent")).toBe(0);
  expect(Number(view.root.style.getPropertyValue("--pair-roll-offset"))).toBe(0);
  expect(view.value("[data-pair-title]", "opacity")).toBe(1);
  expect(view.complete).not.toHaveBeenCalled();
  view.timeline.progress(1);
  expect(view.complete).toHaveBeenCalledOnce();
  expect(view.root.style.opacity).toBe("0");
  view.context.revert();
});

test("speed changes the clock; cancellation removes the timeline and suppresses completion", () => {
  const view = fixture(false, 0.5);
  expect(view.timeline.timeScale()).toBe(0.5);
  view.timeline.time(1.2);
  view.context.revert();
  expect(view.timeline.parent).toBeNull();
  expect(view.complete).not.toHaveBeenCalled();
  expect(view.root.style.opacity).toBe("0");
  expect(view.root.querySelector<HTMLElement>("[data-pair-left]")!.style.transform).toBe("");
});

test("opening and closing use one reversible offset for both rollers and the paper aperture", () => {
  for (const progress of [0.1, 0.25, 0.5, 0.75, 0.9]) {
    const view = fixture();
    view.timeline.time(0.15);
    view.timeline.time(pairScrollTiming.open + 0.85 * progress);
    const opening = Number(view.root.style.getPropertyValue("--pair-roll-offset"));
    view.timeline.time(pairScrollTiming.close + 0.7 * (1 - progress));
    const closing = Number(view.root.style.getPropertyValue("--pair-roll-offset"));
    expect(opening).toBeCloseTo(closing, 3);
    expect(opening).toBeGreaterThan(0);
    expect(opening).toBeLessThan(31);
    view.context.revert();
  }
});
