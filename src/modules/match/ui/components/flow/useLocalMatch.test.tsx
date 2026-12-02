import { createMatchState } from "@/domain/services/matchSetup";

import { act, cleanup, renderHook } from "@testing-library/react";

import type { MatchFrame } from "../../../application/localMatch";
import { useLocalMatch } from "./useLocalMatch";

const state = createMatchState("local", "1vs1");
const motion: MatchFrame = {
  state,
  motion: {
    kind: "sing-declaration",
    event: { id: "deal:1:declare:local", dealId: "deal:1", family: "pair", player: "local" },
    matchValue: false,
  },
};
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

test("holds the score handoff while paused, then advances the queued deal; duplicate/stale completions cannot skip a frame", () => {
  vi.useFakeTimers();
  const view = renderHook(
    ({ paused }) => useLocalMatch("1vs1", false, false, true, paused, [{ state }]),
    { initialProps: { paused: false } },
  );
  act(() =>
    view.result.current.act(() => [
      motion,
      { state },
      { state, motion: { kind: "deal", cards: [], dealer: "local" } },
      { state },
    ]),
  );
  const stale = view.result.current.completeMotion;
  act(() => {
    stale();
    stale();
  });
  expect(view.result.current.frame.motion).toBeUndefined();
  view.rerender({ paused: true });
  act(() => vi.advanceTimersByTime(2000));
  expect(view.result.current.frame.motion).toBeUndefined();
  view.rerender({ paused: false });
  act(() => vi.advanceTimersByTime(220));
  expect(view.result.current.frame.motion?.kind).toBe("deal");
  act(() => stale());
  expect(view.result.current.frame.motion?.kind).toBe("deal");
});

test("blocks actions during playback, returning and pause and cancels pending automatic work on unmount", () => {
  vi.useFakeTimers();
  const view = renderHook(
    ({ paused, returning }) =>
      useLocalMatch("1vs1", false, returning, true, paused, [motion, { state }]),
    { initialProps: { paused: false, returning: false } },
  );
  const transition = vi.fn(() => [{ state }]);
  act(() => view.result.current.act(transition));
  expect(transition).not.toHaveBeenCalled();
  act(() => view.result.current.completeMotion());
  view.rerender({ paused: false, returning: true });
  act(() => view.result.current.act(transition));
  expect(transition).not.toHaveBeenCalled();
  view.rerender({ paused: true, returning: false });
  act(() => view.result.current.act(transition));
  expect(transition).not.toHaveBeenCalled();
  view.unmount();
  expect(vi.getTimerCount()).toBe(0);
});

test("a single reconnect event can settle without leaving input locked behind its motion", () => {
  const snapshot = { ...motion, snapshot: true };
  const view = renderHook(() => useLocalMatch("1vs1", false, false, true, false, [snapshot]));
  act(() => view.result.current.completeMotion());
  expect(view.result.current.frame).toEqual({ state, snapshot: true });
});
