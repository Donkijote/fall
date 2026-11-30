import gsap from "gsap";

import { patrolPlayback, patrolTiming } from "./patrolPlayback";

function fixture(reduced = false, speed = 1) {
  const root = document.createElement("div");
  root.style.setProperty("--patrol-pass", "-110");
  root.innerHTML =
    '<div data-patrol-path style="opacity:0"></div><div data-patrol-procession>' +
    Array.from(
      { length: 3 },
      () =>
        '<div data-patrol-guard><div data-patrol-leg-front></div><div data-patrol-leg-back></div><div data-patrol-body></div><div data-patrol-cloak></div><span data-patrol-dust style="opacity:0"></span></div>',
    ).join("") +
    '</div><span data-patrol-title style="opacity:0">Patrol</span>';
  document.body.append(root);
  const complete = vi.fn();
  let timeline!: gsap.core.Timeline;
  const context = gsap.context(() => {
    timeline = patrolPlayback(root, reduced, speed, complete);
  });
  const value = (selector: string, property: string) =>
    Number(gsap.getProperty(root.querySelector(selector)!, property));
  const pass = () => Number(root.style.getPropertyValue("--patrol-pass"));
  return { root, timeline, context, complete, value, pass };
}

afterEach(() => {
  gsap.globalTimeline.clear();
  document.body.replaceChildren();
});

test("passes at a constant pace through entry, title reveal and exit before clearing", () => {
  const view = fixture();
  view.timeline.time(0.05);
  expect(view.pass()).toBeLessThan(-90);
  expect(view.value("[data-patrol-title]", "opacity")).toBe(0);
  view.timeline.time(2);
  const heldPosition = view.pass();
  expect(view.value("[data-patrol-title]", "opacity")).toBe(1);
  view.timeline.time(3);
  expect(view.pass()).toBeGreaterThan(heldPosition);
  expect(view.complete).not.toHaveBeenCalled();
  const positions = [0.5, 1.5, 2.5, 3.5, 4.5, 5.5].map((time) => {
    view.timeline.time(time);
    return view.pass();
  });
  for (let index = 1; index < positions.length; index++) {
    expect(positions[index] - positions[index - 1]).toBeCloseTo(225 / patrolTiming.crossing, 3);
  }
  view.timeline.time(patrolTiming.crossing);
  expect(view.pass()).toBe(115);
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(patrolTiming.end);
  expect(view.root.style.opacity).toBe("0");
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("opposing legs, staggered guards, body lift and cloak sway have distinct poses", () => {
  const view = fixture();
  view.timeline.time(patrolTiming.step);
  expect(view.value("[data-patrol-leg-front]", "rotation")).toBeCloseTo(18);
  expect(view.value("[data-patrol-leg-back]", "rotation")).toBeCloseTo(-18);
  const guards = [...view.root.querySelectorAll<HTMLElement>("[data-patrol-guard]")];
  const angles = guards.map((guard) =>
    Number(gsap.getProperty(guard.querySelector("[data-patrol-leg-front]")!, "rotation")),
  );
  expect(new Set(angles).size).toBe(3);
  view.timeline.time(0.75);
  expect(view.value("[data-patrol-body]", "yPercent")).toBeLessThan(0);
  expect(view.value("[data-patrol-cloak]", "rotation")).toBeCloseTo(5);
  expect(view.value("[data-patrol-dust]", "opacity")).toBeGreaterThan(0);
  view.context.revert();
});

test("the title rises from below smoothly while the patrol continues passing", () => {
  const view = fixture();
  view.timeline.time(patrolTiming.title);
  expect(view.value("[data-patrol-title]", "yPercent")).toBe(80);
  expect(view.value("[data-patrol-title]", "opacity")).toBe(0);
  const before = view.pass();
  view.timeline.time(patrolTiming.title + 0.4);
  expect(view.value("[data-patrol-title]", "yPercent")).toBeGreaterThan(0);
  expect(view.value("[data-patrol-title]", "yPercent")).toBeLessThan(80);
  expect(view.pass()).toBeGreaterThan(before);
  view.timeline.time(patrolTiming.title + 0.8);
  expect(view.value("[data-patrol-title]", "yPercent")).toBe(0);
  expect(view.value("[data-patrol-title]", "opacity")).toBe(1);
  view.context.revert();
});

test("the title and path stay opaque while their shared fade trails the last guard", () => {
  const view = fixture();
  view.timeline.time(5.4);
  expect(view.pass()).toBeCloseTo(92.5);
  expect(view.value("[data-patrol-title]", "opacity")).toBe(1);
  expect(view.value("[data-patrol-title]", "yPercent")).toBe(0);
  expect(view.value("[data-patrol-path]", "opacity")).toBe(1);
  view.timeline.time(6.35);
  expect(view.pass()).toBeGreaterThan(125);
  expect(view.value("[data-patrol-title]", "opacity")).toBe(1);
  expect(view.value("[data-patrol-path]", "opacity")).toBe(1);
  expect(view.complete).not.toHaveBeenCalled();
  view.context.revert();
});

test("reduced motion retains a static three-guard vignette without dust or gait", () => {
  const view = fixture(true);
  view.timeline.time(0.05);
  expect(view.pass()).toBe(0);
  expect(view.value("[data-patrol-title]", "opacity")).toBe(1);
  expect(view.value("[data-patrol-dust]", "opacity")).toBe(0);
  const pose = view.value("[data-patrol-leg-front]", "rotation");
  view.timeline.time(1.5);
  expect(view.value("[data-patrol-leg-front]", "rotation")).toBe(pose);
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(2.5);
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("cancellation restores every moving part and prevents late handoff", () => {
  const view = fixture(false, 0.5);
  expect(view.timeline.timeScale()).toBe(0.5);
  view.timeline.time(2);
  view.context.revert();
  expect(view.timeline.parent).toBeNull();
  expect(view.complete).not.toHaveBeenCalled();
  expect(view.root.querySelector<HTMLElement>("[data-patrol-leg-front]")!.style.transform).toBe("");
  expect(view.root.querySelector<HTMLElement>("[data-patrol-cloak]")!.style.transform).toBe("");
});
