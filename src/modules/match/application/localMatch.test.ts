import type { Card } from "@/domain/entities/Card";
import type { GameState } from "@/domain/entities/GameState";
import { toCardKey } from "@/domain/helpers/card";
import { createDeck } from "@/domain/rules/deck";
import { singFamily } from "@/domain/rules/singFamilies";
import { bestHand } from "@/domain/services/resolveHands";
import { needsSingDeclaration, beginSingDeal } from "@/domain/services/singDeclarations";

import { cleanTablePreview } from "./cleanTablePreview";
import {
  countRound,
  declareMatchSing,
  localPlayerId,
  openDeal,
  simulateTurn,
  playMatchCard,
  startMatch,
  type MatchFrame,
} from "./localMatch";
import { tableBonusPreview } from "./tableBonusPreview";

function assertFullDeck(state: GameState) {
  const cards = [
    ...state.deck,
    ...state.table,
    ...state.players.flatMap(({ hand, collected }) => [...hand, ...collected]),
  ];
  expect(cards).toHaveLength(40);
  expect(new Set(cards.map(toCardKey)).size).toBe(40);
}

afterEach(() => vi.restoreAllMocks());

test.each(["1vs1", "1vs2", "2vs2"] as const)(
  "%s publishes last-card capture awards with empty hands before the next deal, even without a Sing ledger",
  (mode) => {
    const { before } = cleanTablePreview({ mode, example: "capture", player: 0 });
    const card = before.players[0].hand[0];
    for (const player of before.players) {
      player.collected.push(...player.hand.filter((held) => held !== card));
      player.hand = player.id === "local" ? [card] : [];
    }
    const frames = playMatchCard(before, "local", card);
    expect(frames.map(({ motion }) => motion?.kind)).toEqual([
      "collect",
      undefined,
      "deal",
      undefined,
    ]);
    expect(frames[1].state.players.every(({ hand }) => hand.length === 0)).toBe(true);
    expect(frames[1].state.scoreAwards?.at(-1)).toMatchObject({ reason: "clear", amount: 4 });
    expect(frames[2].state.players.every(({ hand }) => hand.length === 3)).toBe(true);
    assertFullDeck(frames[1].state);
    assertFullDeck(frames.at(-1)!.state);
  },
);

