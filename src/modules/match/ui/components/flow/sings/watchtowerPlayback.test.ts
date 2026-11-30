import gsap from "gsap";

import { watchtowerPlayback, watchtowerTiming } from "./watchtowerPlayback";

function fixture(reduced = false, speed = 1) {
  const root = document.createElement("div");
  root.innerHTML =
    '<div data-watchtower-structure style="opacity:0"><span data-watchtower-light style="opacity:0"></span><div data-watchtower-beam style="opacity:0"></div><img data-watchtower-pennant /></div><img data-watchtower-mist style="opacity:0"/><img data-watchtower-mist style="opacity:0"/><span data-watchtower-title style="opacity:0">Watchtower</span>';
  document.body.append(root);
  const complete = vi.fn();
  let timeline!: gsap.core.Timeline;
  const context = gsap.context(() => {
    timeline = watchtowerPlayback(root, reduced, speed, complete);
  });
  const value = (selector: string, property: string) =>
    Number(gsap.getProperty(root.querySelector(selector)!, property));
  return { root, timeline, complete, context, value };
}
afterEach(() => {
  gsap.globalTimeline.clear();
  document.body.replaceChildren();
});

test("emerges through mist, lights the lantern, then retreats and clears", () => {
  const view = fixture();
  view.timeline.time(0.1);
  expect(view.value("[data-watchtower-structure]", "opacity")).toBe(0);
  expect(view.value("[data-watchtower-light]", "opacity")).toBe(0);
  view.timeline.time(0.8);
  expect(view.value("[data-watchtower-mist]", "opacity")).toBeGreaterThan(0);
  expect(view.value("[data-watchtower-structure]", "opacity")).toBeGreaterThan(0);
  expect(view.value("[data-watchtower-structure]", "yPercent")).toBeGreaterThan(0);
  view.timeline.time(2);
  expect(view.value("[data-watchtower-structure]", "opacity")).toBe(1);
  expect(view.value("[data-watchtower-light]", "opacity")).toBeCloseTo(0.9);
  expect(view.value("[data-watchtower-title]", "opacity")).toBe(1);
  expect(view.complete).not.toHaveBeenCalled();
  view.timeline.time(watchtowerTiming.retreat + 0.6);
  expect(view.value("[data-watchtower-structure]", "opacity")).toBeLessThan(1);
  expect(view.value("[data-watchtower-structure]", "yPercent")).toBeGreaterThan(0);
  expect(view.value("[data-watchtower-light]", "opacity")).toBe(0);
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(watchtowerTiming.end);
  expect(view.root.style.opacity).toBe("0");
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("the beam sweeps while the pennant and both mist layers move independently", () => {
  const view = fixture();
  view.timeline.time(1.4);
  const firstAngle = view.value("[data-watchtower-beam]", "rotation");
  const clothPose = view.value("[data-watchtower-pennant]", "skewY");
  view.timeline.time(3.2);
  expect(view.value("[data-watchtower-beam]", "rotation")).toBeLessThan(firstAngle);
  expect(view.value("[data-watchtower-beam]", "opacity")).toBeGreaterThan(0);
  expect(view.value("[data-watchtower-pennant]", "skewY")).not.toBe(clothPose);
  const wisps = [...view.root.querySelectorAll<HTMLElement>("[data-watchtower-mist]")];
  expect(Number(gsap.getProperty(wisps[0], "xPercent"))).toBeGreaterThan(0);
  expect(Number(gsap.getProperty(wisps[1], "xPercent"))).toBeLessThan(0);
  view.context.revert();
});

test("reduced motion keeps a static lit tower, pennant, mist and title without a sweep", () => {
  const view = fixture(true);
  view.timeline.time(0.01);
  expect(view.value("[data-watchtower-structure]", "opacity")).toBe(1);
  expect(view.value("[data-watchtower-title]", "opacity")).toBe(1);
  expect(view.value("[data-watchtower-light]", "opacity")).toBe(1);
  expect(view.value("[data-watchtower-beam]", "opacity")).toBe(0);
  const pose = view.value("[data-watchtower-mist]", "xPercent");
  view.timeline.time(2);
  expect(view.value("[data-watchtower-mist]", "xPercent")).toBe(pose);
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(2.5);
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("both fog layers keep drifting and expanding until their exit fade is fully transparent", () => {
  const view = fixture();
  const wisps = [...view.root.querySelectorAll<HTMLElement>("[data-watchtower-mist]")];
  view.timeline.time(5.6);
  const before = wisps.map((wisp) => Number(gsap.getProperty(wisp, "xPercent")));
  const scaleBefore = Number(gsap.getProperty(wisps[0], "scale"));
  view.timeline.time(6.2);
  wisps.forEach((wisp, index) => {
    const movement = Number(gsap.getProperty(wisp, "xPercent")) - before[index];
    expect(movement).toBeCloseTo((index === 0 ? 1 : -1) * (17 / 5.5) * 0.6, 3);
    expect(Number(gsap.getProperty(wisp, "opacity"))).toBeGreaterThan(0);
  });
  expect(Number(gsap.getProperty(wisps[0], "scale"))).toBeGreaterThan(scaleBefore);
  const fadingPosition = Number(gsap.getProperty(wisps[0], "xPercent"));
  view.timeline.time(6.45);
  expect(Number(gsap.getProperty(wisps[0], "xPercent"))).toBeGreaterThan(fadingPosition);
  expect(Number(gsap.getProperty(wisps[0], "opacity"))).toBeGreaterThan(0);
  expect(view.complete).not.toHaveBeenCalled();
  view.timeline.progress(1);
  expect(wisps.every((wisp) => Number(gsap.getProperty(wisp, "opacity")) === 0)).toBe(true);
  expect(view.timeline.duration()).toBe(watchtowerTiming.end);
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("speed and cancellation cover the sweep, cloth and mist in one context", () => {
  const view = fixture(false, 0.5);
  expect(view.timeline.timeScale()).toBe(0.5);
  view.timeline.time(3);
  view.context.revert();
  expect(view.timeline.parent).toBeNull();
  expect(view.complete).not.toHaveBeenCalled();
  expect(view.root.querySelector<HTMLElement>("[data-watchtower-pennant]")!.style.transform).toBe(
    "",
  );
  expect(view.root.querySelector<HTMLElement>("[data-watchtower-beam]")!.style.transform).toBe("");
});
