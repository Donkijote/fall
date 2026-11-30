import type { GameMode, GameState } from "../entities/GameState";
import { HAND_META } from "../rules/handMeta";
import { createMatchState } from "./matchSetup";
import { declareSing, settleSingDeal, type SingDeal } from "./singDeclarations";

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
      choices?.[index] ?? true,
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
  expect(declareSing(state, deal, "bot-1", true)).toBe(deal);
  const declined = declareSing(state, deal, "local", false);
  expect(declined.declarations[0]).toMatchObject({ declared: false, playerId: "local" });
  expect(declined.declarations[0].match).toBeUndefined();
  expect(declareSing(state, declined, "local", true)).toBe(declined);
  expect(declareSing({ ...state, phase: "announceSings" }, deal, "local", true)).toBe(deal);
  expect(
    declareSing(
      { ...state, players: state.players.map((player) => ({ ...player, hand: [] })) },
      deal,
      "local",
      true,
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

test("declined and ineligible Sings earn nothing; no penalty is invented", () => {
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
