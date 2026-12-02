import gsap from "gsap";

import { bigHousePlayback, bigHouseTiming } from "./bigHousePlayback";

function fixture(reduced = false, speed = 1) {
  const root = document.createElement("div");
  root.innerHTML =
    '<div data-big-house-manor style="opacity:0"><div data-big-house-light style="opacity:0"></div><img data-big-house-king /><img data-big-house-king /><img data-big-house-cloak /><img data-big-house-cloak /><div data-big-house-door></div><div data-big-house-door></div><span data-big-house-glint style="opacity:0"></span></div><span data-big-house-title style="opacity:0">Big House</span>';
  document.body.append(root);
  const complete = vi.fn();
  let timeline!: gsap.core.Timeline;
  const context = gsap.context(() => {
    timeline = bigHousePlayback(root, reduced, speed, complete);
  });
  const elements = (name: string) => [
    ...root.querySelectorAll<HTMLElement>(`[data-big-house-${name}]`),
  ];
  const value = (name: string, property: string, index = 0) =>
    Number(gsap.getProperty(elements(name)[index], property));
  return { root, timeline, context, complete, elements, value };
}
afterEach(() => {
  gsap.globalTimeline.clear();
  document.body.replaceChildren();
});

test("doors reveal planted kings, then fully close before the manor descends and fades", () => {
  const view = fixture();
  view.timeline.time(0.5);
  expect(view.value("door", "rotationY")).toBe(0);
  view.timeline.time(2);
  expect(view.value("door", "rotationY")).toBe(-78);
  expect(view.value("door", "rotationY", 1)).toBe(78);
  expect(view.value("light", "opacity")).toBeCloseTo(0.8);
  expect(view.value("title", "opacity")).toBe(1);
  expect(view.elements("king").every((king) => king.style.transform === "")).toBe(true);
  view.timeline.time(5);
  expect(view.value("door", "rotationY")).toBeGreaterThan(-78);
  expect(view.value("door", "rotationY")).toBeLessThan(0);
  expect(view.value("manor", "yPercent")).toBe(0);
  view.timeline.time(5.65);
  expect(view.value("door", "rotationY")).toBe(0);
  expect(view.value("door", "rotationY", 1)).toBe(0);
  expect(view.value("manor", "opacity")).toBe(1);
  view.timeline.time(6);
  expect(view.value("manor", "yPercent")).toBeGreaterThan(0);
  expect(view.value("manor", "opacity")).toBeLessThan(1);
  expect(view.complete).not.toHaveBeenCalled();
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(bigHouseTiming.end);
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("cloth stirs separately from stationary bodies and the crest highlight clears", () => {
  const view = fixture();
  view.timeline.time(1.2);
  const pose = view.value("cloak", "skewX");
  view.timeline.time(2.4);
  expect(view.value("cloak", "skewX")).not.toBe(pose);
  expect(view.value("cloak", "skewX", 1)).toBeCloseTo(-view.value("cloak", "skewX"));
  expect(view.value("glint", "opacity")).toBeGreaterThan(0);
  expect(view.elements("king").every((king) => king.style.transform === "")).toBe(true);
  view.timeline.time(3.2);
  expect(view.value("glint", "opacity")).toBe(0);
  view.context.revert();
});

test("reduced motion holds a static open manor with no cloth movement or glint", () => {
  const view = fixture(true);
  view.timeline.time(0.01);
  expect(view.value("manor", "opacity")).toBe(1);
  expect(view.value("title", "opacity")).toBe(1);
  expect(view.value("door", "opacity")).toBe(0);
  expect(view.value("glint", "opacity")).toBe(0);
  view.timeline.time(2);
  expect(view.elements("cloak").every((cloak) => cloak.style.transform === "")).toBe(true);
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(2.5);
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("speed and cancellation cover hinged doors, cloth, light and the full scene", () => {
  const view = fixture(false, 0.5);
  expect(view.timeline.timeScale()).toBe(0.5);
  view.timeline.time(3);
  view.context.revert();
  expect(view.timeline.parent).toBeNull();
  expect(view.complete).not.toHaveBeenCalled();
  expect(
    [...view.elements("door"), ...view.elements("cloak"), ...view.elements("manor")].every(
      (el) => el.style.transform === "",
    ),
  ).toBe(true);
});
