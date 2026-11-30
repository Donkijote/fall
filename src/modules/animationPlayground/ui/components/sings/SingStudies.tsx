import { useState } from "react";

import { ActionButton } from "@/components";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PairSingPreview, PatrolSingPreview, WatchtowerSingPreview } from "@/modules/match";

const studies = {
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
const choices = ["pair", "patrol", "watchtower"] as const;

export function SingStudies() {
  const [selected, setSelected] = useState<keyof typeof studies>("pair");
  const { name, description, Preview } = studies[selected];
  return (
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
  );
}
