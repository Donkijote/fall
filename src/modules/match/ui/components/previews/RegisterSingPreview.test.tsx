import gsap from "gsap";
import { StrictMode } from "react";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

import { RegisterSingPreview } from "./RegisterSingPreview";

function loadArtwork() {
  document
    .querySelectorAll("[data-register-stage] .hidden img")
    .forEach((img) => fireEvent.load(img));
}
afterEach(() => {
  cleanup();
  gsap.globalTimeline.clear();
});

test("preloads the five layers and mounts one title-only board beside the active seat", () => {
  render(
    <StrictMode>
      <RegisterSingPreview />
    </StrictMode>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  expect(document.querySelector("[data-register-stage]")).toHaveAttribute(
    "data-register-phase",
    "loading",
  );
  expect(document.querySelectorAll("[data-register-stage] .hidden img")).toHaveLength(5);
  loadArtwork();
  expect(document.querySelector("[data-register-reveal]")).toHaveTextContent(/^Register$/);
  expect(document.querySelectorAll("[data-register-plaque]")).toHaveLength(3);
  expect(document.querySelector("[data-score-award]")).toBeNull();
  const timelines = gsap.globalTimeline
    .getChildren()
    .filter((child) => child.data === "register-board");
  expect(timelines).toHaveLength(1);
  act(() => {
    (timelines[0] as gsap.core.Timeline).progress(1);
  });
  expect(document.querySelector("[data-register-reveal]")).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Register declaration complete.");
});

test("replay, reset and unmount dispose board, plaque and seal motion", () => {
  const view = render(<RegisterSingPreview />);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const first = gsap.globalTimeline.getChildren().find((child) => child.data === "register-board")!;
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  expect(first.parent).toBeNull();
  const second = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "register-board")!;
  fireEvent.click(screen.getByRole("button", { name: "Reset scene" }));
  expect(second.parent).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Ready to declare Register.");
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const third = gsap.globalTimeline.getChildren().find((child) => child.data === "register-board")!;
  view.unmount();
  expect(third.parent).toBeNull();
});

test("artwork errors remain recoverable and reduced motion shows a static board", () => {
  render(<RegisterSingPreview />);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  fireEvent.error(document.querySelector("[data-register-stage] .hidden img")!);
  expect(screen.getByRole("status")).toHaveTextContent("Register artwork could not load");
  fireEvent.click(screen.getByRole("checkbox", { name: "Reduce motion" }));
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const timeline = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "register-board") as gsap.core.Timeline;
  act(() => {
    timeline.time(0.01);
  });
  expect(timeline.duration()).toBe(2.5);
  expect(document.querySelector<HTMLElement>("[data-register-seal]")!.style.opacity).toBe("1");
});
