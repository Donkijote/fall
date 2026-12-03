import { useState } from "react";

import { SelectField, type PreviewLayoutProps } from "@/components";

import { CounterAudioProvider } from "../flow/sings/CounterAudioProvider";
import { SingStudyPreview } from "./sings/SingStudyPreview";

export function ThreeOfAKindSingPreview({ renderLayout }: PreviewLayoutProps = {}) {
  const [value, setValue] = useState("points");
  return (
    <CounterAudioProvider>
      <SingStudyPreview
        renderLayout={renderLayout}
        key={value}
        family={value === "match" ? "three-of-a-kind-match" : "three-of-a-kind"}
        controls={
          <label className="grid gap-1 text-xs text-muted-foreground">
            Combination value
            <SelectField
              value={value}
              options={[
                { value: "points", label: "Five points" },
                { value: "match", label: "Match-winning value" },
              ]}
              triggerProps={{ "aria-label": "Combination value" }}
              onValueChange={(next) => {
                if (next) setValue(next);
              }}
            />
          </label>
        }
      />
    </CounterAudioProvider>
  );
}
