import type { Card, CardKey } from "@/domain/entities/Card";
import type {
  DealOrder,
  GameMode,
  GameState,
  ScoreAward,
  TablePattern,
} from "@/domain/entities/GameState";
import { toCardKey } from "@/domain/helpers/card";
import { singFamily, type SingFamily } from "@/domain/rules/singFamilies";
import { dealRound } from "@/domain/services/deal";
import { dealerCardSelection, setUpDealerSelection } from "@/domain/services/dealer";
import { createMatchState, rotateDealer } from "@/domain/services/matchSetup";
import {
  analyzePlay,
  finalizeAfterPlay,
  finishDeal,
  removeCardsFromHand,
  updateTableAndHandCards,
} from "@/domain/services/moves";
import { bestHand, orderFromDealerRight } from "@/domain/services/resolveHands";
import { applyCountingRule, checkGameOver, getCountingGroups } from "@/domain/services/scoring";
import {
  beginSingDeal,
  submitSingDeclaration,
  needsSingDeclaration,
  settleSingDeal,
} from "@/domain/services/singDeclarations";

import {
  publicSingDeclaration,
  resolvedSingEvent,
  type SingDeclarationEvent,
  type SingResolutionEvent,
} from "./singPresentation";

export const localPlayerId = "local";

export type MatchMotion =
  | { kind: "sing-declaration"; event: SingDeclarationEvent; matchValue: boolean }
  | { kind: "sing-result"; event: SingResolutionEvent }
  | {
      kind: "deal";
      cards: CardKey[];
      dealer: string;
      openingTable?: { cards: CardKey[]; award?: ScoreAward };
    }
  | { kind: "play"; card: CardKey; player: string }
  | {
      kind: "collect";
      capture: "fall" | "card" | "cascade";
      card: CardKey;
      targets: CardKey[];
      player: string;
    }
  | { kind: "collect"; capture: "sweep"; targets: CardKey[]; player: string }
  | {
      kind: "count";
      groups: ReturnType<typeof getCountingGroups>;
      piles: { player: string; side: number; cards: Card[] }[];
    };

export type MatchFrame = {
  state: GameState;
  motion?: MatchMotion;
  snapshot?: boolean;
  /** Settlement metadata for the authority stream; never an illustration replay. */
  singResolution?: SingResolutionEvent;
};

export function startMatch(mode: GameMode): MatchFrame[] {
  let state: GameState = {
    ...setUpDealerSelection(createMatchState(localPlayerId, mode)),
    phase: "chooseDealer",
  };
  // Local seats draw blindly. Use the same draw and tie-break rules as a regular match.
  while (state.phase === "chooseDealer") {
    const available = state.table.filter(
      (card) => !state.dealerSelection!.pickedKeys.has(toCardKey(card)),
    );
    state = dealerCardSelection(state, toCardKey(available[0]));
  }
  return [{ state }];
}

function dealFrames(state: GameState, table: Card[] = [], award?: ScoreAward): MatchFrame[] {
  const orderedHands = orderFromDealerRight(state).map(
    (id) => state.players.find((player) => player.id === id)!.hand,
  );
  const hands = Array.from({ length: state.config.handSize }, (_, index) =>
    orderedHands.flatMap((hand) => (hand[index] ? [hand[index]] : [])),
  ).flat();
  const cards = (
    state.config.dealOrder === "playersThenTable" ? [...hands, ...table] : [...table, ...hands]
  ).map(toCardKey);
  const announced = beginSingDeal(state);
  return [
    {
      state,
      motion: {
        kind: "deal",
        cards,
        dealer: state.dealer,
        ...(table.length ? { openingTable: { cards: table.map(toCardKey), award } } : {}),
      },
    },
    { state: { ...announced, phase: announced.phase === "gameOver" ? "gameOver" : "play" } },
  ];
}

export function openDeal(
  state: GameState,
  dealOrder: DealOrder,
  tablePattern: TablePattern,
): MatchFrame[] {
  if (state.phase !== "dealerChoice") return [];
  const dealt = dealRound(state, { dealOrder, tablePattern, isDealerFirstDeal: true });
  const award = dealt.scoreAwards
    ?.slice(state.scoreAwards?.length ?? 0)
    .find((award) => award.reason === "opening");
  return dealFrames(dealt, dealt.table, award);
}

