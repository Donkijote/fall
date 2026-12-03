import gsap from "gsap";
import { StrictMode, useLayoutEffect } from "react";
import { MemoryRouter } from "react-router";

import { act, cleanup, fireEvent, render } from "@testing-library/react";

import { cleanTablePreview } from "../../../application/cleanTablePreview";
import type { MatchFrame } from "../../../application/localMatch";
import { openDeal } from "../../../application/localMatch";
import { tableBonusPreview } from "../../../application/tableBonusPreview";
import { TavernMatch } from "./TavernMatch";

const playback = vi.hoisted(() => ({
  realArtwork: false,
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
  playback.realArtwork = false;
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
        <MemoryRouter>
          <TavernMatch
            mode={mode}
            title="Table"
            player={{ name: "Traveller" }}
            returning={false}
            reducedMotion={false}
            cancel={vi.fn()}
          />
        </MemoryRouter>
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

test.each(
  (["1vs1", "1vs2", "2vs2"] as const).flatMap((mode) =>
    [false, true].flatMap((reducedMotion) =>
      ["legacy", "no-sing", "sing"].map((ledger) => ({ mode, reducedMotion, ledger })),
    ),
  ),
)(
  "$mode completes last-card celebration and every point before dealing (reduced=$reducedMotion, $ledger)",
  ({ mode, reducedMotion, ledger }) => {
    vi.useFakeTimers();
    const timelines: gsap.core.Timeline[] = [];
    const create = gsap.timeline.bind(gsap);
    vi.spyOn(gsap, "timeline").mockImplementation((options) => {
      const timeline = create(options);
      timelines.push(timeline);
      return timeline;
    });
    const { before } = cleanTablePreview({ mode, example: "capture", player: 0 });
    const card = before.players[0].hand[0];
    for (const player of before.players) {
      player.collected.push(...player.hand.filter((held) => held !== card));
      player.hand = player.id === "local" ? [card] : [];
    }
    if (ledger !== "legacy") {
      before.singDealNumber = 1;
      before.singDeal = {
        id: "deal:1",
        settled: false,
        declarations: before.players.map((player) => ({
          playerId: player.id,
          declared: ledger === "sing" && player.id === "local",
          cards: [],
          ...(ledger === "sing" && player.id === "local"
            ? { match: { playerId: "local", handName: "Pair of 10", points: 2, strength: 10 } }
            : {}),
        })),
      };
    }
    playback.initial = [{ state: before }];
    const view = render(
      <StrictMode>
        <MemoryRouter>
          <TavernMatch
            mode={mode}
            title="Table"
            player={{ name: "Traveller" }}
            returning={false}
            reducedMotion={reducedMotion}
            cancel={vi.fn()}
          />
        </MemoryRouter>
      </StrictMode>,
    );
    fireEvent.click(view.container.querySelector('[data-match-hand="local"] button')!);
    expect(playback.frame?.motion?.kind).toBe("collect");
    act(() => playback.complete());
    expect(playback.frame?.motion).toBeUndefined();
    expect(playback.frame?.state.players.every(({ hand }) => hand.length === 0)).toBe(true);
    {
      expect(document.querySelector("[data-clean-award]")).toHaveTextContent("+4");
      expect(document.querySelector("[data-score-award]")).toBeNull();
      timelines.at(-1)!.pause();
      act(() => vi.advanceTimersByTime(2000));
      expect(playback.frame?.motion).toBeUndefined();
      act(() => {
        timelines.at(-1)!.progress(1);
      });
      expect(document.querySelector("[data-score-award]")).toHaveTextContent("+4");
      timelines.at(-1)!.pause();
      act(() => vi.advanceTimersByTime(2000));
      expect(playback.frame?.state.players.every(({ hand }) => hand.length === 0)).toBe(true);
      act(() => {
        timelines.at(-1)!.progress(1);
      });
      if (ledger === "sing") {
        expect(document.querySelector("[data-score-award]")).toHaveTextContent("+2");
        timelines.at(-1)!.pause();
        act(() => vi.advanceTimersByTime(2000));
        expect(playback.frame?.motion).toBeUndefined();
        act(() => {
          timelines.at(-1)!.progress(1);
        });
      }
      // Normal motion keeps its final settle gate; reduced motion ends at disappearance.
      if (!reducedMotion) {
        act(() => vi.advanceTimersByTime(299));
        expect(playback.frame?.motion).toBeUndefined();
        act(() => vi.advanceTimersByTime(1));
      }
    }
    expect(document.querySelector("[data-clean-award]")).toBeNull();
    expect(document.querySelector("[data-score-award]")).toBeNull();
    expect(document.querySelector('[data-score-side="1"]')).toHaveTextContent(
      ledger === "sing" ? "6" : "4",
    );
    act(() => vi.advanceTimersByTime(reducedMotion ? 800 : 550));
    expect(playback.frame?.motion?.kind).toBe("deal");
    expect(playback.frame?.state.players.every(({ hand }) => hand.length === 3)).toBe(true);
    view.unmount();
  },
);

test("live Settings preserves match/artwork through preference changes, resume and Escape", async () => {
  const { screen, waitFor } = await import("@testing-library/react");
  const { default: userEvent } = await import("@testing-library/user-event");
  const { readGamePreferences, updateGamePreferences } =
    await import("@/infrastructure/preferences/gamePreferences");
  const { useReducedMotion } = await import("@/infrastructure/ui/hooks/useGamePreferences");
  localStorage.clear();
  updateGamePreferences({ cardDeck: "random", motion: "reduced" });
  const { before } = cleanTablePreview({ mode: "1vs1", example: "capture", player: 0 });
  playback.initial = [{ state: before, snapshot: true }];
  const cancel = vi.fn();
  function LiveMatch() {
    const reducedMotion = useReducedMotion();
    return (
      <TavernMatch
        mode="1vs1"
        title="Table"
        player={{ name: "Traveller" }}
        returning={false}
        reducedMotion={reducedMotion}
        cancel={cancel}
      />
    );
  }
  const user = userEvent.setup();
  const view = render(
    <MemoryRouter>
      <LiveMatch />
    </MemoryRouter>,
  );
  const state = playback.frame!.state;
  const face = view.container.querySelector('[data-match-hand="local"] img')!;
  const src = face.getAttribute("src");
  const settings = screen.getByRole("button", { name: "Settings" });
  await user.click(settings);
  expect(screen.getByRole("dialog", { name: "Settings" })).toBeVisible();
  expect(view.container.querySelector("[data-tavern-table-scene]")).toHaveAttribute("inert");
  const blockedHand = view.container.querySelector('[data-match-hand="local"] button')!;
  expect(blockedHand).toHaveAttribute("aria-disabled", "true");
  fireEvent.click(blockedHand);
  expect(playback.frame!.state).toBe(state);
  act(() => screen.getByRole("combobox", { name: "Card deck" }).focus());
  await user.keyboard("{ArrowDown}");
  await user.click(await screen.findByRole("option", { name: "Mountain Keep" }));
  await user.click(screen.getByRole("switch", { name: "Mute card effects" }));
  expect(readGamePreferences()).toMatchObject({ muted: true, cardDeck: "mountain-keep" });
  act(() => updateGamePreferences({ motion: "system", volume: 0.2 }));
  expect(readGamePreferences().motion).toBe("system");
  act(() => updateGamePreferences({ motion: "reduced" }));
  expect(playback.frame!.state).toBe(state);
  expect(face).toHaveAttribute("src", src);
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  await waitFor(() => expect(settings).toHaveFocus());
  expect(cancel).not.toHaveBeenCalled();
  expect(view.container.querySelector("[data-tavern-table-scene]")).not.toHaveAttribute("inert");
  expect(playback.frame!.state).toBe(state);
  let hidden = false;
  vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
  act(() => {
    hidden = true;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  act(() => {
    hidden = false;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(playback.frame!.state).toBe(state);
  expect(view.container.querySelector('[data-match-hand="local"] img')).toHaveAttribute("src", src);
  const hand = view.container.querySelector('[data-match-hand="local"] button')!;
  await waitFor(() => expect(hand).toHaveAttribute("aria-disabled", "false"));
  fireEvent.click(hand);
  expect(playback.frame!.motion?.kind).toBe("collect");
  view.unmount();
  const next = render(
    <MemoryRouter>
      <LiveMatch />
    </MemoryRouter>,
  );
  expect(next.container.querySelector('[data-match-hand="local"] img')).toHaveAttribute(
    "src",
    expect.stringContaining("mountain-keep"),
  );
});

vi.mock("@/modules/assetLoading", async (original) => {
  const actual = await original<typeof import("@/modules/assetLoading")>();
  return {
    ...actual,
    ArtworkGate: (props: React.ComponentProps<typeof actual.ArtworkGate>) =>
      playback.realArtwork ? <actual.ArtworkGate {...props} /> : props.children,
  };
});

test.each(["mountain-keep", "maritime-guild", "moonlit-grove", "random"] as const)(
  "%s waits for decoded artwork before mounting the live match without WebGL",
  async (cardDeck) => {
    const { artworkLoader } = await import("@/modules/assetLoading");
    const { updateGamePreferences } = await import("@/infrastructure/preferences/gamePreferences");
    updateGamePreferences({ cardDeck, motion: "reduced" });
    playback.realArtwork = true;
    playback.initial = [];
    playback.frame = undefined;
    let release!: () => void;
    const first = new Promise<HTMLImageElement>((resolve) => {
      release = () => resolve({} as HTMLImageElement);
    });
    const load = vi.spyOn(artworkLoader, "load").mockResolvedValue({} as HTMLImageElement);
    let held = false;
    load.mockImplementation(async (url) => {
      if (url.includes("/decks/") && !held) {
        held = true;
        return first;
      }
      return {} as HTMLImageElement;
    });
    const view = render(
      <MemoryRouter>
        <TavernMatch
          mode="1vs1"
          title="Duel"
          player={{ name: "Traveller" }}
          returning={false}
          reducedMotion
          cancel={vi.fn()}
        />
      </MemoryRouter>,
    );
    await view.findByRole("progressbar");
    expect(playback.frame).toBeUndefined();
    expect(view.queryByRole("button", { name: "Settings" })).toBeNull();
    await act(async () => release());
    await view.findByRole("button", { name: "Settings" });
    expect(playback.frame).toBeDefined();
    // 40 selected faces, one back and the table; no other decks, sounds or effects.
    expect(load.mock.calls.filter(([url]) => !url.includes("/ui/actions/"))).toHaveLength(42);
    const deckPaths = new Set(
      load.mock.calls
        .filter(([url]) => url.includes("/decks/"))
        .map(([url]) => url.split("/decks/")[1].split("/")[0]),
    );
    expect(deckPaths.size).toBe(1);
    if (cardDeck !== "random") expect(deckPaths.has(cardDeck)).toBe(true);
  },
);
