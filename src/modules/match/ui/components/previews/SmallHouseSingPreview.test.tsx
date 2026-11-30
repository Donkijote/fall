import gsap from "gsap";
import { StrictMode } from "react";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

import { SmallHouseSingPreview } from "./SmallHouseSingPreview";

function loadArtwork() {
  document
    .querySelectorAll("[data-small-house-stage] .hidden img")
    .forEach((img) => fireEvent.load(img));
}
afterEach(() => {
  cleanup();
  gsap.globalTimeline.clear();
});

test("preloads the six layers and mounts one title-only lodge beside the active seat", () => {
  render(
    <StrictMode>
      <SmallHouseSingPreview />
    </StrictMode>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  expect(document.querySelector("[data-small-house-stage]")).toHaveAttribute(
    "data-small-house-phase",
    "loading",
  );
  expect(document.querySelectorAll("[data-small-house-stage] .hidden img")).toHaveLength(6);
  loadArtwork();
  expect(document.querySelector("[data-small-house-reveal]")).toHaveTextContent(/^Small House$/);
  expect(document.querySelectorAll("[data-small-house-knight]")).toHaveLength(2);
  expect(document.querySelectorAll("[data-small-house-interior]")).toHaveLength(2);
  const motion = document.querySelector("[data-small-house-motion]");
  expect(motion).toContainElement(document.querySelector("[data-small-house-lodge]"));
  document
    .querySelectorAll("[data-small-house-smoke]")
    .forEach((wisp) => expect(motion).toContainElement(wisp as HTMLElement));
  expect(document.querySelector("[data-score-award]")).toBeNull();
  const timelines = gsap.globalTimeline
    .getChildren()
    .filter((child) => child.data === "small-house-reveal");
  expect(timelines).toHaveLength(1);
  act(() => {
    (timelines[0] as gsap.core.Timeline).progress(1);
  });
  expect(document.querySelector("[data-small-house-reveal]")).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Small House declaration complete.");
});

test("replay, reset and unmount dispose shutter, smoke and light motion", () => {
  const view = render(<SmallHouseSingPreview />);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const first = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "small-house-reveal")!;
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  expect(first.parent).toBeNull();
  const second = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "small-house-reveal")!;
  fireEvent.click(screen.getByRole("button", { name: "Reset scene" }));
  expect(second.parent).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Ready to declare Small House.");
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const third = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "small-house-reveal")!;
  view.unmount();
  expect(third.parent).toBeNull();
});

test("artwork errors remain recoverable and reduced motion shows a static open lodge", () => {
  render(<SmallHouseSingPreview />);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  fireEvent.error(document.querySelector("[data-small-house-stage] .hidden img")!);
  expect(screen.getByRole("status")).toHaveTextContent("Small House artwork could not load");
  fireEvent.click(screen.getByRole("checkbox", { name: "Reduce motion" }));
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const timeline = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "small-house-reveal") as gsap.core.Timeline;
  act(() => {
    timeline.time(0.01);
  });
  expect(timeline.duration()).toBe(2.5);
  expect(document.querySelector<HTMLElement>("[data-small-house-shutter]")!.style.opacity).toBe(
    "0",
  );
});
