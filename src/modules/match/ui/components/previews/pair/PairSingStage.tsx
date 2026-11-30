import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

import table from "@/assets/lobby/tavern-match/table-landscape.webp";
import type { GameMode } from "@/domain/entities/GameState";

import { getMatchSeats } from "../../../../application/matchSeats";
import { pairPlacement } from "../../../../application/pairPlacement";
import { MatchSeatMarker } from "../../board/MatchSeatMarker";
import { PairScroll, pairScrollArtwork } from "../../flow/sings/PairScroll";

export function PairSingStage({
  mode,
  player,
  playing,
  speed,
  reducedMotion,
}: {
  mode: GameMode;
  player: number;
  playing: boolean;
  speed: number;
  reducedMotion: boolean;
}) {
  const board = useRef<HTMLDivElement>(null);
  const loaded = useRef(new Set<string>());
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState(false);
  const [placement, setPlacement] = useState<CSSProperties>();
  const seats = getMatchSeats(mode);
  const activeId = `pair-seat-${player}`;
  const phase = failed
    ? "error"
    : done
      ? "done"
      : !playing
        ? "ready"
        : !ready
          ? "loading"
          : "playing";
  useLayoutEffect(() => {
    const root = board.current;
    const seat = root?.querySelector<HTMLElement>(`[data-match-seat="${activeId}"]`);
    if (!root || !seat) return;
    function measure() {
      const bounds = root!.getBoundingClientRect();
      const anchor = seat!.getBoundingClientRect();
      setPlacement(
        pairPlacement(bounds, {
          left: anchor.left - bounds.left,
          right: anchor.right - bounds.left,
          top: anchor.top - bounds.top,
          bottom: anchor.bottom - bounds.top,
        }),
      );
    }
    measure();
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(root);
    observer?.observe(seat);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [activeId]);
  return (
    <div className="grid gap-2">
      <div
        ref={board}
        data-pair-stage
        data-pair-phase={phase}
        data-declaring-seat={seats[player]}
        className="[container-type:size] relative isolate h-[clamp(18rem,58vh,40rem)] overflow-hidden rounded-md border bg-background"
      >
        <img
          src={table}
          alt=""
          className="pointer-events-none absolute inset-0 -z-10 size-full object-cover"
        />
        <div aria-hidden="true" className="hidden">
          {pairScrollArtwork.map((src) => (
            <img
              key={src}
              src={src}
              alt=""
              onError={() => setFailed(true)}
              onLoad={() => {
                loaded.current.add(src);
                if (loaded.current.size === pairScrollArtwork.length) setReady(true);
              }}
            />
          ))}
        </div>
        <ul aria-label="Table seats" className="pointer-events-none absolute inset-0">
          {seats.map((seat, index) => (
            <MatchSeatMarker
              key={seat}
              position={seat}
              playerId={`pair-seat-${index}`}
              scoreSide={String(mode === "2vs2" ? (index % 2) + 1 : index + 1)}
              player={{ name: index === 0 ? "You" : `Player ${index + 1}` }}
              reducedMotion
              active={index === player}
              dealer={false}
            />
          ))}
        </ul>
        {phase === "playing" && placement && (
          <div data-pair-anchor className="pointer-events-none absolute z-20" style={placement}>
            <PairScroll
              speed={speed}
              reducedMotion={reducedMotion}
              complete={() => setDone(true)}
            />
          </div>
        )}
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {phase === "error"
          ? "The Pair artwork could not load. Reset and try again."
          : phase === "loading"
            ? "Loading Pair artwork…"
            : phase === "playing"
              ? "Pair declared."
              : phase === "done"
                ? "Pair declaration complete."
                : "Ready to declare Pair."}
      </p>
    </div>
  );
}
