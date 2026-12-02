import gsap from "gsap";
import { StrictMode, useLayoutEffect, useMemo, type ReactNode } from "react";

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

import { ThreeOfAKindSingPreview } from "./ThreeOfAKindSingPreview";

// Exercise this preview's value/lifecycle wiring independently of Base UI's
// pointer geometry. Browser verification uses the real shared SelectField.
vi.mock("@/components", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/components")>();
  return {
    ...actual,
    SelectField: ({
      value,
      options,
      triggerProps,
      onValueChange,
    }: {
      value: string;
      options: { value: string; label: ReactNode }[];
      triggerProps?: { "aria-label"?: string };
      onValueChange: (value: string) => void;
    }) => (
      <select
        aria-label={triggerProps?.["aria-label"]}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    ),
  };
});
const canvasState = vi.hoisted(() => ({ fail: false }));
vi.mock("../../../../adapters/three/sings/CounterPhysicsCanvas", () => ({
  default: ({
    ready,
  }: {
    ready: (trace: { step: number; samples: never[]; impacts: never[] }) => void;
  }) => {
    if (canvasState.fail) throw new Error("WebGL unavailable");
    const trace = useMemo(() => ({ step: 1 / 120, samples: [], impacts: [] }), []);
    useLayoutEffect(() => {
      ready(trace);
    }, [ready, trace]);
    return <div data-counter-3d-test />;
  },
}));
function select(value: string) {
  fireEvent.change(screen.getByRole("combobox", { name: "Combination value" }), {
    target: { value: value === "Five points" ? "points" : "match" },
  });
}
async function load() {
  await act(async () => {
    document
      .querySelectorAll("[data-sing-stage] .hidden img")
      .forEach((img) => fireEvent.load(img));
  });
  await waitFor(() => expect(active()).toHaveLength(1));
}
function active() {
  return gsap.globalTimeline
    .getChildren()
    .filter(
      (t) => t.data === "kind-counters" || t.data === "kind-heraldry",
    ) as gsap.core.Timeline[];
}
afterEach(() => {
  cleanup();
  canvasState.fail = false;
  gsap.globalTimeline.clear();
});

test.each([
  ["Five points", "kind-counters", 2],
  ["Match-winning value", "kind-heraldry", 4],
] as const)(
  "preloads and completes %s in Strict Mode without exposing points or a match result",
  async (value, scene, assets) => {
    render(
      <StrictMode>
        <ThreeOfAKindSingPreview />
      </StrictMode>,
    );
    select(value);
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(document.querySelectorAll("[data-sing-stage] .hidden img")).toHaveLength(assets);
    await load();
    expect(document.querySelector(`[data-${scene}]`)).toHaveTextContent(/Three of a\s*Kind/);
    expect(document.querySelector("[data-score-award]")).toBeNull();
    expect(active()).toHaveLength(1);
    act(() => {
      active()[0].progress(1);
    });
    expect(document.querySelector(`[data-${scene}]`)).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Three of a Kind declaration complete.");
  },
);

test("changing value, replaying, resetting and unmounting cancel the previous presentation", async () => {
  const view = render(<ThreeOfAKindSingPreview />);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  await load();
  const first = active()[0];
  select("Match-winning value");
  expect(first.parent).toBeNull();
  expect(document.querySelector("[data-kind-counters]")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  await load();
  const second = active()[0];
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  await load();
  expect(second.parent).toBeNull();
  const third = active()[0];
  fireEvent.click(screen.getByRole("button", { name: "Reset scene" }));
  expect(third.parent).toBeNull();
  expect(active()).toHaveLength(0);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  await load();
  const last = active()[0];
  view.unmount();
  expect(last.parent).toBeNull();
});

test.each(["Five points", "Match-winning value"])(
  "%s recovers after an artwork error and supports a static reduced-motion hold",
  async (value) => {
    render(<ThreeOfAKindSingPreview />);
    select(value);
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    fireEvent.error(document.querySelector("[data-sing-stage] .hidden img")!);
    expect(screen.getByRole("status")).toHaveTextContent("artwork could not load");
    fireEvent.click(screen.getByRole("checkbox", { name: "Reduce motion" }));
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    await load();
    const timeline = active()[0];
    act(() => {
      timeline.time(0.01);
    });
    expect(timeline.duration()).toBe(2.5);
    act(() => {
      timeline.progress(1);
    });
    expect(screen.getByRole("status")).toHaveTextContent("declaration complete");
  },
);

test("a failed 3D renderer falls back to a finite static declaration", async () => {
  canvasState.fail = true;
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  render(<ThreeOfAKindSingPreview />);
  fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
  await load();
  expect(document.querySelector("[data-kind-counter-canvas]")).toBeNull();
  expect(active()[0].duration()).toBe(2.5);
  act(() => {
    active()[0].progress(1);
  });
  expect(screen.getByRole("status")).toHaveTextContent("declaration complete");
  log.mockRestore();
});
