import { ActionButton, BrassCheckbox, SelectField, TextInput } from "@/components";
import { Label } from "@/components/ui/label";
import { RULES } from "@/domain/constants/rules";
import type { GameMode } from "@/domain/entities/GameState";

import type { PlaygroundExperiment } from "../../../application/catalog";
import type { CardDropEffect, Study } from "../../../application/lab";

export type Settings = {
  speed: number;
  ease: string;
  rate: number;
  dpr: number;
  perf: boolean;
  effect: CardDropEffect;
  countMode: GameMode;
  countTotal: number;
  countQuota: number;
};
export const defaults: Settings = {
  speed: 1,
  ease: "original",
  rate: 110,
  dpr: 2,
  perf: false,
  effect: "plain",
  countMode: "2vs2",
  countTotal: 26,
  countQuota: RULES.modeQuotas.duel.quota,
};

export function LabControls({
  settings,
  study,
  selected,
  updateSettings,
}: {
  settings: Settings;
  study: Study;
  selected: PlaygroundExperiment;
  updateSettings: (patch: Partial<Settings>) => void;
}) {
  return (
    <div className="grid gap-4">
      <p className="text-xs text-muted-foreground">Changes restart the current preview.</p>
      <NumericControl
        label="Timeline speed"
        value={settings.speed}
        min={0.25}
        max={2}
        step={0.25}
        change={(speed) => updateSettings({ speed })}
      />
      <Choice
        label="Motion easing"
        value={settings.ease}
        choices={[
          ["original", "Original choreography"],
          ["none", "Linear"],
          ["power2.inOut", "Smooth"],
          ["back.out", "Overshoot"],
        ]}
        change={(ease) => updateSettings({ ease })}
      />
      <p className="text-xs text-muted-foreground">
        Speed adjusts animation timing. Easing adjusts flips, deck motion, deals and plays. Impact
        curves and physics keep their original motion.
      </p>
      {study === "card" && (
        <NumericControl
          label="Embers per second"
          value={settings.rate}
          min={10}
          max={350}
          step={5}
          change={(rate) => updateSettings({ rate })}
        />
      )}
      {study === "table" && selected === "count-cards" && (
        <>
          <Choice
            label="Counting format"
            value={settings.countMode}
            choices={[
              ["1vs1", "Duel"],
              ["1vs2", "Free-for-all"],
              ["2vs2", "Teams"],
            ]}
            change={(countMode) => updateSettings({ countMode: countMode as GameMode })}
          />
          <NumericControl
            label="Captured cards"
            value={settings.countTotal}
            min={0}
            max={40}
            step={1}
            change={(countTotal) => updateSettings({ countTotal: Math.round(countTotal) })}
          />
          <Choice
            label="Counting quota"
            value={String(settings.countQuota)}
            choices={[
              [String(RULES.modeQuotas.duel.quota), "20 · Duel / team"],
              [String(RULES.modeQuotas.ffa3.quota), "12 · Three players"],
              [String(RULES.modeQuotas.ffa3.dealerQuota), "13 · Three-player dealer"],
            ]}
            change={(quota) => updateSettings({ countQuota: Number(quota) })}
          />
        </>
      )}
      {study === "table" && selected === "fall-capture" && (
        <Choice
          label="Capture impact"
          value={settings.effect}
          choices={[
            ["plain", "Card drop"],
            ["ice", "Ice shatter"],
            ["heat", "Heat transfer"],
            ["flame", "Flame impact"],
          ]}
          change={(effect) => updateSettings({ effect: effect as CardDropEffect })}
        />
      )}
      <NumericControl
        label="Pixel ratio cap"
        value={settings.dpr}
        min={1}
        max={3}
        step={0.25}
        change={(dpr) => updateSettings({ dpr })}
      />
      <Label className="flex items-center gap-2">
        <BrassCheckbox
          checked={settings.perf}
          onCheckedChange={(perf) => updateSettings({ perf })}
        />{" "}
        Performance HUD
      </Label>
      <ActionButton tone="outline" className="w-full" onClick={() => updateSettings(defaults)}>
        Restore defaults
      </ActionButton>
    </div>
  );
}

function NumericControl({
  label,
  value,
  min,
  max,
  step,
  change,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  change: (value: number) => void;
}) {
  return (
    <Label className="grid gap-2">
      {label}
      <TextInput
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => {
          const next = event.target.valueAsNumber;
          if (Number.isFinite(next) && next >= min && next <= max) change(next);
        }}
      />
    </Label>
  );
}

function Choice({
  label,
  value,
  choices,
  change,
}: {
  label: string;
  value: string;
  choices: string[][];
  change: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <SelectField
        value={value}
        options={choices.map(([key, text]) => ({ value: key, label: text }))}
        onValueChange={(next) => {
          if (next) change(next);
        }}
        triggerProps={{ "aria-label": label, className: "w-full" }}
      />
    </div>
  );
}
