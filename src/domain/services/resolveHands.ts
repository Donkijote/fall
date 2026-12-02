import type { Card } from "@/domain/entities/Card";

import type { GameState } from "../entities/GameState";
import type { SingMatch } from "../entities/SingDeal";
import { HANDS, type Hand } from "../rules/hands";
import { singFamily, type SingFamily } from "../rules/singFamilies";
import { awardPoints, checkGameOver } from "./scoring";
export type { SingMatch } from "../entities/SingDeal";

export function bestHand(hand: Card[], allowOptional: boolean, claimedFamily?: SingFamily) {
  let chosen: Hand | undefined;
  for (const combination of HANDS) {
    if (
      (!claimedFamily || singFamily(combination.name) === claimedFamily) &&
      (combination.mandatory || allowOptional) &&
      combination.points > (chosen?.points ?? 0) &&
      combination.pattern(hand)
    ) {
      chosen = combination;
    }
  }
  if (!chosen) return null;

  return {
    name: chosen.name,
    points: chosen.points,
    strength: chosen.rankStrength(hand),
  };
}

/**
 * Seating order starting from dealer's right (counter-clockwise).
 */
export function orderFromDealerRight(state: GameState): string[] {
  const dealerIdx = state.players.findIndex((p) => p.id === state.dealer);
  const arr = [...state.players.slice(dealerIdx + 1), ...state.players.slice(0, dealerIdx + 1)];
  return arr.map((p) => p.id);
}

export function resolveHands(state: GameState): GameState {
  if (state.phase !== "announceSings") return state;
  if (!state.players.every((p) => p.hand.length === 3)) return state;

  const matches: SingMatch[] = state.players.flatMap((player) => {
    const best = bestHand(player.hand, state.config.allowOptional);
    return best
      ? [{ playerId: player.id, handName: best.name, points: best.points, strength: best.strength }]
      : [];
  });
  const winner = selectWinningSing(state, matches);
  if (!winner) return state;

  let next = awardPoints(state, winner.playerId, winner.points, {
    reason: "sing",
    source: "hand",
    detail: winner.handName,
  });
  next = checkGameOver(next, state.config.targetPoints);
  return next;
}

/** Resolve evaluated declarations without depending on cards still being in hand. */
export function selectWinningSing(
  state: GameState,
  matches: readonly SingMatch[],
): SingMatch | undefined {
  if (matches.length === 0) return undefined;

  // Step 1: highest points
  const maxPts = Math.max(...matches.map((m) => m.points));
  let top = matches.filter((m) => m.points === maxPts);

  // Step 2: if same hand name among top, compare strength
  const handNames = new Set(top.map((t) => t.handName));
  if (handNames.size === 1 && top.length > 1) {
    const maxStr = Math.max(...top.map((t) => t.strength));
    top = top.filter((t) => t.strength === maxStr);
  }

  // Step 3: if still tied (either different cantos with same points or equal strengths), dealer's right wins
  let winner = top[0];
  if (top.length > 1) {
    const order = orderFromDealerRight(state);
    for (const pid of order) {
      const found = top.find((t) => t.playerId === pid);
      if (found) {
        winner = found;
        break;
      }
    }
  }

  return winner;
}