test.each([
  ["1vs1", 2, [1, 2]],
  ["1vs2", 3, [1, 2, 3]],
  ["2vs2", 4, [1, 2, 1, 2]],
] as const)("%s plays complete rounds and reaches a winner", (mode, seatCount, teams) => {
  let seed = 117 + seatCount;
  vi.spyOn(Math, "random").mockImplementation(() => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  });

  let [{ state }] = startMatch(mode);
  expect(state.phase).toBe("dealerChoice");
  expect(state.players).toHaveLength(seatCount);
  expect(state.players.map(({ team }) => team)).toEqual(teams);
  expect(state.players.some(({ id }) => id === state.dealer)).toBe(true);

  const events = new Set<string>();
  let completedRounds = 0;
  for (let step = 0; step < 500 && state.phase !== "gameOver"; step++) {
    let frames: MatchFrame[];
    if (state.phase === "dealerChoice") {
      frames = openDeal(state, "tableThenPlayers", "dec");
      expect(frames[0].state.table).toHaveLength(4);
      expect(frames[0].state.players.every(({ hand }) => hand.length === 3)).toBe(true);
      const dealerIndex = state.players.findIndex(({ id }) => id === state.dealer);
      expect(frames[0].state.currentPlayer).toBe(state.players[(dealerIndex + 1) % seatCount].id);
    } else if (state.phase === "roundEnd") {
      completedRounds++;
      expect(state.deck).toHaveLength(0);
      expect(state.table).toHaveLength(0);
      const totals = state.players.map(({ collected }) => collected.length);
      frames = countRound(state);
      expect(state.players.map(({ collected }) => collected.length)).toEqual(totals);
      if (frames.at(-1)?.state.phase !== "gameOver") {
        const dealerIndex = state.players.findIndex(({ id }) => id === state.dealer);
        expect(frames.at(-1)?.state.dealer).toBe(state.players[(dealerIndex + 1) % seatCount].id);
      }
    } else {
      expect(state.phase).toBe("play");
      const active = state.players.find(({ id }) => id === state.currentPlayer)!;
      expect(active.hand.length).toBeGreaterThan(0);
      const card =
        active.hand.find((held) => state.table.some(({ rank }) => rank === held.rank)) ??
        active.hand[0];
      const other = state.players.find(({ id }) => id !== active.id)!;
      expect(playMatchCard(state, other.id, card)).toEqual([]);
      if (needsSingDeclaration(state, active.id)) {
        expect(playMatchCard(state, active.id, card)).toEqual([]);
        frames =
          active.id === localPlayerId
            ? declareMatchSing(
                state,
                active.id,
                singFamily(bestHand(active.hand, state.config.allowOptional)?.name ?? "") ?? null,
              )
            : simulateTurn(state);
        expect(frames.length).toBeGreaterThan(0);
      } else {
        frames =
          active.id === localPlayerId ? playMatchCard(state, active.id, card) : simulateTurn(state);
        expect(frames.length).toBeGreaterThan(1);
      }
    }

    for (const frame of frames) {
      if (frame.motion) events.add(frame.motion.kind);
      if (!frame.motion && state.phase === "roundEnd") {
        expect(frame.state.players.every(({ collected }) => collected.length === 0)).toBe(true);
      } else if (frame.state.phase !== "dealerChoice") {
        assertFullDeck(frame.state);
      }
    }
    state = frames.at(-1)!.state;
    // Every scoring path emits exact resolved deltas with unique match-stream IDs.
    const awarded: Record<string, number> = {};
    for (const award of state.scoreAwards ?? []) {
      awarded[award.side] = (awarded[award.side] ?? 0) + award.amount;
      expect(state.players.find(({ id }) => id === award.player)?.team).toBe(Number(award.side));
    }
    expect(awarded).toEqual(state.scores.values);
    expect(new Set(state.scoreAwards?.map(({ id }) => id)).size).toBe(
      state.scoreAwards?.length ?? 0,
    );
  }

  expect(completedRounds).toBeGreaterThan(0);
  expect(events).toEqual(new Set(["deal", "play", "collect", "count", "sing-declaration"]));
  expect(state.phase).toBe("gameOver");
  expect(state.scores.values[state.winner!]).toBeGreaterThanOrEqual(state.config.targetPoints);
});

test("an immediate clean-table win stops the match without dealing another hand", () => {
  const card: Card = { suit: "coins", rank: 3 };
  const match = startMatch("1vs1")[0].state;
  const state: GameState = {
    ...match,
    phase: "play",
    currentPlayer: localPlayerId,
    scores: { type: "individual", values: { 1: 20 } },
    table: [{ suit: "swords", rank: 3 }],
    players: match.players.map((player) =>
      player.id === localPlayerId ? { ...player, hand: [card] } : player,
    ),
  };

  const frames = playMatchCard(state, localPlayerId, card);
  expect(frames.map(({ motion }) => motion?.kind)).toEqual(["collect", undefined]);
  expect(frames[0].state).toBe(state);
  expect(frames.at(-1)?.state).toMatchObject({
    phase: "gameOver",
    winner: "1",
    deck: state.deck,
    table: [],
    scores: { values: { 1: 24 } },
  });
});

test.each([
  ["card", false, false],
  ["fall", true, false],
  ["fall", true, true],
  ["cascade", false, true],
] as const)(
  "drives the %s sequence directly with the played card and its targets",
  (capture, fall, cascade) => {
    const card: Card = { suit: "coins", rank: 3 };
    const match = startMatch("1vs1")[0].state;
    const target: Card = { suit: "swords", rank: 3 };
    const extra: Card = { suit: "cups", rank: 4 };
    const state: GameState = {
      ...match,
      phase: "play",
      currentPlayer: localPlayerId,
      lastPlayedCard: fall ? target : undefined,
      table: cascade ? [target, extra] : [target],
      players: match.players.map((player) =>
        player.id === localPlayerId
          ? { ...player, hand: [card, { suit: "clubs", rank: 2 }] }
          : player,
      ),
    };
    const frames = playMatchCard(state, localPlayerId, card);

    expect(frames.map(({ motion }) => motion?.kind)).toEqual(["collect", undefined]);
    expect(frames[0].state).toBe(state);
    expect(frames[0].motion).toEqual({
      kind: "collect",
      capture,
      player: localPlayerId,
      card: "coins-3",
      targets: cascade ? ["swords-3", "cups-4"] : ["swords-3"],
    });
    expect(frames.at(-1)!.state.scoreAwards).toEqual([
      {
        id: "score:1",
        side: "1",
        player: localPlayerId,
        amount: 4,
        reason: "clear",
        source: "table",
      },
      ...(fall
        ? [
            {
              id: "score:2",
              side: "1",
              player: localPlayerId,
              amount: 1,
              reason: "fall",
              source: "table",
            },
          ]
        : []),
    ]);
  },
);

