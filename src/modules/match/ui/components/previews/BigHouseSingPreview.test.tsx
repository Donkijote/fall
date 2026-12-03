import gsap from "gsap";
import { StrictMode } from "react";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

import { BigHouseSingPreview } from "./BigHouseSingPreview";

function loadArtwork() {
  document
    .querySelectorAll("[data-big-house-stage] .hidden img")
    .forEach((img) => fireEvent.load(img));
}
afterEach(() => {
  cleanup();
  gsap.globalTimeline.clear();
});

test("preloads the seven layers and mounts one title-only manor beside the active seat", () => {
  render(
    <StrictMode>
      <BigHouseSingPreview />
    </StrictMode>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  expect(document.querySelector("[data-big-house-stage]")).toHaveAttribute(
    "data-big-house-phase",
    "loading",
  );
  expect(document.querySelectorAll("[data-big-house-stage] .hidden img")).toHaveLength(7);
  loadArtwork();
  expect(document.querySelector("[data-big-house-reveal]")).toHaveTextContent(/^Big House$/);
  expect(document.querySelectorAll("[data-big-house-king]")).toHaveLength(2);
  expect(document.querySelector("[data-score-award]")).toBeNull();
  const timelines = gsap.globalTimeline
    .getChildren()
    .filter((child) => child.data === "big-house-reveal");
  expect(timelines).toHaveLength(1);
  act(() => {
    (timelines[0] as gsap.core.Timeline).progress(1);
  });
  expect(document.querySelector("[data-big-house-reveal]")).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Big House declaration complete.");
});

test("replay, reset and unmount dispose door, cloak and light motion", () => {
  const view = render(<BigHouseSingPreview />);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const first = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "big-house-reveal")!;
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  expect(first.parent).toBeNull();
  const second = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "big-house-reveal")!;
  fireEvent.click(screen.getByRole("button", { name: "Reset scene" }));
  expect(second.parent).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Ready to declare Big House.");
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const third = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "big-house-reveal")!;
  view.unmount();
  expect(third.parent).toBeNull();
});

test("artwork errors remain recoverable and reduced motion shows a static open manor", () => {
  render(<BigHouseSingPreview />);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  fireEvent.error(document.querySelector("[data-big-house-stage] .hidden img")!);
  expect(screen.getByRole("status")).toHaveTextContent("Big House artwork could not load");
  fireEvent.click(screen.getByRole("checkbox", { name: "Reduce motion" }));
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const timeline = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "big-house-reveal") as gsap.core.Timeline;
  act(() => {
    timeline.time(0.01);
  });
  expect(timeline.duration()).toBe(2.5);
  expect(document.querySelector<HTMLElement>("[data-big-house-door]")!.style.opacity).toBe("0");
});
