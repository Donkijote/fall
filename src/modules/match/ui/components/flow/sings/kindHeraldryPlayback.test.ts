import gsap from "gsap";

import { kindHeraldryPlayback, kindHeraldryTiming } from "./kindHeraldryPlayback";

function fixture(reduced = false, speed = 1) {
  const root = document.createElement("div");
  root.innerHTML =
    '<div data-kind-crest><img data-kind-shield style="opacity:0" /><img data-kind-shield style="opacity:0" /><img data-kind-shield style="opacity:0" /><div data-kind-standard style="opacity:0"><div data-kind-unfurl><img data-kind-cloth /></div></div><div data-kind-standard style="opacity:0"><div data-kind-unfurl><img data-kind-cloth /></div></div><img data-kind-laurel style="opacity:0" /><img data-kind-laurel style="opacity:0" /><span data-kind-glint style="opacity:0"></span><span data-kind-mote style="opacity:0"></span><span data-kind-border-glint style="opacity:0"></span><span data-kind-laurel-glint style="opacity:0"></span></div><span data-kind-heraldry-title style="opacity:0">Three of a Kind</span>';
  document.body.append(root);
  const complete = vi.fn();
  let timeline!: gsap.core.Timeline;
  const context = gsap.context(() => {
    timeline = kindHeraldryPlayback(root, reduced, speed, complete);
  });
  const el = (name: string) => root.querySelector<HTMLElement>(`[data-kind-${name}]`)!;
  const value = (name: string, property: string) => Number(gsap.getProperty(el(name), property));
  return { root, timeline, context, complete, el, value };
}
afterEach(() => {
  gsap.globalTimeline.clear();
  document.body.replaceChildren();
});

test("gathers the matching shields, unfurls standards and laurels, then fades the complete composition in place", () => {
  const view = fixture();
  view.timeline.time(0.4);
  expect(view.value("standard", "opacity")).toBe(0);
  view.timeline.time(2.5);
  expect(view.value("shield", "opacity")).toBe(1);
  expect(view.value("laurel", "opacity")).toBe(1);
  expect(view.value("heraldry-title", "opacity")).toBe(1);
  expect(
    view
      .el("unfurl")
      .style.clipPath.match(/[\d.]+/g)
      ?.every((value) => Number(value) === 0),
  ).toBe(true);
  view.timeline.time(6.3);
  expect(Number(gsap.getProperty(view.root, "opacity"))).toBeLessThan(1);
  expect(view.value("crest", "yPercent")).toBe(0);
  expect(view.value("crest", "opacity")).toBe(1);
  expect(view.value("standard", "opacity")).toBe(1);
  expect(view.value("laurel", "opacity")).toBe(1);
  expect(view.value("heraldry-title", "opacity")).toBe(1);
  expect(
    view
      .el("unfurl")
      .style.clipPath.match(/[\d.]+/g)
      ?.every((value) => Number(value) === 0),
  ).toBe(true);
  expect(view.complete).not.toHaveBeenCalled();
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(kindHeraldryTiming.end);
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("cloth keeps stirring through the group fade and gold highlights sweep the borders and laurels", () => {
  const view = fixture();
  view.timeline.time(2.3);
  expect(view.value("glint", "opacity")).toBeGreaterThan(0);
  view.timeline.time(5.2);
  const pose = view.value("cloth", "skewY");
  view.timeline.time(5.6);
  expect(view.value("cloth", "skewY")).not.toBe(pose);
  view.timeline.time(6);
  const latePose = view.value("cloth", "skewY");
  expect(view.value("border-glint", "opacity")).toBeGreaterThan(0);
  expect(view.value("laurel-glint", "opacity")).toBeGreaterThan(0);
  view.timeline.time(6.6);
  expect(view.value("cloth", "skewY")).not.toBe(latePose);
  expect(Number(gsap.getProperty(view.root, "opacity"))).toBeGreaterThan(0);
  view.context.revert();
});

test("reduced motion holds a complete static heraldic composition with no glint or cloth motion", () => {
  const view = fixture(true);
  view.timeline.time(0.01);
  expect(view.value("shield", "opacity")).toBe(1);
  expect(view.value("standard", "opacity")).toBe(1);
  expect(view.value("laurel", "opacity")).toBe(1);
  expect(view.value("glint", "opacity")).toBe(0);
  view.timeline.time(2);
  expect(view.el("cloth").style.transform).toBe("");
  view.timeline.progress(1);
  expect(view.timeline.duration()).toBe(2.5);
  expect(view.complete).toHaveBeenCalledOnce();
  view.context.revert();
});

test("speed and cancellation cover banners, shields, laurels and highlights in one context", () => {
  const view = fixture(false, 1.5);
  expect(view.timeline.timeScale()).toBe(1.5);
  view.timeline.time(3);
  view.context.revert();
  expect(view.timeline.parent).toBeNull();
  expect(view.complete).not.toHaveBeenCalled();
  expect(view.el("cloth").style.transform).toBe("");
  expect(view.el("unfurl").style.clipPath).toBe("");
});