export function playMatchCard(state: GameState, player: string, card: Card): MatchFrame[] {
  if (state.phase !== "play" || needsSingDeclaration(state, player)) return [];
  const analysis = analyzePlay(state, player, card);
  if (!analysis.ok) return [];
  const plan = analysis.capturePlan;
  const played = {
    ...removeCardsFromHand(state, player, card),
    table: [...state.table, card],
  };
  const cardKey = toCardKey(card);
  const frames: MatchFrame[] = [
    {
      state,
      motion:
        plan.kind === "none"
          ? { kind: "play", card: cardKey, player }
          : {
              kind: "collect",
              capture: analysis.isFall ? "fall" : plan.kind === "cascade" ? "cascade" : "card",
              card: cardKey,
              targets: plan.targets.map(toCardKey),
              player,
            },
    },
  ];
  const captured =
    plan.kind === "none" ? played : updateTableAndHandCards(played, player, card, plan);

  let next = finalizeAfterPlay(captured, player, card, analysis.isFall, !!state.singDeal);
  if (state.singDeal && next.players.every((player) => !player.hand.length)) {
    const before = next.scoreAwards?.length ?? 0;
    const settled = settleSingDeal(next, state.singDeal);
    next = { ...settled.state, singDeal: settled.deal };
    if (next.phase !== "gameOver") next = checkGameOver(next, state.config.targetPoints);
    const award = next.scoreAwards?.slice(before).find((award) => award.reason === "sing");
    const event = award && resolvedSingEvent(next, state.singDeal.id, award);
    // Award directly after the final card. The declaration already showed the art.
    // Keep resolution metadata separate from playback and preserve the points gate.
    frames.push({ state: next, ...(event ? { singResolution: event } : {}) });
    if (next.phase === "gameOver") return frames;
    const advanced = finishDeal(next);
    if (advanced.phase === "announceSings") return [...frames, ...dealFrames(advanced)];
    if (next.table.length)
      frames.push({
        state: next,
        motion: {
          kind: "collect",
          capture: "sweep",
          targets: next.table.map(toCardKey),
          player: next.lastCaptureBy ?? next.dealer,
        },
      });
    return [...frames, { state: advanced }];
  }
  if (next.phase === "announceSings") return [...frames, ...dealFrames(next)];
  if (next.phase === "roundEnd" && captured.table.length)
    frames.push({
      state: captured,
      motion: {
        kind: "collect",
        capture: "sweep",
        targets: captured.table.map(toCardKey),
        player: captured.lastCaptureBy ?? captured.dealer,
      },
    });
  return [...frames, { state: next }];
}

/** A yes/no declaration is required on the player's turn before their first card. */
export function declareMatchSing(
  state: GameState,
  player: string,
  claim: SingFamily | null,
): MatchFrame[] {
  if (!needsSingDeclaration(state, player) || !state.singDeal) return [];
  const next = submitSingDeclaration(state, player, claim);
  if (next === state) return [];
  const deal = next.singDeal!;
  const declaration = deal.declarations.find((entry) => entry.playerId === player)!;
  const event = publicSingDeclaration(deal.id, declaration);
  return event
    ? [
        {
          state: next,
          motion: {
            kind: "sing-declaration",
            event,
            matchValue: state.config.threeOfAKindWinsGame && event.family === "three-of-a-kind",
          },
        },
        { state: next },
      ]
    : [{ state: next }];
}

export function countRound(state: GameState): MatchFrame[] {
  if (state.phase !== "roundEnd") return [];
  const scored = applyCountingRule(state);
  return [
    {
      state,
      motion: {
        kind: "count",
        groups: getCountingGroups(state),
        piles: state.players.map(({ id, team, collected }) => ({
          player: id,
          side: team,
          cards: collected,
        })),
      },
    },
    { state: scored.phase === "gameOver" ? scored : rotateDealer(scored) },
  ];
}

export function simulateTurn(state: GameState): MatchFrame[] {
  if (state.phase === "dealerChoice" && state.dealer !== localPlayerId) {
    return openDeal(
      state,
      Math.random() < 0.5 ? "playersThenTable" : "tableThenPlayers",
      Math.random() < 0.5 ? "inc" : "dec",
    );
  }
  if (state.phase === "roundEnd") return countRound(state);
  if (state.phase !== "play" || state.currentPlayer === localPlayerId) return [];
  const player = state.players.find(({ id }) => id === state.currentPlayer);
  if (!player?.hand.length) return [];
  if (needsSingDeclaration(state, player.id)) {
    const hand = bestHand(player.hand, state.config.allowOptional);
    return declareMatchSing(state, player.id, hand ? singFamily(hand.name)! : null);
  }
  const card = player.hand[Math.floor(Math.random() * player.hand.length)];
  return playMatchCard(state, player.id, card);
}
