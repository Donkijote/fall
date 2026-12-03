import type { GameState } from "../entities/GameState";
import type { SingDeal } from "../entities/SingDeal";
import { toCardKey } from "../helpers/card";
import { isSingFamily, type SingFamily } from "../rules/singFamilies";
import { bestHand, selectWinningSing } from "./resolveHands";
import { awardPoints, checkGameOver, deductPoints } from "./scoring";
export type { SingDeal, SingDeclaration } from "../entities/SingDeal";

/** Start a private declaration ledger without resolving or awarding any hand. */
export function beginSingDeal(state: GameState): GameState {
  const sequence = (state.singDealNumber ?? 0) + 1;
  return {
    ...state,
    phase: state.phase === "gameOver" ? "gameOver" : "play",
    singDealNumber: sequence,
    singDeal: { id: `deal:${sequence}`, declarations: [], settled: false },
  };
}

export function needsSingDeclaration(state: GameState, playerId: string): boolean {
  return (
    state.phase === "play" &&
    !!state.singDeal &&
    !state.singDeal.settled &&
    state.currentPlayer === playerId &&
    !state.singDeal.declarations.some((entry) => entry.playerId === playerId)
  );
}

export function declareSing(
  state: GameState,
  deal: SingDeal,
  playerId: string,
  claimedFamily: SingFamily | null,
): SingDeal {
  const player = state.players.find((player) => player.id === playerId);
  if (
    (claimedFamily !== null && !isSingFamily(claimedFamily)) ||
    deal.settled ||
    state.phase !== "play" ||
    state.currentPlayer !== playerId ||
    player?.hand.length !== 3 ||
    deal.declarations.some((entry) => entry.playerId === playerId)
  )
    return deal;
  const best = claimedFamily
    ? bestHand(player.hand, state.config.allowOptional, claimedFamily)
    : null;
  return {
    ...deal,
    declarations: [
      ...deal.declarations,
      {
        playerId,
        declared: claimedFamily !== null,
        ...(claimedFamily ? { claimedFamily } : {}),
        cards: player.hand.map((card) => ({ ...card })),
        ...(best
          ? {
              match: {
                playerId,
                handName: best.name,
                points: best.points,
                strength: best.strength,
              },
            }
          : {}),
      },
    ],
  };
}

/** Validate and consume exactly one declaration; an incorrect selection costs one point. */
export function submitSingDeclaration(
  state: GameState,
  playerId: string,
  claim: SingFamily | null,
): GameState {
  if (!state.singDeal) return state;
  const deal = declareSing(state, state.singDeal, playerId, claim);
  if (deal === state.singDeal) return state;
  const next = { ...state, singDeal: deal };
  const entry = deal.declarations.find((entry) => entry.playerId === playerId)!;
  return entry.declared && !entry.match
    ? deductPoints(next, playerId, 1, {
        reason: "sing-penalty",
        source: "hand",
        detail: "Incorrect Sing declaration",
      })
    : next;
}

/** Settle once, only after every hand is empty; incorrect declarations are ineligible. */
export function settleSingDeal(state: GameState, deal: SingDeal) {
  if (
    deal.settled ||
    state.phase === "gameOver" ||
    !state.players.length ||
    state.players.some((player) => player.hand.length > 0) ||
    !state.players.every((player) =>
      deal.declarations.some((entry) => entry.playerId === player.id),
    )
  )
    return { state, deal };
  const matches = deal.declarations.flatMap((entry) => (entry.match ? [entry.match] : []));
  const instant = state.config.threeOfAKindWinsGame
    ? matches.filter((match) => match.handName === "Three of a Kind")
    : [];
  const winner = selectWinningSing(state, instant.length ? instant : matches);
  let next = state;
  if (winner) {
    const declaration = deal.declarations.find((entry) => entry.playerId === winner.playerId)!;
    next = awardPoints(state, winner.playerId, winner.points, {
      reason: "sing",
      source: "hand",
      detail: winner.handName,
      sourceCards: declaration.cards.map(toCardKey),
    });
    if (state.config.threeOfAKindWinsGame && winner.handName === "Three of a Kind") {
      next = {
        ...next,
        phase: "gameOver",
        winner: String(state.players.find((player) => player.id === winner.playerId)!.team),
      };
    } else {
      next = checkGameOver(next, state.config.targetPoints);
    }
  }
  return { state: next, deal: { ...deal, settled: true } };
}
