import gsap from "gsap";
import { StrictMode } from "react";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

import { WatchtowerSingPreview } from "./WatchtowerSingPreview";

function loadArtwork() {
  document
    .querySelectorAll("[data-watchtower-stage] .hidden img")
    .forEach((img) => fireEvent.load(img));
}
afterEach(() => {
  cleanup();
  gsap.globalTimeline.clear();
});

test("preloads the three layers and mounts one title-only lookout beside the active seat", () => {
  render(
    <StrictMode>
      <WatchtowerSingPreview />
    </StrictMode>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  expect(document.querySelector("[data-watchtower-stage]")).toHaveAttribute(
    "data-watchtower-phase",
    "loading",
  );
  expect(document.querySelectorAll("[data-watchtower-stage] .hidden img")).toHaveLength(3);
  loadArtwork();
  expect(document.querySelector("[data-watchtower-reveal]")).toHaveTextContent(/^Watchtower$/);
  expect(document.querySelectorAll("[data-watchtower-pennant]")).toHaveLength(1);
  expect(document.querySelector("[data-score-award]")).toBeNull();
  const timelines = gsap.globalTimeline
    .getChildren()
    .filter((child) => child.data === "watchtower-lookout");
  expect(timelines).toHaveLength(1);
  act(() => {
    (timelines[0] as gsap.core.Timeline).progress(1);
  });
  expect(document.querySelector("[data-watchtower-reveal]")).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Watchtower declaration complete.");
});

test("replay, reset and unmount dispose mist, beam and pennant motion", () => {
  const view = render(<WatchtowerSingPreview />);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const first = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "watchtower-lookout")!;
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  expect(first.parent).toBeNull();
  const second = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "watchtower-lookout")!;
  fireEvent.click(screen.getByRole("button", { name: "Reset scene" }));
  expect(second.parent).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Ready to declare Watchtower.");
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const third = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "watchtower-lookout")!;
  view.unmount();
  expect(third.parent).toBeNull();
});

test("artwork errors remain recoverable and reduced motion shows a static lookout", () => {
  render(<WatchtowerSingPreview />);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  fireEvent.error(document.querySelector("[data-watchtower-stage] .hidden img")!);
  expect(screen.getByRole("status")).toHaveTextContent("Watchtower artwork could not load");
  fireEvent.click(screen.getByRole("checkbox", { name: "Reduce motion" }));
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  loadArtwork();
  const timeline = gsap.globalTimeline
    .getChildren()
    .find((child) => child.data === "watchtower-lookout") as gsap.core.Timeline;
  act(() => {
    timeline.time(0.01);
  });
  expect(timeline.duration()).toBe(2.5);
  expect(document.querySelector<HTMLElement>("[data-watchtower-beam]")!.style.opacity).toBe("0");
});
