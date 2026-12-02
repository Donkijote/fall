import type { CardKey } from "@/domain/entities/Card";
import type { GameState, ScoreAward } from "@/domain/entities/GameState";
import { HANDS } from "@/domain/rules/hands";
import type { SingDeclaration } from "@/domain/services/singDeclarations";

/** Public families intentionally collapse every ranked Pair. No score metadata. */
export const singFamilies = {
  "Big House": "big-house",
  "Small House": "small-house",
  Register: "register",
  Watchtower: "watchtower",
  Patrol: "patrol",
  Pair: "pair",
  "Pair of 10": "pair",
  "Pair of 11": "pair",
  "Pair of 12": "pair",
  "Three of a Kind": "three-of-a-kind",
} as const;

export type SingFamily = (typeof singFamilies)[keyof typeof singFamilies];
export type SingDeclarationEvent = {
  id: string;
  dealId: string;
  player: string;
  family: SingFamily;
};

export function singFamily(name: string): SingFamily | undefined {
  return Object.hasOwn(singFamilies, name)
    ? singFamilies[name as keyof typeof singFamilies]
    : undefined;
}

/** Construct an allowlisted payload; do not spread the private declaration. */
export function publicSingDeclaration(
  dealId: string,
  declaration: SingDeclaration,
): SingDeclarationEvent | undefined {
  const family = declaration.match && singFamily(declaration.match.handName);
  if (!declaration.declared || !family) return undefined;
  return {
    id: `${dealId}:declare:${declaration.playerId}`,
    dealId,
    player: declaration.playerId,
    family,
  };
}

/** Revealed only after empty-hand settlement. Cards/points come from its award. */
export type SingResolutionEvent = {
  id: string;
  dealId: string;
  player: string;
  side: string;
  family: SingFamily;
  name: string;
  cards: CardKey[];
  points: number;
  mandatory: boolean;
  matchWinning: boolean;
};

export function resolvedSingEvent(
  state: GameState,
  dealId: string,
  award: ScoreAward,
): SingResolutionEvent | undefined {
  if (!state.players.length || state.players.some((player) => player.hand.length)) return;
  const family = award.detail && singFamily(award.detail);
  const hand = HANDS.find((hand) => hand.name === award.detail);
  if (!family || !hand || award.reason !== "sing" || award.sourceCards?.length !== 3) return;
  return {
    id: `${dealId}:resolve`,
    dealId,
    player: award.player,
    side: award.side,
    family,
    name: hand.name,
    cards: [...award.sourceCards],
    points: award.amount,
    mandatory: hand.mandatory,
    matchWinning: state.phase === "gameOver" && state.winner === award.side,
  };
}