test("a non-capture holds its hand and table state until the card has landed", () => {
  const card: Card = { suit: "coins", rank: 3 };
  const table: Card[] = [{ suit: "cups", rank: 2 }];
  const match = startMatch("1vs1")[0].state;
  const state: GameState = {
    ...match,
    phase: "play",
    currentPlayer: localPlayerId,
    table,
    players: match.players.map((player) =>
      player.id === localPlayerId
        ? { ...player, hand: [card, { suit: "clubs", rank: 4 }] }
        : player,
    ),
  };

  const frames = playMatchCard(state, localPlayerId, card);
  expect(frames[0]).toEqual({
    state,
    motion: { kind: "play", card: "coins-3", player: localPlayerId },
  });
  expect(frames[1].state.table).toEqual([...table, card]);
  expect(frames[1].state.players[0].hand).not.toContainEqual(card);
});

test.each(["1vs1", "1vs2", "2vs2"] as const)(
  "opening deal carries only its own resolved bonus (%s)",
  (mode) => {
    for (const pattern of ["inc", "dec"] as const)
      for (const order of ["playersThenTable", "tableThenPlayers"] as const) {
        const { before } = tableBonusPreview(mode, pattern, order, "perfect", 1);
        const [frame] = openDeal(before, order, pattern);
        if (frame.motion?.kind !== "deal") throw new Error("Expected deal");
        expect(frame.motion.openingTable?.cards).toEqual(frame.state.table.map(toCardKey));
        expect(frame.motion.openingTable?.award).toBe(frame.state.scoreAwards?.at(-1));
        expect(frame.motion.openingTable?.award?.player).toBe(before.dealer);
        const none = tableBonusPreview(mode, pattern, order, "none", 0).before;
        none.scoreAwards = frame.state.scoreAwards;
        const [unawarded] = openDeal(none, order, pattern);
        if (unawarded.motion?.kind !== "deal") throw new Error("Expected deal");
        expect(unawarded.motion.openingTable?.award).toBeUndefined();
      }
  },
);

function declaredDeal(instant = false) {
  const base = startMatch("1vs1")[0].state;
  const hands: Card[][] = instant
    ? [
        [
          { suit: "coins", rank: 7 },
          { suit: "cups", rank: 7 },
          { suit: "swords", rank: 7 },
        ],
        [
          { suit: "cups", rank: 12 },
          { suit: "swords", rank: 12 },
          { suit: "clubs", rank: 1 },
        ],
      ]
    : [
        [
          { suit: "coins", rank: 12 },
          { suit: "cups", rank: 12 },
          { suit: "swords", rank: 5 },
        ],
        [
          { suit: "cups", rank: 1 },
          { suit: "swords", rank: 2 },
          { suit: "clubs", rank: 3 },
        ],
      ];
  const keys = new Set(hands.flat().map(toCardKey));
  return beginSingDeal({
    ...base,
    phase: "play",
    currentPlayer: localPlayerId,
    config: { ...base.config, targetPoints: 1000, threeOfAKindWinsGame: instant },
    table: [],
    deck: createDeck().filter((card) => !keys.has(toCardKey(card))),
    players: base.players.map((player, i) => ({ ...player, hand: hands[i] })),
  });
}

test("requires a yes/no declaration on each turn, hides Pair strength and rejects repeat/out-of-turn declarations", () => {
  const state = declaredDeal();
  expect(playMatchCard(state, localPlayerId, state.players[0].hand[0])).toEqual([]);
  expect(declareMatchSing(state, "bot-1", "pair")).toEqual([]);
  const frames = declareMatchSing(state, localPlayerId, "pair");
  expect(frames[0].motion).toEqual({
    kind: "sing-declaration",
    event: { id: "deal:1:declare:local", dealId: "deal:1", player: "local", family: "pair" },
    matchValue: false,
  });
  const next = frames.at(-1)!.state;
  expect(next.scoreAwards).toBeUndefined();
  expect(declareMatchSing(next, localPlayerId, "pair")).toEqual([]);
  expect(playMatchCard(next, localPlayerId, next.players[0].hand[0])).not.toEqual([]);
  const denied = declareMatchSing(state, localPlayerId, null);
  expect(denied).toHaveLength(1);
  expect(denied[0].state.singDeal!.declarations[0].declared).toBe(false);
});

