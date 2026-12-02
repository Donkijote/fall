import type { SingFamily } from "../rules/singFamilies";
import type { Card } from "./Card";
export type SingMatch = {
  playerId: string;
  handName: string;
  points: number;
  strength: number;
};

/** Private authority state. Public clients receive allowlisted events instead. */
export type SingDeclaration = {
  playerId: string;
  declared: boolean;
  claimedFamily?: SingFamily;
  match?: SingMatch;
  cards: Card[];
};
export type SingDeal = {
  id: string;
  declarations: SingDeclaration[];
  settled: boolean;
};
