import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from "react";

import { SceneBoundary } from "@/components/surfaces/SceneBoundary";

import type { MatchMotion } from "../../../../application/localMatch";
import { singScenes, type SingSceneFamily } from "./singScenes";
import { useLiveSingPlacement } from "./useLiveSingPlacement";

type SingMotion = Extract<MatchMotion, { kind: "sing-declaration" | "sing-result" }>;

/** One event owns preload, placement, its scene, completion and all cancellation. */
export function LiveSingPlayback({
  board,
  motion,
  reducedMotion,
  complete,
  winner,
  seen,
}: {
  board: RefObject<HTMLDivElement | null>;
  motion: SingMotion;
  reducedMotion: boolean;
  complete: () => void;
  winner: string;
  seen: Set<string>;
}) {
  const { event } = motion;
  const result = motion.kind === "sing-result";
  const matchValue = result
    ? event.family === "three-of-a-kind" && motion.event.matchWinning
    : motion.matchValue;
  const family: SingSceneFamily = matchValue ? "three-of-a-kind-match" : event.family;
  const study = singScenes[family];
  const Scene = study.Scene;
  const loaded = useRef(new Set<string>());
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const placement = useLiveSingPlacement(board, event.player, result, study);
  const callbacks = useRef(complete);
  callbacks.current = complete;
  const finished = useRef(false);
  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    seen.add(event.id);
    callbacks.current();
  }, [event.id, seen]);

  useLayoutEffect(() => {
    if (seen.has(event.id)) {
      finish();
      return;
    }
    // Bound a stalled network/renderer as well as a lost completion callback.
    const timer = window.setTimeout(finish, 16000);
    const loading = window.setTimeout(() => setFailed(true), 3500);
    if (ready) window.clearTimeout(loading);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(loading);
    };
  }, [event.id, ready, seen, finish]);

  useLayoutEffect(() => {
    if (!failed) return;
    const timer = window.setTimeout(finish, 2500);
    return () => window.clearTimeout(timer);
  }, [failed, finish]);

  if (seen.has(event.id)) return null;
  return (
    <div
      data-live-sing={event.id}
      data-sing-kind={motion.kind}
      className="pointer-events-none absolute inset-0 z-30"
    >
      <div aria-hidden="true" className="hidden">
        {study.artwork.map((src) => (
          <img
            key={src}
            src={src}
            alt=""
            onError={() => setFailed(true)}
            onLoad={() => {
              loaded.current.add(src);
              if (loaded.current.size === study.artwork.length) setReady(true);
            }}
          />
        ))}
      </div>
      <div data-live-sing-anchor className="absolute" style={placement}>
        {failed ? (
          <p className="text-center artwork-title">{study.name}</p>
        ) : ready && placement ? (
          <SceneBoundary onFailure={() => setFailed(true)}>
            <Scene speed={1} reducedMotion={reducedMotion} complete={finish} />
          </SceneBoundary>
        ) : null}
      </div>
      <p role="status" className="sr-only">
        {result
          ? `${winner} wins with ${motion.event.name}, ${motion.event.points} points.`
          : `${study.name} declared.`}
      </p>
    </div>
  );
}
