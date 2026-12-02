import { useEffect, useState } from "react";

import type { GameMode, GameState } from "@/domain/entities/GameState";

import { simulateTurn, startMatch, type MatchFrame } from "../../../application/localMatch";

export function useLocalMatch(
  mode: GameMode,
  ready: boolean,
  returning: boolean,
  reducedMotion: boolean,
  paused: boolean,
  initialFrames: MatchFrame[] = [],
  background = false,
) {
  const [frames, setFrames] = useState<MatchFrame[]>(initialFrames);
  const frame = frames[0];

  // Transitions already contain their authoritative final state. Drop only the
  // presentation intermediates; never rerun a move or award to finish playback.
  if (background && frame && (frames.length > 1 || frame.motion || !frame.snapshot)) {
    setFrames([{ state: frames.at(-1)!.state, snapshot: true }]);
  }

  useEffect(() => {
    if (ready && !returning) setFrames((current) => (current.length ? current : startMatch(mode)));
  }, [mode, ready, returning]);

  useEffect(() => {
    if (!frame || frame.motion || returning || paused) return;
    const timer = window.setTimeout(
      () => {
        if (frames.length > 1) {
          setFrames((current) => (current[0] === frame ? current.slice(1) : current));
          return;
        }
        const next = simulateTurn(frame.state);
        if (next.length)
          setFrames((current) =>
            current[0] !== frame
              ? current
              : background
                ? [{ state: next.at(-1)!.state, snapshot: true }]
                : next,
          );
      },
      reducedMotion ? 220 : 550,
    );
    return () => window.clearTimeout(timer);
  }, [frame, frames.length, returning, reducedMotion, paused, background]);

  function act(transition: (state: GameState) => MatchFrame[]) {
    if (!frame || frame.motion || returning || paused || background) return;
    setFrames((current) => {
      if (current[0] !== frame) return current;
      const next = transition(frame.state);
      return next.length ? next : current;
    });
  }

  function completeMotion() {
    setFrames((current) =>
      current[0] !== frame
        ? current
        : current.length > 1
          ? current.slice(1)
          : frame?.motion?.kind === "sing-declaration" || frame?.motion?.kind === "sing-result"
            ? [{ state: frame.state, snapshot: frame.snapshot }]
            : current,
    );
  }

  return { frame, act, completeMotion };
}