test.each([false, true])(
  "settles retained hands only when empty, before the next deal or configured instant result (%s)",
  (instant) => {
    let state = declaredDeal(instant);
    let last: MatchFrame[] = [];
    const localCards = state.players[0].hand.map(toCardKey);
    const botCards = state.players[1].hand.map(toCardKey);
    for (let turn = 0; turn < 6; turn++) {
      const active = state.players.find((player) => player.id === state.currentPlayer)!;
      if (needsSingDeclaration(state, active.id))
        state = declareMatchSing(
          state,
          active.id,
          singFamily(bestHand(active.hand, state.config.allowOptional)?.name ?? "") ?? null,
        ).at(-1)!.state;
      expect(state.scoreAwards?.some((award) => award.reason === "sing") ?? false).toBe(false);
      last = playMatchCard(state, active.id, active.hand[0]);
      if (turn < 5) expect(last.some((frame) => frame.motion?.kind === "sing-result")).toBe(false);
      state = last.at(-1)!.state;
    }
    const resolution = last.find((frame) => frame.singResolution)!;
    expect(resolution.state.players.every((player) => !player.hand.length)).toBe(true);
    expect(last.some((frame) => frame.motion?.kind === "sing-result")).toBe(false);
    expect(resolution.motion).toBeUndefined();
    expect(resolution.singResolution).toMatchObject({
      id: "deal:1:resolve",
      player: instant ? "local" : "bot-1",
      name: instant ? "Three of a Kind" : "Patrol",
      cards: instant ? localCards : botCards,
      points: instant ? 5 : 6,
      matchWinning: instant,
    });
    expect(state.scoreAwards!.filter((award) => award.reason === "sing")).toHaveLength(1);
    const index = last.indexOf(resolution);
    expect(resolution.state.scoreAwards?.filter((award) => award.reason === "sing")).toHaveLength(
      1,
    );
    if (instant) {
      expect(state.phase).toBe("gameOver");
      expect(state.winner).toBe("1");
      expect(last.some((frame) => frame.motion?.kind === "deal")).toBe(false);
    } else {
      expect(last.slice(index + 1).some((frame) => frame.motion?.kind === "deal")).toBe(true);
      expect(state.singDeal!.id).toBe("deal:2");
      expect(state.singDeal!.declarations).toEqual([]);
      expect(needsSingDeclaration(state, state.currentPlayer)).toBe(true);
    }
  },
);

test("a wrong claimed family costs one point, emits no false illustration and leaves the player able to play", () => {
  const state = declaredDeal();
  const frames = declareMatchSing(state, localPlayerId, "register");
  expect(frames).toHaveLength(1);
  expect(frames[0].motion).toBeUndefined();
  expect(frames[0].state.scoreAwards!.at(-1)).toMatchObject({
    amount: -1,
    reason: "sing-penalty",
    source: "hand",
  });
  expect(declareMatchSing(frames[0].state, localPlayerId, "pair")).toEqual([]);
  expect(
    playMatchCard(frames[0].state, localPlayerId, state.players[0].hand[0]).length,
  ).toBeGreaterThan(1);
});

test.each(["normal", "optional", "five", "instant", "none"] as const)(
  "bots always select a correct configured hand or no Sing (%s)",
  async (example) => {
    const { singFlowPreview } = await import("./singFlowPreview");
    const state = singFlowPreview("1vs1", example, "opponent")[0].state;
    state.currentPlayer = "bot-1";
    const next = simulateTurn(state).at(-1)!.state;
    const entry = next.singDeal!.declarations[0];
    const actual = bestHand(state.players[1].hand, state.config.allowOptional);
    expect(entry.claimedFamily).toBe(actual ? singFamily(actual.name) : undefined);
    expect(entry.declared).toBe(!!actual);
    expect(next.scoreAwards?.some((award) => award.reason === "sing-penalty") ?? false).toBe(false);
  },
);
