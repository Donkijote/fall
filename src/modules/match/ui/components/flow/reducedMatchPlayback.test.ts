import gsap from "gsap";

import type { CardKey } from "@/domain/entities/Card";

import { startMatch, type MatchFrame, type MatchMotion } from "../../../application/localMatch";
import { reducedMatchPlayback } from "./reducedMatchPlayback";

function setup(motion: MatchMotion, perfect = false) {
  const state = startMatch("1vs1")[0].state;
  const table = [
    { suit: "cups", rank: 3 },
    { suit: "clubs", rank: 4 },
    { suit: "swords", rank: 5 },
  ] as const;
  const frame: MatchFrame = {
    state: {
      ...state,
      table: [...table],
      players: state.players.map((player, index) =>
        index
          ? player
          : {
              ...player,
              hand: [{ suit: "coins", rank: 3 }],
            },
      ),
    },
    motion,
  };
  const root = document.createElement("div");
  root.innerHTML = '<div data-hand-card="coins-3"></div>';
  for (const [index, card] of table.entries()) {
    const node = document.createElement("div");
    node.dataset.tableCard = `${card.suit}-${card.rank}`;
    vi.spyOn(node, "getBoundingClientRect").mockReturnValue({
      left: index * 100,
      top: 50,
      width: 63,
      height: 88,
    } as DOMRect);
    root.append(node);
  }
  if (motion.kind === "play") {
    const landing = document.createElement("div");
    landing.dataset.tableCard = motion.card;
    landing.style.visibility = "hidden";
    root.append(landing);
  }
  if (perfect) {
    const artwork = document.createElement("div");
    artwork.dataset.perfectAward = "";
    artwork.style.opacity = "0";
    root.append(artwork);
  }
  const audio = { playCard: vi.fn(), playDealCard: vi.fn(), stop: vi.fn() };
  const complete = vi.fn();
  const started = vi.fn();
  const playback = reducedMatchPlayback(root, frame, "mountain-keep", audio, complete, started)!;
  playback.timeline.pause();
  return { root, audio, complete, started, ...playback };
}
afterEach(() => {
  gsap.globalTimeline.clear();
  vi.restoreAllMocks();
});

it.each(["card", "fall", "cascade", "sweep"] as const)(
  "stacks %s pickups in order and removes them before handoff",
  (capture) => {
    const targets: CardKey[] = capture === "card" ? ["cups-3"] : ["cups-3", "clubs-4", "swords-5"];
    const motion: MatchMotion =
      capture === "sweep"
        ? { kind: "collect", capture, targets, player: "local" }
        : { kind: "collect", capture, targets, player: "local", card: "coins-3" };
    const view = setup(motion);
    const packet = () => [...view.root.querySelectorAll<HTMLImageElement>("[data-reduced-card]")];
    view.timeline.time(0.01);
    expect(packet().map((node) => node.dataset.reducedCard)).toEqual(
      capture === "sweep" ? ["cups-3"] : ["cups-3", "coins-3"],
    );
    expect(view.audio.playCard).toHaveBeenCalledOnce();
    expect(view.complete).not.toHaveBeenCalled();
    if (targets.length > 1) {
      view.timeline.time(0.69);
      expect(view.audio.playCard).toHaveBeenCalledOnce();
      view.timeline.time(0.71);
      expect(packet()).toHaveLength(capture === "sweep" ? 2 : 3);
      expect(packet()[0].style.left).toBe("100px");
      expect(packet().every((node) => !node.style.transform)).toBe(true);
      view.timeline.time(1.41);
      expect(packet()[0].dataset.reducedCard).toBe("swords-5");
      expect(packet()[0].style.left).toBe("200px");
    }
    view.timeline.progress(1);
    expect(view.audio.playCard).toHaveBeenCalledTimes(targets.length);
    expect(view.root.querySelector<HTMLElement>("[data-reduced-capture]")!.style.visibility).toBe(
      "hidden",
    );
    expect(view.audio.stop).toHaveBeenCalledOnce();
    expect(view.complete).toHaveBeenCalledOnce();
    view.dispose();
    expect(packet()).toHaveLength(0);
    expect(view.root.querySelector<HTMLElement>("[data-table-card]")!.style.visibility).toBe("");
  },
);

