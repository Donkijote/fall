import { useState } from "react";

import { ActionButton } from "@/components";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
const choices = [
  "pair",
  "patrol",
  "watchtower",
  "register",
  "big-house",
  "small-house",
  "three-of-a-kind",
] as const;

export function SingStudies() {
  const [flow, setFlow] = useState(false);
  const [selected, setSelected] = useState<keyof typeof studies>("pair");
  const { name, description, Preview } = studies[selected];
  return (
    <>
      <Card>
        <CardHeader>
          <div role="group" aria-label="Sing studies" className="mb-2 flex flex-wrap gap-2">
            {choices.map((choice) => (
              <ActionButton
                key={choice}
                tone={selected === choice ? "primary" : "outline"}
                aria-pressed={selected === choice}
                onClick={() => setSelected(choice)}
              >
                {studies[choice].name}
              </ActionButton>
            ))}
          </div>
          <CardTitle className="title-type font-normal">
            <h2>{name} declaration</h2>
          </CardTitle>
          <p className="text-sm text-muted-foreground">{description}</p>
        </CardHeader>
        <CardContent>
          <Preview key={selected} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="font-normal">Live declaration and deal settlement</CardTitle>
          <p className="text-sm text-muted-foreground">
            Play through declarations, end-of-deal awards and the match-winning handoff.
          </p>
          <ActionButton tone="outline" onClick={() => setFlow((value) => !value)}>
            {flow ? "Close live flow" : "Open live flow"}
          </ActionButton>
        </CardHeader>
        {flow && (
          <CardContent>
            <SingFlowPreview />
          </CardContent>
        )}
      </Card>
    </>
  );
}
