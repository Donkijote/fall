import { useState } from "react";

import { ActionButton } from "@/components";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PairSingPreview, PatrolSingPreview } from "@/modules/match";

export function SingStudies() {
  const [selected, setSelected] = useState<"pair" | "patrol">("pair");
  return (
    <Card>
      <CardHeader>
        <div role="group" aria-label="Sing studies" className="mb-2 flex flex-wrap gap-2">
          <ActionButton
            tone={selected === "pair" ? "primary" : "outline"}
            aria-pressed={selected === "pair"}
            onClick={() => setSelected("pair")}
          >
            Pair
          </ActionButton>
          <ActionButton
            tone={selected === "patrol" ? "primary" : "outline"}
            aria-pressed={selected === "patrol"}
            onClick={() => setSelected("patrol")}
          >
            Patrol
          </ActionButton>
        </div>
        <CardTitle className="title-type font-normal">
          <h2>{selected === "pair" ? "Pair declaration" : "Patrol declaration"}</h2>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {selected === "pair"
            ? "A parchment scroll opens beside the active player. Two companions emerge from its edges and meet face to face before the scroll rolls closed."
            : "Three guards march along a cobbled path beside the active player, with staggered steps, swaying cloaks and light dust."}
        </p>
      </CardHeader>
      <CardContent>{selected === "pair" ? <PairSingPreview /> : <PatrolSingPreview />}</CardContent>
    </Card>
  );
}
