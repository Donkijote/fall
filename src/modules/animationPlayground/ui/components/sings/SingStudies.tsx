import { useSearchParams } from "react-router";

import { type PreviewSlots } from "@/components";
import {
  PairSingPreview,
  PatrolSingPreview,
  WatchtowerSingPreview,
  RegisterSingPreview,
  BigHouseSingPreview,
  SmallHouseSingPreview,
  ThreeOfAKindSingPreview,
  SingFlowPreview,
} from "@/modules/match";

import { singStudyOrder } from "../../../application/catalog";
import { StudyWorkspace } from "../layout/StudyWorkspace";
import { CatalogLink } from "../navigation/CatalogLink";

const studies = {
  "three-of-a-kind": {
    name: "Three of a Kind",
    Preview: ThreeOfAKindSingPreview,
    description:
      "Choose five points for matching wooden counters that roll upright, spin, settle and gather into a centered pile, or match-winning value for shields, unfurling standards and a laurel flourish. Both declare the Sing; awards resolve at the end of the deal.",
  },
  "small-house": {
    name: "Small House",
    Preview: SmallHouseSingPreview,
    description:
      "The lodge shutters open to reveal two knights at their windows. Warm light fills the rooms and chimney smoke drifts upward. The shutters close before the lodge fades downward, with smoke moving through its final fade.",
  },
  "big-house": {
    name: "Big House",
    Preview: BigHouseSingPreview,
    description:
      "The manor doors open to reveal two kings standing within. Their cloaks stir, warm light fills the doorway and the Ace crest catches a highlight. The doors close before the house fades downward.",
  },
  register: {
    name: "Register",
    Preview: RegisterSingPreview,
    description:
      "The 12, 11 and Ace plaques slide into a royal register. Three wax seals mark their entries before the plaques withdraw and the board descends and fades away.",
  },
  pair: {
    name: "Pair",
    Preview: PairSingPreview,
    description:
      "A parchment scroll opens beside the active player. Two companions emerge from its edges and meet face to face before the scroll rolls closed.",
  },
  patrol: {
    name: "Patrol",
    Preview: PatrolSingPreview,
    description:
      "Three guards pass along a cobbled path at a steady pace. The title and ground fade away softly behind them.",
  },
  watchtower: {
    name: "Watchtower",
    Preview: WatchtowerSingPreview,
    description:
      "A stone tower emerges through low mist. Its lookout lantern sweeps the scene, a pennant stirs, and the tower recedes into the mist.",
  },
};
const choices = singStudyOrder.filter((choice) => choice !== "live-flow");

export function SingStudies() {
  const [params] = useSearchParams();
  const requested = params.get("sing");
  const selected =
    requested === "live-flow" || (requested && Object.hasOwn(studies, requested))
      ? (requested as keyof typeof studies | "live-flow")
      : "pair";
  const live = selected === "live-flow";
  const study = live ? undefined : studies[selected];
  const catalog = (
    <>
      {choices.map((choice) => (
        <CatalogLink parameter="sing" key={choice} value={choice} selected={selected === choice}>
          {studies[choice].name}
        </CatalogLink>
      ))}
      <CatalogLink parameter="sing" value="live-flow" selected={live}>
        Open live flow
      </CatalogLink>
    </>
  );
  const renderLayout = (slots: PreviewSlots) => (
    <StudyWorkspace
      {...slots}
      catalog={catalog}
      title={study ? `${study.name} declaration` : "Live declaration and deal settlement"}
      description={study?.description}
    />
  );
  if (!study) return <SingFlowPreview renderLayout={renderLayout} />;
  const Preview = study.Preview;
  return <Preview key={selected} renderLayout={renderLayout} />;
}
