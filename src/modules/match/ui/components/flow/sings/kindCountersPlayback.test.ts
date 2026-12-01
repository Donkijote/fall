import gsap from "gsap";

import { kindCountersPlayback, kindCountersTiming } from "./kindCountersPlayback";

function fixture(reduced = false, speed = 1) {
  const root = document.createElement("div");
  root.innerHTML =
    '<div data-kind-counter-group><img data-kind-counter style="opacity:0" /><img data-kind-counter style="opacity:0" /><img data-kind-counter style="opacity:0" /></div><span data-kind-counter-title style="opacity:0">Three of a Kind</span>';
  document.body.append(root);
  const complete = vi.fn(),
    clack = vi.fn();
  const clock = { time: 0 };
  let timeline!: gsap.core.Timeline;
  const context = gsap.context(() => {
    timeline = kindCountersPlayback(root, reduced, speed, complete, {
      clock,
      impacts: [
        { time: 0.6, strength: 0.8 },
        { time: 0.9, strength: 0.5 },
      ],
      clack,
    });
  });
  return { root, timeline, context, complete, clock, clack };
}
afterEach(() => {
  gsap.globalTimeline.clear();
  document.body.replaceChildren();
});

test("one seekable clock owns roll/flip, alignment, hold, triangular gathering and exit with contact clacks", () => {
  const view = fixture();
  view.timeline.time(0.7);
  expect(view.clock.time).toBeCloseTo(0.7);
  expect(view.clack).toHaveBeenCalledWith(0.8);
  view.timeline.time(3.8);
  expect(view.clock.time).toBeCloseTo(3.8);
  expect(view.root.querySelector<HTMLElement>("[data-kind-counter-title]")!.style.opacity).toBe(
    "1",
  );
  view.timeline.time(6.1);
  expect(view.clock.time).toBeCloseTo(6.1);
  expect(view.clack).toHaveBeenCalledTimes(4);
  expect(view.complete).not.toHaveBeenCalled();
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(kindCountersTiming.end);
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("reduced motion presents a static row with no physics clock or clacks", () => {
  const view = fixture(true);
  view.timeline.time(2);
  expect(
    [...view.root.querySelectorAll<HTMLElement>("[data-kind-counter]")].every(
      (token) => token.style.opacity === "1",
    ),
  ).toBe(true);
  expect(view.clock.time).toBe(0);
  expect(view.clack).not.toHaveBeenCalled();
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(2.5);
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("speed and cancellation dispose the scene clock and future contacts", () => {
  const view = fixture(false, 0.5);
  expect(view.timeline.timeScale()).toBe(0.5);
  view.timeline.time(0.2);
  view.context.revert();
  expect(view.timeline.parent).toBeNull();
  expect(view.complete).not.toHaveBeenCalled();
  expect(view.clack).not.toHaveBeenCalled();
  expect(view.clock.time).toBe(0);
});
