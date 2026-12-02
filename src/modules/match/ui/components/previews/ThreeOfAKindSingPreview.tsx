import { useState } from "react";

import { SelectField } from "@/components";

import { CounterAudioProvider } from "../flow/sings/CounterAudioProvider";
import { SingStudyPreview } from "./sings/SingStudyPreview";

export function ThreeOfAKindSingPreview() {
  const [value, setValue] = useState("points");
  return (
    <CounterAudioProvider>
      <div className="grid gap-4 [&_*]:transition-none">
        <label className="grid w-fit gap-1 text-xs text-muted-foreground">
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
        <SingStudyPreview
          key={value}
          family={value === "match" ? "three-of-a-kind-match" : "three-of-a-kind"}
        />
      </div>
    </CounterAudioProvider>
  );
}
