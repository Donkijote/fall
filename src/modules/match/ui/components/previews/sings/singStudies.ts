import { PairScroll, pairScrollArtwork } from "../../flow/sings/PairScroll";
import { PatrolMarch, patrolArtwork } from "../../flow/sings/PatrolMarch";
import { WatchtowerReveal, watchtowerArtwork } from "../../flow/sings/WatchtowerReveal";

export const singStudies = {
  pair: {
    name: "Pair",
    Scene: PairScroll,
    artwork: pairScrollArtwork,
    aspectRatio: 0.8,
    maxWidth: 304,
  },
  patrol: {
    name: "Patrol",
    Scene: PatrolMarch,
    artwork: patrolArtwork,
    aspectRatio: 4 / 3,
    maxWidth: 360,
  },
  watchtower: {
    name: "Watchtower",
    Scene: WatchtowerReveal,
    artwork: watchtowerArtwork,
    aspectRatio: 0.8,
    maxWidth: 304,
  },
} as const;

export type SingStudyFamily = keyof typeof singStudies;
