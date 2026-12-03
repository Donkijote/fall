import gsap from "gsap";
import { StrictMode } from "react";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

import { PairSingPreview } from "./PairSingPreview";

function loadArtwork() {
  document.querySelectorAll("[data-pair-stage] .hidden img").forEach((img) => fireEvent.load(img));
}

afterEach(() => {
  cleanup();
  gsap.globalTimeline.clear();
});

test("waits for artwork and presents only Pair next to the active seat without exposing rank or points", () => {
  render(
    <StrictMode>
      <PairSingPreview />
    </StrictMode>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  expect(document.querySelector("[data-pair-stage]")).toHaveAttribute("data-pair-phase", "loading");
  expect(document.querySelector("[data-pair-scroll]")).toBeNull();
  loadArtwork();
  expect(document.querySelector("[data-pair-stage]")).toHaveAttribute("data-pair-phase", "playing");
  expect(document.querySelector("[data-pair-scroll]")).toHaveTextContent(/^Pair$/);
  expect(document.querySelector("[data-score-award]")).toBeNull();
  expect(document.querySelector("[data-pair-stage]")).toHaveAttribute(
    "data-declaring-seat",
    "bottom",
  );
  expect(screen.getByText("Active seat")).toBeInTheDocument();
  const timelines = gsap.globalTimeline
    .getChildren()
    .filter((child) => child.data === "pair-scroll");
  expect(timelines).toHaveLength(1);
  act(() => {
    (timelines[0] as gsap.core.Timeline).progress(1);
  });
  expect(document.querySelector("[data-pair-scroll]")).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Pair declaration complete.");
});

test("reset, replay and unmount dispose animation ownership", () => {
  const view = render(<PairSingPreview />);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const timeline = gsap.globalTimeline.getChildren().find((child) => child.data === "pair-scroll")!;
  fireEvent.click(screen.getByRole("button", { name: "Reset scene" }));
  expect(timeline.parent).toBeNull();
  expect(document.querySelector("[data-pair-scroll]")).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Ready to declare Pair.");
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const next = gsap.globalTimeline.getChildren().find((child) => child.data === "pair-scroll")!;
  expect(next).not.toBe(timeline);
  view.unmount();
  expect(next.parent).toBeNull();
});

test("artwork failure stays recoverable and reduced motion shows the static composition", () => {
  render(<PairSingPreview />);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  fireEvent.error(document.querySelector("[data-pair-stage] .hidden img")!);
  expect(screen.getByRole("status")).toHaveTextContent("could not load");
  fireEvent.click(screen.getByRole("checkbox", { name: "Reduce motion" }));
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const timeline = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "pair-scroll") as gsap.core.Timeline;
  act(() => {
    timeline.time(0.01);
  });
  expect(document.querySelector<HTMLElement>("[data-pair-left]")!.style.opacity).toBe("1");
  expect(timeline.duration()).toBe(2.25);
});
