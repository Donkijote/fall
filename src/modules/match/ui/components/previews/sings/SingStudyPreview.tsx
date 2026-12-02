import type { ReactNode } from "react";
import { useState } from "react";

import {
  ActionButton,
  BrassCheckbox,
  SelectField,
  PreviewLayout,
  type PreviewLayoutProps,
} from "@/components";
import type { GameMode } from "@/domain/entities/GameState";
import { useReducedMotion } from "@/infrastructure/ui/hooks/useGamePreferences";

import { getMatchSeats } from "../../../../application/matchSeats";
import type { SingStudyFamily } from "./singStudies";
import { SingStudyStage } from "./SingStudyStage";

export function SingStudyPreview({
  family,
  renderLayout,
  controls,
}: { family: SingStudyFamily; controls?: ReactNode } & PreviewLayoutProps) {
  const preferredReduced = useReducedMotion();
  const [mode, setMode] = useState<GameMode>("1vs1");
  const [player, setPlayer] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [reduced, setReduced] = useState(false);
  const [run, setRun] = useState({ revision: 0, playing: false });
  function reset(playing = false) {
    setRun((current) => ({ revision: current.revision + 1, playing }));
  }
  return (
    <PreviewLayout
      renderLayout={renderLayout}
      controls={
        <div className="grid gap-4">
          {controls}
          <label className="grid gap-1 text-xs text-muted-foreground">
            Format
            <SelectField
              value={mode}
              options={[
                { value: "1vs1", label: "Duel" },
                { value: "1vs2", label: "Free-for-all" },
                { value: "2vs2", label: "Teams" },
              ]}
              triggerProps={{ "aria-label": "Format" }}
              onValueChange={(value) => {
                if (!value) return;
                setMode(value as GameMode);
                setPlayer(0);
                reset();
              }}
            />
          </label>
          <label className="grid gap-1 text-xs text-muted-foreground">
            Declaring seat
            <SelectField
              value={String(player)}
              options={getMatchSeats(mode).map((seat, index) => ({
                value: String(index),
                label: `${index === 0 ? "You" : `Player ${index + 1}`} · ${seat}`,
              }))}
              triggerProps={{ "aria-label": "Declaring seat" }}
              onValueChange={(value) => {
                if (value === null) return;
                setPlayer(Number(value));
                reset();
              }}
            />
          </label>
          <label className="grid gap-1 text-xs text-muted-foreground">
            Playback speed
            <SelectField
              value={String(speed)}
              options={[0.5, 1, 1.5].map((value) => ({ value: String(value), label: `${value}×` }))}
              triggerProps={{ "aria-label": "Playback speed" }}
              onValueChange={(value) => {
                if (!value) return;
                setSpeed(Number(value));
                reset();
              }}
            />
          </label>
          <label className="flex min-h-9 items-center gap-2 text-sm">
            <BrassCheckbox
              checked={reduced || preferredReduced}
              disabled={preferredReduced}
              onCheckedChange={(value) => {
                setReduced(value === true);
                reset();
              }}
            />
            Reduce motion
          </label>
        </div>
      }
      stage={
        <SingStudyStage
          family={family}
          key={run.revision}
          mode={mode}
          player={player}
          playing={run.playing}
          speed={speed}
          reducedMotion={reduced || preferredReduced}
        />
      }
      playback={
        <div className="flex flex-wrap gap-2">
          <ActionButton tone="primary" onClick={() => reset(true)}>
            Play / replay
          </ActionButton>
          <ActionButton tone="outline" onClick={() => reset()}>
            Reset scene
          </ActionButton>
        </div>
      }
    />
  );
}
