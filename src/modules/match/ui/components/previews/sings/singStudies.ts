import { BigHouseReveal, bigHouseArtwork } from "../../flow/sings/BigHouseReveal";
import { PairScroll, pairScrollArtwork } from "../../flow/sings/PairScroll";
import { PatrolMarch, patrolArtwork } from "../../flow/sings/PatrolMarch";
import { RegisterBoard, registerArtwork } from "../../flow/sings/RegisterBoard";
import { SmallHouseReveal, smallHouseArtwork } from "../../flow/sings/SmallHouseReveal";
import { WatchtowerReveal, watchtowerArtwork } from "../../flow/sings/WatchtowerReveal";

export const singStudies = {
  "small-house": {
    name: "Small House",
    Scene: SmallHouseReveal,
    artwork: smallHouseArtwork,
    aspectRatio: 4 / 3,
    maxWidth: 400,
  },
  "big-house": {
    name: "Big House",
    Scene: BigHouseReveal,
    artwork: bigHouseArtwork,
    aspectRatio: 4 / 3,
    maxWidth: 400,
  },
  register: {
    name: "Register",
    Scene: RegisterBoard,
    artwork: registerArtwork,
    aspectRatio: 4 / 3,
    maxWidth: 360,
  },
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
