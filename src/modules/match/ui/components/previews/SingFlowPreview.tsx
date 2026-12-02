import { useMemo, useState } from "react";

import table from "@/assets/lobby/tavern-match/table-landscape.webp";
import { ActionButton, SelectField, PreviewLayout, type PreviewLayoutProps } from "@/components";
import type { GameMode } from "@/domain/entities/GameState";
import { useReducedMotion } from "@/infrastructure/ui/hooks/useGamePreferences";

import type { MatchMotion } from "../../../application/localMatch";
import {
  singFlowExamples,
  singFlowPreview,
  type SingFlowExample,
  type SingFlowWinner,
} from "../../../application/singFlowPreview";
import { PlayableBoard } from "../board/PlayableBoard";
import { useLocalMatch } from "../flow/useLocalMatch";

function Flow({
  mode,
  example,
  winner,
  controls,
  playback,
  information,
  renderLayout,
}: {
  mode: GameMode;
  example: SingFlowExample;
  winner: SingFlowWinner;
  controls: React.ReactNode;
  playback: React.ReactNode;
  information: React.ReactNode;
} & PreviewLayoutProps) {
  const initial = useMemo(() => singFlowPreview(mode, example, winner), [mode, example, winner]);
  const reduced = useReducedMotion();
  const [busy, setBusy] = useState(false);
  const match = useLocalMatch(mode, true, false, reduced, busy, initial);
  const [delivered, setDelivered] = useState<MatchMotion>();
  if (
    match.frame?.motion &&
    match.frame.motion !== delivered &&
    (match.frame.motion.kind === "sing-declaration" || match.frame.motion.kind === "sing-result")
  )
    setDelivered(match.frame.motion);
  if (!match.frame) return null;
  return (
    <PreviewLayout
      renderLayout={renderLayout}
      controls={controls}
      information={information}
      stage={
        <div
          data-sing-flow-preview
          className="[container-type:size] relative isolate h-[clamp(20rem,58dvh,40rem)] overflow-hidden rounded-md border bg-background"
        >
          <img src={table} alt="" className="absolute inset-0 size-full object-fill" />
          <PlayableBoard
            mode={mode}
            title="Sing flow preview"
            player={{ name: "You" }}
            frame={match.frame}
            act={match.act}
            completeMotion={match.completeMotion}
            reducedMotion={reduced}
            returning={false}
            paused={busy}
            bonusFeedbackBusy={setBusy}
            close={() => {}}
            leaveControl={null}
          />
        </div>
      }
      playback={
        <div className="flex flex-wrap gap-2">
          {playback}
          <ActionButton
            tone="outline"
            disabled={!delivered || !!match.frame.motion || busy}
            onClick={() => match.act((state) => [{ state, motion: delivered }, { state }])}
          >
            Deliver duplicate event
          </ActionButton>
          <ActionButton
            tone="outline"
            disabled={!!match.frame.motion || busy}
            onClick={() => match.act((state) => [{ state, snapshot: true }])}
          >
            Reconnect snapshot
          </ActionButton>
        </div>
      }
    />
  );
}

export function SingFlowPreview({ renderLayout }: PreviewLayoutProps = {}) {
  const [mode, setMode] = useState<GameMode>("1vs1");
  const [example, setExample] = useState<SingFlowExample>("normal");
  const [winner, setWinner] = useState<SingFlowWinner>("local");
  const [revision, setRevision] = useState(0);
  return (
    <Flow
      key={`${mode}:${example}:${winner}:${revision}`}
      mode={mode}
      example={example}
      winner={winner}
      renderLayout={renderLayout}
      controls={
        <div className="grid gap-4">
          <label className="grid gap-1 text-xs text-muted-foreground">
            Match format
            <SelectField
              value={mode}
              triggerProps={{ "aria-label": "Match format" }}
              options={[
                { value: "1vs1", label: "Duel" },
                { value: "1vs2", label: "Free-for-all" },
                { value: "2vs2", label: "Teams" },
              ]}
              onValueChange={(value) => {
                if (value) setMode(value as GameMode);
              }}
            />
          </label>
          <label className="grid gap-1 text-xs text-muted-foreground">
            Deal example
            <SelectField
              value={example}
              triggerProps={{ "aria-label": "Deal example" }}
              options={Object.entries(singFlowExamples).map(([value, label]) => ({ value, label }))}
              onValueChange={(value) => {
                if (value) setExample(value as SingFlowExample);
              }}
            />
          </label>
          <label className="grid gap-1 text-xs text-muted-foreground">
            Winning seat
            <SelectField
              value={winner}
              triggerProps={{ "aria-label": "Winning seat", disabled: example === "none" }}
              options={[
                { value: "local", label: "You" },
                { value: "opponent", label: "First opponent" },
              ]}
              onValueChange={(value) => {
                if (value) setWinner(value as SingFlowWinner);
              }}
            />
          </label>
        </div>
      }
      playback={
        <ActionButton tone="outline" onClick={() => setRevision((value) => value + 1)}>
          Reset deal
        </ActionButton>
      }
      information={
        <p className="text-sm text-muted-foreground">
          Declare before your first card. Play all three cards to resolve the winning Sing. This
          preview uses the live match flow; its high target keeps ordinary capture points from
          ending the example early. Your own Sing animations are hidden; choose the first opponent
          to inspect their artwork.
        </p>
      }
    />
  );
}
