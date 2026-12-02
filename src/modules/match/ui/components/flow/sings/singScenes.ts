import { BigHouseReveal, bigHouseArtwork } from "./BigHouseReveal";
import { KindCounters, kindCountersArtwork } from "./KindCounters";
import { KindHeraldry, kindHeraldryArtwork } from "./KindHeraldry";
import { PairScroll, pairScrollArtwork } from "./PairScroll";
import { PatrolMarch, patrolArtwork } from "./PatrolMarch";
import { RegisterBoard, registerArtwork } from "./RegisterBoard";
import { SmallHouseReveal, smallHouseArtwork } from "./SmallHouseReveal";
import { WatchtowerReveal, watchtowerArtwork } from "./WatchtowerReveal";

export const singScenes = {
  "three-of-a-kind": {
    name: "Three of a Kind",
    Scene: KindCounters,
    artwork: kindCountersArtwork,
    aspectRatio: 4 / 3,
    maxWidth: 360,
  },
  "three-of-a-kind-match": {
    name: "Three of a Kind",
    Scene: KindHeraldry,
    artwork: kindHeraldryArtwork,
    aspectRatio: 0.8,
    maxWidth: 320,
  },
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

export type SingSceneFamily = keyof typeof singScenes;
