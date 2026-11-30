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
