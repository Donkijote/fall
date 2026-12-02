import type { GameMode, GameState } from "../entities/GameState";
import { HAND_META } from "../rules/handMeta";
import { singFamily } from "../rules/singFamilies";
import { createMatchState } from "./matchSetup";
import { bestHand } from "./resolveHands";
import {
  beginSingDeal,
  submitSingDeclaration,
  declareSing,
  settleSingDeal,
  type SingDeal,
} from "./singDeclarations";

function fixture(mode: GameMode = "1vs1", names = ["pair-of-12", "pair"]) {
  const state = createMatchState("local", mode);
  state.phase = "play";
  state.dealer = state.players.at(-1)!.id;
  state.currentPlayer = "local";
  state.players = state.players.map((player, index) => ({
    ...player,
    hand: HAND_META[names[index] ?? "patrol"].example!.map((card) => ({ ...card })),
  }));
  return state;
}

function declareAll(state: GameState, choices?: boolean[]) {
  let deal: SingDeal = { id: "deal:1", declarations: [], settled: false };
  state.players.forEach((player, index) => {
    deal = declareSing(
      { ...state, currentPlayer: player.id },
      deal,
      player.id,
      choices?.[index] === false
        ? null
        : (singFamily(bestHand(player.hand, state.config.allowOptional)?.name ?? "") ?? null),
    );
  });
  return deal;
}

const emptyHands = (state: GameState): GameState => ({
  ...state,
  players: state.players.map((player) => ({ ...player, hand: [] })),
});

test("requires a current-player decision before playing, including no Sing; duplicates cannot replace it", () => {
  const state = fixture();
  const deal: SingDeal = { id: "1", declarations: [], settled: false };
  expect(declareSing(state, deal, "bot-1", "pair")).toBe(deal);
  const declined = declareSing(state, deal, "local", null);
  expect(declined.declarations[0]).toMatchObject({ declared: false, playerId: "local" });
  expect(declined.declarations[0].match).toBeUndefined();
  expect(declareSing(state, declined, "local", "pair")).toBe(declined);
  expect(declareSing({ ...state, phase: "announceSings" }, deal, "local", "pair")).toBe(deal);
  expect(
    declareSing(
      { ...state, players: state.players.map((player) => ({ ...player, hand: [] })) },
      deal,
      "local",
      "pair",
    ),
  ).toBe(deal);
});

test.each<GameMode>(["1vs1", "1vs2", "2vs2"])(
  "%s retains original hands, awards nothing until all hands empty and settles once",
  (mode) => {
    const state = fixture(mode, ["big-house", "pair", "register", "patrol"]);
    const deal = declareAll(state);
    expect(state.scores.values).toEqual({});
    expect(settleSingDeal(state, deal)).toEqual({ state, deal });
    const partial = emptyHands(state);
    partial.players[0].hand = [state.players[0].hand[0]];
    expect(settleSingDeal(partial, deal).deal.settled).toBe(false);
    const result = settleSingDeal(emptyHands(state), deal);
    expect(result.deal.settled).toBe(true);
    expect(result.state.scores.values).toEqual({ 1: 12 });
    expect(result.state.scoreAwards).toHaveLength(1);
    expect(result.state.scoreAwards![0]).toMatchObject({
      player: "local",
      reason: "sing",
      detail: "Big House",
      sourceCards: expect.any(Array),
    });
    expect(result.state.scoreAwards![0].sourceCards).toHaveLength(3);
    expect(settleSingDeal(result.state, result.deal).state).toBe(result.state);
  },
);

test("No Sing choices earn nothing and do not incur a penalty", () => {
  const state = fixture();
  const deal = declareAll(state, [false, false]);
  const result = settleSingDeal(emptyHands(state), deal);
  expect(result.deal.settled).toBe(true);
  expect(result.state.scoreAwards).toBeUndefined();
  const noSing = fixture();
  noSing.players.forEach((player) => {
    player.hand = [
      { rank: 1, suit: "coins" },
      { rank: 4, suit: "cups" },
      { rank: 7, suit: "swords" },
    ];
  });
  expect(settleSingDeal(emptyHands(noSing), declareAll(noSing)).state.scores.values).toEqual({});
});

test("missing declarations cannot settle and an existing game winner is preserved", () => {
  const state = fixture();
  const deal = declareAll(state);
  expect(settleSingDeal(emptyHands(state), { ...deal, declarations: [] }).deal.settled).toBe(false);
  const finished = { ...emptyHands(state), phase: "gameOver" as const, winner: "2" };
  expect(settleSingDeal(finished, deal).state).toBe(finished);
});

test("optional disabled falls back to an eligible mandatory combination", () => {
  const state = fixture("1vs1", ["big-house", "pair"]);
  state.config.allowOptional = false;
  const result = settleSingDeal(emptyHands(state), declareAll(state));
  expect(result.state.scoreAwards![0]).toMatchObject({ detail: "Pair of 12", amount: 4 });
});

test("retains shared strength and dealer-relative tie breaking", () => {
  const state = fixture("1vs1", ["pair-of-12", "pair-of-12"]);
  state.dealer = "local";
  const result = settleSingDeal(emptyHands(state), declareAll(state));
  expect(result.state.scoreAwards![0].player).toBe("bot-1");
});

