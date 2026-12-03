import { StrictMode } from "react";

import { toCardKey } from "@/domain/helpers/card";
import { singFamily } from "@/domain/rules/singFamilies";
import { createMatchState } from "@/domain/services/matchSetup";
import { bestHand } from "@/domain/services/resolveHands";
import { needsSingDeclaration } from "@/domain/services/singDeclarations";

import { act, cleanup, renderHook } from "@testing-library/react";

import {
  declareMatchSing,
  openDeal,
  playMatchCard,
  startMatch,
  type MatchFrame,
} from "../../../application/localMatch";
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
  vi.restoreAllMocks();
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
  act(() => vi.advanceTimersByTime(799));
  expect(view.result.current.frame.motion).toBeUndefined();
  act(() => vi.advanceTimersByTime(1));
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

test("hiding drains an interrupted sequence once; a stale renderer cannot complete later playback", () => {
  vi.useFakeTimers();
  const view = renderHook(
    ({ background, paused }) =>
      useLocalMatch("1vs1", false, false, false, paused, [motion, { state }], background),
    { initialProps: { background: false, paused: true } },
  );
  const stale = view.result.current.completeMotion;
  view.rerender({ background: true, paused: false });
  expect(view.result.current.frame).toEqual({ state, snapshot: true });
  act(() => stale());
  expect(view.result.current.frame).toEqual({ state, snapshot: true });
  view.rerender({ background: false, paused: false });
  const nextMotion = { ...motion };
  act(() => view.result.current.act(() => [nextMotion, { state }]));
  act(() => stale());
  expect(view.result.current.frame).toBe(nextMotion);
  act(() => view.result.current.completeMotion());
  expect(view.result.current.frame.motion).toBeUndefined();
});

test.each(["1vs1", "1vs2", "2vs2"] as const)(
  "%s hidden matches obey explicit pause and never play the local player's turn",
  (mode) => {
    vi.useFakeTimers();
    const state = { ...startMatch(mode)[0].state, dealer: "local" };
    const view = renderHook(
      ({ paused, returning }) =>
        useLocalMatch(mode, false, returning, false, paused, [{ state }], true),
      { initialProps: { paused: true, returning: false } },
    );
    const transition = vi.fn(() => openDeal(state, "tableThenPlayers", "dec"));
    act(() => view.result.current.act(transition));
    expect(transition).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(60000));
    expect(view.result.current.frame.state).toBe(state);
    view.rerender({ paused: false, returning: true });
    act(() => vi.advanceTimersByTime(60000));
    expect(view.result.current.frame.state).toBe(state);
    view.rerender({ paused: false, returning: false });
    act(() => vi.advanceTimersByTime(60000));
    expect(view.result.current.frame.state).toBe(state);
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
  },
);

test.each(
  (["1vs1", "1vs2", "2vs2"] as const).flatMap((mode) =>
    [false, true].map((reducedMotion) => ({ mode, reducedMotion })),
  ),
)(
  "$mode completes repeated hide/resume cycles through captures, Sings, counting and new deals (reduced=$reducedMotion)",
  ({ mode, reducedMotion }) => {
    vi.useFakeTimers();
    let seed = 120;
    vi.spyOn(Math, "random").mockImplementation(() => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    });
    const view = renderHook(
      ({ background }) => useLocalMatch(mode, true, false, reducedMotion, false, [], background),
      { initialProps: { background: false }, wrapper: StrictMode },
    );
    const motions = new Set<string>();
    let deals = 0;
    for (
      let step = 0;
      step < 1500 && view.result.current.frame.state.phase !== "gameOver";
      step++
    ) {
      // A real user acts only in the foreground. Hide before presentation completes.
      view.rerender({ background: false });
      const current = view.result.current.frame.state;
      const player = current.players.find(({ id }) => id === current.currentPlayer)!;
      act(() =>
        view.result.current.act((state) => {
          const next =
            state.phase === "dealerChoice" && state.dealer === "local"
              ? openDeal(state, "tableThenPlayers", "dec")
              : state.phase === "play" && state.currentPlayer === "local"
                ? needsSingDeclaration(state, "local")
                  ? declareMatchSing(
                      state,
                      "local",
                      singFamily(bestHand(player.hand, state.config.allowOptional)?.name ?? "") ??
                        null,
                    )
                  : playMatchCard(
                      state,
                      "local",
                      player.hand.find((card) =>
                        state.table.some(({ rank }) => rank === card.rank),
                      ) ?? player.hand[0],
                    )
                : [];
          for (const { motion } of next) if (motion) motions.add(motion.kind);
          return next;
        }),
      );
      const stale = view.result.current.completeMotion;
      view.rerender({ background: true });
      act(() => stale());
      // No requestAnimationFrame or animation completion is delivered while hidden.
      act(() => vi.advanceTimersByTime(reducedMotion ? 800 : 550));
      const { frame } = view.result.current;
      expect(frame.snapshot).toBe(true);
      expect(frame.motion).toBeUndefined();
      const state = frame.state;
      if (state.phase === "dealerChoice") deals++;
      else {
        const cards = [
          ...state.deck,
          ...state.table,
          ...state.players.flatMap((p) => [...p.hand, ...p.collected]),
        ];
        expect(cards).toHaveLength(40);
        expect(new Set(cards.map(toCardKey)).size).toBe(40);
      }
      const totals: Record<string, number> = {};
      for (const award of state.scoreAwards ?? [])
        totals[award.side] = (totals[award.side] ?? 0) + award.amount;
      expect(totals).toEqual(state.scores.values);
      expect(new Set(state.scoreAwards?.map(({ id }) => id)).size).toBe(
        state.scoreAwards?.length ?? 0,
      );
    }
    expect(view.result.current.frame.state.phase).toBe("gameOver");
    expect(motions).toEqual(new Set(["deal", "collect", "play", "sing-declaration"]));
    expect(deals).toBeGreaterThan(0);
    view.rerender({ background: false });
    expect(view.result.current.frame.motion).toBeUndefined();
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
  },
);
