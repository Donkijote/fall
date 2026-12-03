import { nextRank, toCardKey } from "@/domain/helpers/card";
import { cloneState } from "@/domain/helpers/state";

import { type Card, type CardWithKey } from "../entities/Card";
import type { CapturePlan, GameState, PlayAnalysis } from "../entities/GameState";
import { dealRound } from "./deal";
import { awardPoints, checkGameOver } from "./scoring";

export const analyzePlay = (state: GameState, playerId: string, card: Card): PlayAnalysis => {
  const player = state.players.find((p) => p.id === playerId && p.id === state.currentPlayer);
  if (!player)
    return {
      ok: false,
      reason: "not-current-player",
      capturePlan: { kind: "none" },
      isFall: false,
      isLastRound: state.deck.length === 0,
    };

  const inHand = player.hand.some((c) => c.suit === card.suit && c.rank === card.rank);
  if (!inHand)
    return {
      ok: false,
      reason: "card-not-in-hand",
      capturePlan: { kind: "none" },
      isFall: false,
      isLastRound: state.deck.length === 0,
    };

  // capture detection
  const matchIndex = state.table.findIndex((c) => c.rank === card.rank);
  const isLastRound = state.deck.length === 0;

  let capturePlan: CapturePlan = { kind: "none" };
  if (matchIndex !== -1) {
    const baseCard = state.table[matchIndex];
    const targets: Array<CardWithKey> = [
      { suit: baseCard.suit, rank: baseCard.rank, key: toCardKey(baseCard) },
    ];
    // cascade by next ranks
    let next = nextRank(baseCard.rank);
    while (next !== null) {
      const idx = state.table.findIndex((c) => c.rank === next);
      if (idx === -1) break;
      const t = state.table[idx];
      targets.push({ suit: t.suit, rank: t.rank, key: toCardKey(t) });
      next = nextRank(next);
    }

    capturePlan = {
      kind: targets.length > 1 ? "cascade" : "match",
      playerId,
      played: { suit: card.suit, rank: card.rank, key: toCardKey(card) },
      targets,
    };
  }

  const lastCard = state.lastPlayedCard;
  const isFall =
    capturePlan.kind !== "none" &&
    !!lastCard &&
    lastCard.rank === card.rank &&
    capturePlan.targets[0].key === toCardKey(lastCard);

  return { ok: true, capturePlan, isFall, isLastRound };
};

export const removeCardsFromHand = (state: GameState, playerId: string, card: Card): GameState => {
  const next = cloneState(state);
  const me = next.players.find((p) => p.id === playerId);
  if (!me) return state;
  me.hand = me.hand.filter((c) => !(c.rank === card.rank && c.suit === card.suit));
  return next;
};

export const updateTableAndHandCards = (
  state: GameState,
  playerId: string,
  card: Card,
  plan: CapturePlan,
): GameState => {
  const next = cloneState(state);
  const me = next.players.find((p) => p.id === playerId)!;
  if (plan.kind === "none") {
    next.table = [...next.table, card];
    return next;
  }

  // The play service stages the played card on the table for animation.
  const playedIdx = next.table.findIndex((c) => c.rank === card.rank && c.suit === card.suit);
  if (playedIdx !== -1) next.table.splice(playedIdx, 1);

  for (const target of plan.targets) {
    const idx = next.table.findIndex((c) => c.rank === target.rank && c.suit === target.suit);
    if (idx !== -1) {
      const [captured] = next.table.splice(idx, 1);
      me.collected.push(captured);
    }
  }
  me.collected.push(card);
  next.lastCaptureBy = playerId;

  return next;
};

export const finalizeAfterPlay = (
  state: GameState,
  playerId: string,
  card: Card,
  isFall: boolean,
  deferDeal = false,
): GameState => {
  let nextState = cloneState(state);
  const isLastRound = nextState.deck.length === 0;

  // Rotate to next player
  const playerCount = nextState.players.length;
  const currentIndex = nextState.players.findIndex((p) => p.id === nextState.currentPlayer);
  const nextIndex = (currentIndex + 1) % playerCount;
  nextState.currentPlayer = nextState.players[nextIndex].id;

  // Maintain lastPlayedCard for future "fall" checks
  nextState.lastPlayedCard = card;

  // Clean table award (only if not last round)
  if (nextState.table.length === 0 && !isLastRound) {
    nextState = awardPoints(nextState, playerId, 4, { reason: "clear", source: "table" });
  }

  // Fall rule scoring
  if (isFall) {
    const pts = fallPoints(card.rank);
    nextState = awardPoints(nextState, playerId, pts, { reason: "fall", source: "table" });
  }

  // The explicit-declaration flow settles Sings before a new deal can replace
  // empty hands. Captures during a deal retain their normal immediate win rules.
  const allHandsEmpty = nextState.players.every((p) => p.hand.length === 0);
  if (allHandsEmpty && deferDeal) return nextState;
  nextState = checkGameOver(nextState, nextState.config.targetPoints);
  if (nextState.phase === "gameOver") return nextState;
  return allHandsEmpty ? finishDeal(nextState) : nextState;
};

/** Shared card/deck transition after end-of-deal awards have been settled. */
export function finishDeal(state: GameState): GameState {
  if (state.phase === "gameOver" || state.players.some((p) => p.hand.length)) return state;
  if (state.deck.length > 0) return dealRound(state);
  const next = cloneState(state);
  const lastPlayer = next.players.find((p) => p.id === (next.lastCaptureBy ?? next.dealer))!;
  lastPlayer.collected.push(...next.table);
  next.table = [];
  next.lastCaptureBy = null;
  next.phase = "roundEnd";
  return next;
}

const fallPoints = (rank: number): number => {
  if (rank === 10) return 2;
  if (rank === 11) return 3;
  if (rank === 12) return 4;
  return 1;
};
