import type { ScoreAward } from "@/domain/entities/GameState";
import { HANDS } from "@/domain/rules/hands";
import { createMatchState } from "@/domain/services/matchSetup";

import {
  publicSingDeclaration,
  singFamilies,
  singFamily,
  resolvedSingEvent,
} from "./singPresentation";

test("maps every catalog entry into seven illustration families", () => {
  expect(Object.keys(singFamilies).sort()).toEqual(HANDS.map((hand) => hand.name).sort());
  expect(new Set(Object.values(singFamilies)).size).toBe(7);
  expect(singFamily("unknown")).toBeUndefined();
});

test("all four Pair declarations have identical public payloads without hidden metadata", () => {
  const payloads = ["Pair", "Pair of 10", "Pair of 11", "Pair of 12"].map((handName, index) =>
    publicSingDeclaration("deal:1", {
      declared: true,
      playerId: "player:1",
      cards: [{ rank: 12, suit: "coins" }],
      match: { handName, playerId: "player:1", points: index + 1, strength: 12 },
    }),
  );
  for (const payload of payloads)
    expect(payload).toEqual({
      id: "deal:1:declare:player:1",
      dealId: "deal:1",
      player: "player:1",
      family: "pair",
    });
  expect(
    publicSingDeclaration("deal:1", { declared: false, playerId: "p", cards: [] }),
  ).toBeUndefined();
});

test("reveals only the resolved award after empty hands and keeps the original Spanish cards", () => {
  const state = createMatchState("p", "1vs1");
  const award: ScoreAward = {
    id: "score:1",
    side: "1",
    player: "p",
    reason: "sing",
    source: "hand",
    detail: "Pair",
    amount: 1,
    sourceCards: ["coins-3", "swords-12", "cups-3"],
  };
  const early = {
    ...state,
    players: state.players.map((player) => ({
      ...player,
      hand: [{ suit: "coins" as const, rank: 3 as const }],
    })),
  };
  expect(resolvedSingEvent(early, "deal:1", award)).toBeUndefined();
  expect(resolvedSingEvent(state, "deal:1", { ...award, reason: "fall" })).toBeUndefined();
  const event = resolvedSingEvent(state, "deal:1", award)!;
  expect(event).toEqual({
    id: "deal:1:resolve",
    dealId: "deal:1",
    player: "p",
    side: "1",
    family: "pair",
    name: "Pair",
    cards: award.sourceCards,
    points: 1,
    mandatory: true,
    matchWinning: false,
  });
  expect(event.cards).not.toBe(award.sourceCards);
  expect(event.cards).toEqual(["coins-3", "swords-12", "cups-3"]);
});
