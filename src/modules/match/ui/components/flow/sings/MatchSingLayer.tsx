import { useRef, type RefObject } from "react";

import type { MatchFrame } from "../../../../application/localMatch";
import { CounterAudioProvider } from "./CounterAudioProvider";
import { LiveSingPlayback } from "./LiveSingPlayback";

export function MatchSingLayer({
  board,
  frame,
  reducedMotion,
  returning,
  complete,
  sideName,
  playerName,
}: {
  board: RefObject<HTMLDivElement | null>;
  frame: MatchFrame;
  reducedMotion: boolean;
  returning: boolean;
  complete: () => void;
  sideName: (side: string) => string;
  playerName?: (player: string) => string;
}) {
  const seen = useRef(new Set<string>());
  const motion = frame.motion;
  const sing =
    motion?.kind === "sing-declaration" || motion?.kind === "sing-result" ? motion : undefined;
  // This is viewer-specific presentation, never a change to the shared event or award.
  // Settlement notifications never replay art, including legacy result deliveries.
  // Own declarations also hand straight back to play without artwork or audio.
  if (
    sing &&
    (frame.snapshot || sing.kind === "sing-result" || sing.event.player === frame.state.mainPlayer)
  ) {
    seen.current.add(sing.event.id);
  }
  return (
    <CounterAudioProvider>
      {!returning && sing && (
        <LiveSingPlayback
          key={sing.event.id}
          board={board}
          motion={sing}
          reducedMotion={reducedMotion}
          complete={complete}
          winner={
            sing.kind === "sing-result"
              ? frame.state.scores.type === "team" && playerName
                ? `${playerName(sing.event.player)} · ${sideName(sing.event.side)}`
                : sideName(sing.event.side)
              : ""
          }
          seen={seen.current}
        />
      )}
    </CounterAudioProvider>
  );
}
