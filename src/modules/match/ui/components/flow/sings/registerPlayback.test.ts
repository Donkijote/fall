import gsap from "gsap";

import { registerPlayback, registerTiming } from "./registerPlayback";

function fixture(reduced = false, speed = 1) {
  const root = document.createElement("div");
  root.innerHTML = `<div data-register-board style="opacity:0">${Array.from({ length: 3 }, () => '<div data-register-plaque style="opacity:0"><img data-register-seal style="opacity:0" /></div>').join("")}</div><span data-register-title style="opacity:0">Register</span>`;
  document.body.append(root);
  const complete = vi.fn();
  let timeline!: gsap.core.Timeline;
  const context = gsap.context(() => {
    timeline = registerPlayback(root, reduced, speed, complete);
  });
  const plaques = [...root.querySelectorAll<HTMLElement>("[data-register-plaque]")];
  const seals = [...root.querySelectorAll<HTMLElement>("[data-register-seal]")];
  const value = (target: HTMLElement, property: string) =>
    Number(gsap.getProperty(target, property));
  return { root, complete, timeline, context, plaques, seals, value };
}
afterEach(() => {
  gsap.globalTimeline.clear();
  document.body.replaceChildren();
});

test("registers each rank before its seal stamps, then withdraws sealed plaques before the board descends and fades", () => {
  const view = fixture();
  view.timeline.time(0.3);
  expect(view.plaques.every((plaque) => view.value(plaque, "yPercent") === 110)).toBe(true);
  view.timeline.time(0.9);
  expect(view.value(view.plaques[0], "yPercent")).toBeLessThan(
    view.value(view.plaques[2], "yPercent"),
  );
  view.timeline.time(1.6);
  expect(view.value(view.plaques[0], "yPercent")).toBe(0);
  expect(view.seals.every((seal) => view.value(seal, "opacity") === 0)).toBe(true);
  view.timeline.time(3);
  expect(view.plaques.every((plaque) => view.value(plaque, "yPercent") === 0)).toBe(true);
  expect(view.seals.every((seal) => view.value(seal, "opacity") === 1)).toBe(true);
  view.timeline.time(4.7);
  expect(view.value(view.plaques[0], "yPercent")).toBeGreaterThan(0);
  expect(view.seals.every((seal) => view.value(seal, "opacity") === 1)).toBe(true);
  view.timeline.time(5.25);
  expect(view.plaques.every((plaque) => view.value(plaque, "yPercent") === 110)).toBe(true);
  const board = view.root.querySelector<HTMLElement>("[data-register-board]")!;
  expect(view.value(board, "yPercent")).toBeGreaterThan(0);
  expect(view.value(board, "opacity")).toBeGreaterThan(0);
  expect(view.value(board, "opacity")).toBeLessThan(1);
  expect(view.complete).not.toHaveBeenCalled();
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(registerTiming.end);
  expect(view.value(view.root, "opacity")).toBe(0);
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("reduced motion displays a static fully registered board and clears after its hold", () => {
  const view = fixture(true);
  view.timeline.time(0.01);
  expect(view.plaques.every((plaque) => view.value(plaque, "opacity") === 1)).toBe(true);
  expect(view.seals.every((seal) => view.value(seal, "opacity") === 1)).toBe(true);
  view.timeline.time(2);
  expect(view.plaques.every((plaque) => view.value(plaque, "yPercent") === 0)).toBe(true);
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(2.5);
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("speed and cancellation apply to board, plaques, seals and title together", () => {
  const view = fixture(false, 0.5);
  expect(view.timeline.timeScale()).toBe(0.5);
  view.timeline.time(2);
  view.context.revert();
  expect(view.timeline.parent).toBeNull();
  expect(view.complete).not.toHaveBeenCalled();
  expect(view.plaques.every((plaque) => plaque.style.transform === "")).toBe(true);
  expect(view.seals.every((seal) => seal.style.transform === "")).toBe(true);
});
