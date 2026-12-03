import gsap from "gsap";

import { smallHousePlayback, smallHouseTiming } from "./smallHousePlayback";

function fixture(reduced = false, speed = 1) {
  const root = document.createElement("div");
  root.innerHTML = `<div data-small-house-motion><div data-small-house-lodge style="opacity:0">${[0, 1].map(() => '<span data-small-house-light style="opacity:0"></span><img data-small-house-knight /><div data-small-house-shutter></div><div data-small-house-shutter></div>').join("")}</div><img data-small-house-smoke style="opacity:0" /><img data-small-house-smoke style="opacity:0" /></div><span data-small-house-title style="opacity:0">Small House</span>`;
  document.body.append(root);
  const complete = vi.fn();
  let timeline!: gsap.core.Timeline;
  const context = gsap.context(() => {
    timeline = smallHousePlayback(root, reduced, speed, complete);
  });
  const elements = (name: string) => [
    ...root.querySelectorAll<HTMLElement>(`[data-small-house-${name}]`),
  ];
  const value = (name: string, property: string, index = 0) =>
    Number(gsap.getProperty(elements(name)[index], property));
  return { root, timeline, context, complete, elements, value };
}
afterEach(() => {
  gsap.globalTimeline.clear();
  document.body.replaceChildren();
});

test("shutters reveal stationary knights and close completely before the lodge descends", () => {
  const view = fixture();
  view.timeline.time(0.5);
  expect(
    view.elements("shutter").every((leaf) => Number(gsap.getProperty(leaf, "rotationY")) === 0),
  ).toBe(true);
  view.timeline.time(2);
  expect(view.value("shutter", "rotationY")).toBe(-110);
  expect(view.value("shutter", "rotationY", 1)).toBe(110);
  expect(view.value("shutter", "rotationY", 2)).toBe(-110);
  expect(view.value("light", "opacity")).toBeCloseTo(0.8);
  expect(view.value("title", "opacity")).toBe(1);
  expect(view.elements("knight").every((knight) => knight.style.transform === "")).toBe(true);
  view.timeline.time(5);
  expect(view.value("shutter", "rotationY")).toBeGreaterThan(-110);
  expect(view.value("motion", "yPercent")).toBe(0);
  view.timeline.time(5.55);
  expect(
    view.elements("shutter").every((leaf) => Number(gsap.getProperty(leaf, "rotationY")) === 0),
  ).toBe(true);
  expect(view.value("lodge", "opacity")).toBe(1);
  view.timeline.time(6);
  expect(view.value("motion", "yPercent")).toBeGreaterThan(0);
  expect(view.value("lodge", "opacity")).toBeLessThan(1);
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(smallHouseTiming.end);
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("both smoke layers continue rising and drifting throughout their final opacity fade", () => {
  const view = fixture();
  view.timeline.time(6.1);
  const before = [0, 1].map((index) => ({
    lean: view.value("smoke", "skewX", index),
    rise: view.value("smoke", "scaleY", index),
    opacity: view.value("smoke", "opacity", index),
  }));
  view.timeline.time(6.6);
  before.forEach((previous, index) => {
    expect(view.value("smoke", "skewX", index)).toBeGreaterThan(previous.lean);
    expect(view.value("smoke", "scaleY", index)).toBeGreaterThan(previous.rise);
    expect(view.value("smoke", "opacity", index)).toBeGreaterThan(0);
    expect(view.value("smoke", "opacity", index)).toBeLessThan(previous.opacity);
  });
  const latePose = view.value("smoke", "scaleY");
  view.timeline.time(6.85);
  expect(view.value("smoke", "scaleY")).toBeGreaterThan(latePose);
  expect(view.value("smoke", "opacity")).toBeGreaterThan(0);
  expect(view.value("lodge", "opacity")).toBeGreaterThan(0);
  expect(view.value("motion", "yPercent")).toBeGreaterThan(0);
  expect(view.complete).not.toHaveBeenCalled();
  view.timeline.progress(1);
  expect(view.value("smoke", "opacity")).toBe(0);
  expect(view.value("smoke", "opacity", 1)).toBe(0);
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("reduced motion holds open windows, warm light and static smoke without hinging or drifting", () => {
  const view = fixture(true);
  view.timeline.time(0.01);
  expect(view.value("lodge", "opacity")).toBe(1);
  expect(view.value("title", "opacity")).toBe(1);
  expect(view.value("shutter", "opacity")).toBe(0);
  expect(view.value("smoke", "opacity")).toBe(0.45);
  view.timeline.time(2);
  expect(view.elements("smoke").every((wisp) => wisp.style.transform === "")).toBe(true);
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(2.5);
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("speed and cancellation cover all shutters, smoke, light and the lodge", () => {
  const view = fixture(false, 0.5);
  expect(view.timeline.timeScale()).toBe(0.5);
  view.timeline.time(3);
  view.context.revert();
  expect(view.timeline.parent).toBeNull();
  expect(view.complete).not.toHaveBeenCalled();
  expect(
    [
      ...view.elements("shutter"),
      ...view.elements("smoke"),
      ...view.elements("lodge"),
      ...view.elements("motion"),
    ].every((el) => el.style.transform === ""),
  ).toBe(true);
});
