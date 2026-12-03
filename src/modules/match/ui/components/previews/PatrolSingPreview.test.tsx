import gsap from "gsap";
import { StrictMode } from "react";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

import { PatrolSingPreview } from "./PatrolSingPreview";

function loadArtwork() {
  document
    .querySelectorAll("[data-patrol-stage] .hidden img")
    .forEach((img) => fireEvent.load(img));
}
afterEach(() => {
  cleanup();
  gsap.globalTimeline.clear();
});

test("preloads six layers and mounts one three-guard march beside the active seat in Strict Mode", () => {
  render(
    <StrictMode>
      <PatrolSingPreview />
    </StrictMode>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  expect(document.querySelector("[data-patrol-stage]")).toHaveAttribute(
    "data-patrol-phase",
    "loading",
  );
  expect(document.querySelectorAll("[data-patrol-stage] .hidden img")).toHaveLength(6);
  loadArtwork();
  expect(document.querySelectorAll("[data-patrol-guard]")).toHaveLength(3);
  expect(document.querySelectorAll("[data-patrol-leg-front]")).toHaveLength(3);
  expect(document.querySelector("[data-patrol-march]")).toHaveTextContent(/^Patrol$/);
  expect(document.querySelector("[data-score-award]")).toBeNull();
  const timelines = gsap.globalTimeline
    .getChildren()
    .filter((child) => child.data === "patrol-march");
  expect(timelines).toHaveLength(1);
  act(() => {
    (timelines[0] as gsap.core.Timeline).progress(1);
  });
  expect(document.querySelector("[data-patrol-march]")).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Patrol declaration complete.");
});

test("replay and reset dispose the gait and cloak timelines without a late completion", () => {
  const view = render(<PatrolSingPreview />);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const first = gsap.globalTimeline.getChildren().find((child) => child.data === "patrol-march")!;
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  expect(first.parent).toBeNull();
  const next = gsap.globalTimeline.getChildren().find((child) => child.data === "patrol-march")!;
  fireEvent.click(screen.getByRole("button", { name: "Reset scene" }));
  expect(next.parent).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Ready to declare Patrol.");
  view.unmount();
});

test("failed artwork is recoverable and reduced motion uses a static preview", () => {
  render(<PatrolSingPreview />);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  fireEvent.error(document.querySelector("[data-patrol-stage] .hidden img")!);
  expect(screen.getByRole("status")).toHaveTextContent("Patrol artwork could not load");
  fireEvent.click(screen.getByRole("checkbox", { name: "Reduce motion" }));
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const timeline = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "patrol-march") as gsap.core.Timeline;
  act(() => {
    timeline.time(0.01);
  });
  expect(timeline.duration()).toBe(2.5);
  expect(document.querySelector<HTMLElement>("[data-patrol-title]")!.style.opacity).toBe("1");
});
