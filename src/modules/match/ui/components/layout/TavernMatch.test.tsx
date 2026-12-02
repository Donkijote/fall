import gsap from "gsap";
import { StrictMode, useLayoutEffect } from "react";

import { act, cleanup, render } from "@testing-library/react";

import type { MatchFrame } from "../../../application/localMatch";
import { openDeal } from "../../../application/localMatch";
import { tableBonusPreview } from "../../../application/tableBonusPreview";
import { TavernMatch } from "./TavernMatch";

const playback = vi.hoisted(() => ({
  initial: [] as MatchFrame[],
  frame: undefined as MatchFrame | undefined,
  complete: () => {},
  dispose: vi.fn(),
}));

vi.mock("../flow/useSimulatedLobby", () => ({ useSimulatedLobby: (count: number) => count - 1 }));
vi.mock("./TavernMatchAtmosphere", () => ({ TavernMatchAtmosphere: () => null }));
vi.mock("../flow/useLocalMatch", async (original) => {
  const { useLocalMatch } = await original<typeof import("../flow/useLocalMatch")>();
  return {
    useLocalMatch: (...args: Parameters<typeof useLocalMatch>) => {
      args[5] = playback.initial;
      const match = useLocalMatch(...args);
      playback.frame = match.frame;
      return match;
    },
  };
});
vi.mock("../flow/MatchMotionLayer", () => ({
  // Model a renderer that never receives another frame or completion callback.
  MatchMotionLayer: ({ complete }: { complete: () => void }) => {
    playback.complete = complete;
    useLayoutEffect(() => playback.dispose, []);
    return null;
  },
}));

afterEach(() => {
  cleanup();
  gsap.globalTimeline.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

test.each(["1vs1", "1vs2", "2vs2"] as const)(
  "%s cancels stalled presentation and bonus gates on hide and resumes with current scores and input",
  (mode) => {
    vi.useFakeTimers();
    let hidden = false;
    vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
    const { before } = tableBonusPreview(mode, "dec", "tableThenPlayers", "perfect", 0);
    playback.initial = openDeal(before, "tableThenPlayers", "dec");
    playback.dispose.mockClear();
    const view = render(
      <StrictMode>
        <TavernMatch
          mode={mode}
          title="Table"
          player={{ name: "Traveller" }}
          returning={false}
          reducedMotion={false}
          cancel={vi.fn()}
        />
      </StrictMode>,
    );
    expect(playback.frame?.motion?.kind).toBe("deal");
    const stale = playback.complete;
    const disposed = playback.dispose.mock.calls.length;
    act(() => {
      hidden = true;
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(playback.dispose.mock.calls.length).toBeGreaterThan(disposed);
    expect(playback.frame?.snapshot).toBe(true);
    expect(playback.frame?.motion).toBeUndefined();
    for (let tick = 0; tick < 30; tick++) act(() => vi.advanceTimersByTime(1000));
    const snapshot = playback.frame!;
    expect(snapshot.state.currentPlayer).toBe("local");
    expect(document.querySelector('[aria-label="Table seats"]')).toBeNull();
    act(() => {
      hidden = false;
      document.dispatchEvent(new Event("visibilitychange"));
      stale();
    });
    expect(playback.frame).toBe(snapshot);
    expect(document.querySelector("[data-score-award]")).toBeNull();
    expect(document.querySelector("[data-perfect-award]")).toBeNull();
    for (const [side, score] of Object.entries(snapshot.state.scores.values)) {
      expect(document.querySelector(`[data-score-side="${side}"]`)).toHaveTextContent(
        String(score),
      );
    }
    const declaration = view.getByRole("button", { name: "No Sing" });
    expect(declaration).toBeEnabled();
    view.unmount();
  },
);
