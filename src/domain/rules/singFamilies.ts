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
export function singFamily(name: string): SingFamily | undefined {
  return Object.hasOwn(singFamilies, name)
    ? singFamilies[name as keyof typeof singFamilies]
    : undefined;
}

const familyIds = new Set<string>(Object.values(singFamilies));
export function isSingFamily(value: unknown): value is SingFamily {
  return typeof value === "string" && familyIds.has(value);
}
