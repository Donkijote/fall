import { StrictMode, useRef } from "react";

import { createMatchState } from "@/domain/services/matchSetup";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

import type { MatchFrame } from "../../../../application/localMatch";
import { MatchSingLayer } from "./MatchSingLayer";

vi.mock("./singScenes", () => {
  const Scene = ({ complete }: { complete: () => void }) => (
    <button onClick={complete}>Finish scene</button>
  );
  const study = { name: "Pair", Scene, artwork: ["pair.webp"], aspectRatio: 0.8, maxWidth: 304 };
  return { singScenes: { pair: study } };
});
const state = createMatchState("local", "1vs1");
const declaration: MatchFrame = {
  state,
  motion: {
    kind: "sing-declaration",
    event: { id: "deal:1:declare:bot-1", dealId: "deal:1", player: "bot-1", family: "pair" },
    matchValue: false,
  },
};
function Harness({
  frame,
  complete,
  returning = false,
}: {
  frame: MatchFrame;
  complete: () => void;
  returning?: boolean;
}) {
  const board = useRef<HTMLDivElement>(null);
  return (
    <div ref={board}>
      <div data-match-seat="bot-1">
        <div data-sing-seat-anchor />
      </div>
      <MatchSingLayer
        board={board}
        frame={frame}
        complete={complete}
        sideName={() => "Your team"}
        reducedMotion
        returning={returning}
      />
    </div>
  );
}
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

test("declaration exposes only its family, completes once and ignores duplicate deliveries after an intervening frame", () => {
  const complete = vi.fn();
  const view = render(
    <StrictMode>
      <Harness frame={declaration} complete={complete} />
    </StrictMode>,
  );
  expect(screen.getByRole("status")).toHaveTextContent("Pair declared.");
  expect(document.querySelector("[data-sing-resolution]")).toBeNull();
  expect(screen.queryByText(/points|Pair of|Your team/i)).toBeNull();
  fireEvent.load(document.querySelector("img")!);
  fireEvent.click(screen.getByText("Finish scene"));
  expect(complete).toHaveBeenCalledOnce();
  view.rerender(
    <StrictMode>
      <Harness frame={{ state }} complete={complete} />
    </StrictMode>,
  );
  view.rerender(
    <StrictMode>
      <Harness frame={{ ...declaration }} complete={complete} />
    </StrictMode>,
  );
  expect(screen.queryByText("Finish scene")).toBeNull();
  expect(complete).toHaveBeenCalledTimes(2);
});

test("snapshots skip old presentation and navigation cancels pending loading timers", () => {
  vi.useFakeTimers();
  const complete = vi.fn();
  const view = render(<Harness frame={{ ...declaration, snapshot: true }} complete={complete} />);
  expect(complete).toHaveBeenCalledOnce();
  expect(document.querySelector("[data-live-sing]")).toBeNull();
  view.rerender(
    <Harness
      frame={
        {
          ...declaration,
          motion: {
            ...declaration.motion!,
            event: {
              id: "deal:2:declare:bot-1",
              dealId: "deal:2",
              player: "bot-1",
              family: "pair",
            },
          },
        } as MatchFrame
      }
      complete={complete}
    />,
  );
  view.rerender(<Harness frame={declaration} returning complete={complete} />);
  act(() => vi.advanceTimersByTime(20000));
  expect(complete).toHaveBeenCalledOnce();
});

test("failed artwork gives a finite name-only fallback instead of locking play", () => {
  vi.useFakeTimers();
  const complete = vi.fn();
  render(<Harness frame={declaration} complete={complete} />);
  fireEvent.error(document.querySelector("img")!);
  expect(screen.getByText("Pair")).toBeVisible();
  act(() => vi.advanceTimersByTime(2500));
  expect(complete).toHaveBeenCalledOnce();
});

test("a legacy resolved opponent event goes straight to points without replaying artwork", () => {
  const complete = vi.fn();
  const frame: MatchFrame = {
    state,
    motion: {
      kind: "sing-result",
      event: {
        id: "deal:1:resolve",
        dealId: "deal:1",
        player: "bot-1",
        side: "2",
        family: "pair",
        name: "Pair of 12",
        cards: ["coins-12", "cups-12", "swords-5"],
        points: 4,
        mandatory: true,
        matchWinning: false,
      },
    },
  };
  render(<Harness frame={frame} complete={complete} />);
  expect(screen.queryByLabelText("Winning Sing cards")).toBeNull();
  expect(screen.queryByText("Pair of 12")).toBeNull();
  expect(screen.queryByText("Your team · winning Sing")).toBeNull();
  expect(screen.queryByText("+4")).toBeNull();
  expect(document.querySelector("[data-sing-resolution]")).toBeNull();
  expect(document.querySelector("[data-live-sing]")).toBeNull();
  expect(document.querySelector("img")).toBeNull();
  expect(complete).toHaveBeenCalledOnce();
});

test.each(["artwork", "renderer"] as const)(
  "a stalled %s has a bounded fallback/completion and cannot lock the frame",
  (stalled) => {
    vi.useFakeTimers();
    const complete = vi.fn();
    render(<Harness frame={declaration} complete={complete} />);
    if (stalled === "renderer") {
      fireEvent.load(document.querySelector("img")!);
      expect(screen.getByText("Finish scene")).toBeVisible();
      act(() => vi.advanceTimersByTime(16000));
    } else {
      act(() => vi.advanceTimersByTime(3500));
      expect(screen.getByText("Pair")).toBeVisible();
      act(() => vi.advanceTimersByTime(2500));
    }
    expect(complete).toHaveBeenCalledOnce();
    act(() => vi.advanceTimersByTime(20000));
    expect(complete).toHaveBeenCalledOnce();
  },
);

test.each(["sing-declaration", "sing-result"] as const)(
  "skips the viewer's own %s without artwork, loading, audio or a delay",
  (kind) => {
    vi.useFakeTimers();
    const complete = vi.fn();
    const event = {
      id: `deal:1:self:${kind}`,
      dealId: "deal:1",
      player: "local",
      side: "1",
      family: "pair" as const,
      name: "Pair of 12",
      cards: [] as [],
      points: 4,
      mandatory: true,
      matchWinning: false,
    };
    const motion =
      kind === "sing-declaration" ? { kind, event, matchValue: false } : { kind, event };
    render(
      <StrictMode>
        <Harness frame={{ state, motion }} complete={complete} />
      </StrictMode>,
    );
    expect(complete).toHaveBeenCalledOnce();
    expect(document.querySelector("[data-live-sing]")).toBeNull();
    expect(document.querySelector("img")).toBeNull();
    expect(screen.queryByText("Finish scene")).toBeNull();
    act(() => vi.advanceTimersByTime(20000));
    expect(complete).toHaveBeenCalledOnce();
  },
);