it("reveals dealt cards in place with one sound per reveal and cancels pending steps", () => {
  const view = setup({ kind: "deal", cards: ["cups-3", "clubs-4", "swords-5"], dealer: "local" });
  const cards = [...view.root.querySelectorAll<HTMLElement>("[data-table-card]")];
  expect(cards.every((card) => card.style.visibility === "hidden")).toBe(true);
  view.timeline.time(0.01);
  expect(cards.map((card) => card.style.visibility)).toEqual(["visible", "hidden", "hidden"]);
  expect(view.audio.playDealCard).toHaveBeenCalledOnce();
  view.dispose();
  expect(view.timeline.parent).toBeNull();
  expect(view.complete).not.toHaveBeenCalled();
  expect(cards.every((card) => card.style.visibility === "")).toBe(true);
});

it("cancels a packet mid-cascade without later pickups or completion", () => {
  const view = setup({
    kind: "collect",
    capture: "cascade",
    card: "coins-3",
    targets: ["cups-3", "clubs-4"],
    player: "local",
  });
  view.timeline.time(0.01);
  view.dispose();
  gsap.updateRoot(10);
  expect(view.audio.playCard).toHaveBeenCalledOnce();
  expect(view.audio.stop).toHaveBeenCalledOnce();
  expect(view.complete).not.toHaveBeenCalled();
  expect(view.root.querySelector("[data-reduced-capture]")).toBeNull();
});

it("places a played card on the table with its sound and no spatial tween", () => {
  const view = setup({ kind: "play", card: "coins-3", player: "local" });
  view.timeline.time(0.01);
  expect(
    view.root.querySelector<HTMLElement>('[data-table-card="coins-3"]')!.style.visibility,
  ).toBe("visible");
  expect(view.root.querySelector<HTMLElement>('[data-hand-card="coins-3"]')!.style.visibility).toBe(
    "hidden",
  );
  expect(view.audio.playCard).toHaveBeenCalledOnce();
  expect(view.complete).not.toHaveBeenCalled();
  view.timeline.time(0.7);
  expect(view.complete).not.toHaveBeenCalled();
  view.timeline.progress(1);
  expect(view.complete).toHaveBeenCalledOnce();
  view.dispose();
});

it("repositions the same packet on resize without replaying sound", () => {
  const view = setup({
    kind: "collect",
    capture: "card",
    card: "coins-3",
    targets: ["cups-3"],
    player: "local",
  });
  view.timeline.time(0.01);
  const anchor = view.root.querySelector<HTMLElement>('[data-table-card="cups-3"]')!;
  vi.mocked(anchor.getBoundingClientRect).mockReturnValue({
    left: 30,
    top: 20,
    width: 50,
    height: 70,
  } as DOMRect);
  window.dispatchEvent(new Event("resize"));
  const image = view.root.querySelector<HTMLElement>("[data-reduced-card]")!;
  expect(image.style.left).toBe("30px");
  expect(image.style.width).toBe("50px");
  expect(view.audio.playCard).toHaveBeenCalledOnce();
  view.dispose();
});

it("holds the perfect-table artwork after dealing and before completing the handoff", () => {
  const keys: CardKey[] = ["cups-3", "clubs-4", "swords-5", "coins-3"];
  const view = setup(
    {
      kind: "deal",
      cards: keys,
      dealer: "local",
      openingTable: {
        cards: keys,
        award: {
          id: "opening-1",
          side: "1",
          player: "local",
          source: "table",
          reason: "opening",
          amount: 10,
          sourceCards: keys,
        },
      },
    },
    true,
  );
  view.timeline.time(1.9);
  const artwork = view.root.querySelector<HTMLElement>("[data-perfect-award]")!;
  expect(artwork.style.opacity).toBe("1");
  expect(artwork.style.transform).toBe("");
  expect(view.complete).not.toHaveBeenCalled();
  expect(view.audio.stop).toHaveBeenCalledOnce();
  view.timeline.progress(1);
  expect(artwork.style.opacity).toBe("0");
  expect(view.complete).toHaveBeenCalledOnce();
  view.dispose();
});
