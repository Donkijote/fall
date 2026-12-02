import type { Card, Rank } from "@/domain/entities/Card";
import type { GameMode } from "@/domain/entities/GameState";
import { createDeck } from "@/domain/rules/deck";
import { createMatchState } from "@/domain/services/matchSetup";
import { beginSingDeal } from "@/domain/services/singDeclarations";

import { localPlayerId, type MatchFrame } from "./localMatch";

export const singFlowExamples = {
  normal: "Normal award",
  none: "No eligible Sing",
  tie: "Tied Pairs",
  optional: "Optional Sings disabled",
  five: "Five-point Three of a Kind",
  instant: "Match-winning Three of a Kind",
} as const;
export type SingFlowWinner = "local" | "opponent";
export type SingFlowExample = keyof typeof singFlowExamples;

/** Complete, unique 40-card fixtures; the real match transitions resolve every outcome. */
export function singFlowPreview(
  mode: GameMode,
  example: SingFlowExample,
  winner: SingFlowWinner = "local",
): MatchFrame[] {
  const state = createMatchState(localPlayerId, mode);
  const pool = createDeck();
  function take(rank: Rank): Card {
    const index = pool.findIndex((card) => card.rank === rank);
    if (index < 0) throw new Error("Sing preview exhausted a rank");
    return pool.splice(index, 1)[0];
  }
  const hands = state.players.map((_, index) => {
    if (example === "none") return [take(2), take(5), take(10)];
    if (example === "tie" && index < 2) return [take(12), take(12), take(5)];
    if (index === 0)
      return example === "instant" || example === "five"
        ? [take(7), take(7), take(7)]
        : [take(12), take(12), take(1)];
    if (example === "instant" && index === 1) return [take(12), take(12), take(1)];
    return [take(2), take(5), take(10)];
  });
  if (winner === "opponent") [hands[0], hands[1]] = [hands[1], hands[0]];
  const table = [take(3), take(4), take(6), take(11)];
  return [
    {
      state: beginSingDeal({
        ...state,
        players: state.players.map((player, index) => ({ ...player, hand: hands[index] })),
        table,
        deck: pool,
        dealer:
          winner === "opponent" && example === "tie" ? localPlayerId : state.players.at(-1)!.id,
        currentPlayer:
          winner === "opponent" && example === "tie" ? state.players[1].id : localPlayerId,
        config: {
          ...state.config,
          allowOptional: example !== "optional",
          threeOfAKindWinsGame: example === "instant",
          targetPoints: 1000,
        },
      }),
    },
  ];
}