test("instant Three of a Kind waits for empty hands, beats points hands and credits its side", () => {
  const state = fixture("2vs2", ["big-house", "pair", "patrol", "three-of-a-kind"]);
  state.config.threeOfAKindWinsGame = true;
  const deal = declareAll(state);
  expect(settleSingDeal(state, deal).state.phase).toBe("play");
  const result = settleSingDeal(emptyHands(state), deal);
  expect(result.state).toMatchObject({ phase: "gameOver", winner: "2" });
  expect(result.state.scoreAwards![0]).toMatchObject({
    player: "bot-3",
    detail: "Three of a Kind",
    amount: 5,
  });
});

test("normal target-score wins also wait until deal settlement", () => {
  const state = fixture();
  state.scores.values = { 1: 23, 2: 0 };
  const deal = declareAll(state);
  expect(state.phase).toBe("play");
  expect(settleSingDeal(emptyHands(state), deal).state).toMatchObject({
    phase: "gameOver",
    winner: "1",
  });
});

test.each<GameMode>(["1vs1", "1vs2", "2vs2"])(
  "%s consumes a wrong selection once, deducts one point immediately and cannot win a Sing with it",
  (mode) => {
    let state = beginSingDeal(fixture(mode));
    const original = state;
    state = submitSingDeclaration(state, "local", "register");
    expect(original.scores.values).toEqual({});
    expect(state.scores.values).toEqual({ 1: -1 });
    expect(state.currentPlayer).toBe("local");
    expect(state.singDeal!.declarations[0]).toMatchObject({
      declared: true,
      claimedFamily: "register",
      playerId: "local",
    });
    expect(state.singDeal!.declarations[0].match).toBeUndefined();
    expect(state.scoreAwards).toEqual([
      {
        id: "score:1",
        side: "1",
        player: "local",
        amount: -1,
        reason: "sing-penalty",
        source: "hand",
        detail: "Incorrect Sing declaration",
      },
    ]);
    expect(submitSingDeclaration(state, "local", "pair")).toBe(state);
    expect(submitSingDeclaration(state, "local", null)).toBe(state);
    for (const player of state.players.slice(1))
      state = submitSingDeclaration({ ...state, currentPlayer: player.id }, player.id, null);
    const result = settleSingDeal(emptyHands(state), state.singDeal!);
    expect(result.state.scoreAwards).toHaveLength(1);
    expect(result.state.scores.values).toEqual({ 1: -1 });
  },
);

test("deducts from the existing side score and never penalizes a no-Sing choice", () => {
  const state = {
    ...beginSingDeal(fixture("2vs2")),
    scores: { type: "team" as const, values: { 1: 3, 2: 7 } },
  };
  expect(submitSingDeclaration(state, "local", "register").scores.values).toEqual({ 1: 2, 2: 7 });
  const no = submitSingDeclaration(state, "local", null);
  expect(no.scores.values).toEqual({ 1: 3, 2: 7 });
  expect(no.scoreAwards).toBeUndefined();
});

test("checks the selected family rather than silently promoting it to another hand", () => {
  const state = beginSingDeal(fixture("1vs1", ["big-house", "pair"]));
  const pair = submitSingDeclaration(state, "local", "pair");
  expect(pair.singDeal!.declarations[0].match).toMatchObject({ handName: "Pair of 12", points: 4 });
  expect(pair.scoreAwards).toBeUndefined();
  const big = submitSingDeclaration(state, "local", "big-house");
  expect(big.singDeal!.declarations[0].match).toMatchObject({ handName: "Big House", points: 12 });
  expect(big.scoreAwards).toBeUndefined();
  const disabled = submitSingDeclaration(
    { ...state, config: { ...state.config, allowOptional: false } },
    "local",
    "big-house",
  );
  expect(disabled.scores.values[1]).toBe(-1);
  expect(disabled.singDeal!.declarations[0].match).toBeUndefined();
});

test.each(["pair", "pair-of-10", "pair-of-11", "pair-of-12"])(
  "one Pair choice retains the actual %s tier privately",
  (name) => {
    const state = beginSingDeal(fixture("1vs1", [name, "pair"]));
    const result = submitSingDeclaration(state, "local", "pair");
    const actual = bestHand(state.players[0].hand, state.config.allowOptional)!;
    expect(result.singDeal!.declarations[0].match).toMatchObject({
      handName: actual.name,
      points: actual.points,
    });
    expect(result.scoreAwards).toBeUndefined();
  },
);

test("rejects malformed, out-of-turn and late requests without consuming a declaration or charging points", () => {
  const state = beginSingDeal(fixture());
  for (const claim of ["unknown", true, undefined] as unknown as (
    | import("../rules/singFamilies").SingFamily
    | null
  )[])
    expect(submitSingDeclaration(state, "local", claim)).toBe(state);
  expect(submitSingDeclaration(state, "bot-1", "register")).toBe(state);
  const late = {
    ...state,
    players: state.players.map((player) => ({ ...player, hand: player.hand.slice(0, 2) })),
  };
  expect(submitSingDeclaration(late, "local", "register")).toBe(late);
});
