import gsap from "gsap";
import { lazy, Suspense, useCallback, useLayoutEffect, useRef, useState } from "react";

import top from "@/assets/sings-celebration/three-of-a-kind/counter-top.webp";
import counter from "@/assets/sings-celebration/three-of-a-kind/counter.webp";
import { SceneBoundary } from "@/components/surfaces/SceneBoundary";

import type { CounterTrace } from "../../../../application/counterMotion";
import { useCounterClacks } from "../../previews/sings/CounterAudioProvider";
import { kindCountersPlayback } from "./kindCountersPlayback";

const CounterPhysicsCanvas = lazy(
  () => import("../../../../adapters/three/sings/CounterPhysicsCanvas"),
);

export const kindCountersArtwork = [counter, top];

export function KindCounters({
  reducedMotion,
  speed,
  complete,
}: {
  reducedMotion: boolean;
  speed: number;
  complete: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const clock = useRef({ time: 0 });
  const callback = useRef(complete);
  callback.current = complete;
  const [trace, setTrace] = useState<CounterTrace | null>(null);
  const [failed, setFailed] = useState(false);
  const fallback = useCallback(() => setFailed(true), []);
  const sound = useCounterClacks();
  const staticView = reducedMotion || failed;
  useLayoutEffect(() => {
    if (!root.current || (!staticView && !trace)) return;
    const context = gsap.context(() => {
      kindCountersPlayback(root.current!, staticView, speed, () => callback.current(), {
        clock: clock.current,
        impacts: trace?.impacts ?? [],
        clack: (strength) => sound?.play(strength),
      });
    }, root);
    return () => {
      context.revert();
      sound?.stop();
    };
  }, [staticView, speed, trace, sound]);
  return (
    <div
      ref={root}
      data-kind-counters
      data-counter-ready={staticView || !!trace}
      data-physics-contacts={trace?.impacts.length ?? 0}
      aria-hidden="true"
      className="[container-type:inline-size] pointer-events-none relative aspect-[4/3] w-full overflow-hidden opacity-0"
    >
      {!staticView && (
        <div data-kind-counter-canvas className="absolute inset-x-0 -top-[8%] h-[84%]">
          <SceneBoundary onFailure={fallback}>
            <Suspense fallback={null}>
              <CounterPhysicsCanvas clock={clock.current} ready={setTrace} />
            </Suspense>
          </SceneBoundary>
        </div>
      )}
      <div data-kind-counter-group className="absolute inset-x-0 top-[24%] h-[45%]">
        {[0, 1, 2].map((index) => (
          <img
            key={index}
            data-kind-counter
            src={counter}
            alt=""
            draggable={false}
            className="absolute top-0 aspect-square w-[28%] object-fill opacity-0"
            style={{ left: `${6 + index * 30}%` }}
          />
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-[7%] h-[24%] overflow-hidden">
        <div
          data-kind-counter-title
          className="absolute inset-x-0 bottom-0 text-center artwork-title text-[clamp(0.9rem,6.8cqw,1.8rem)] leading-[1.05] font-normal opacity-0"
        >
          Three of a<br />
          Kind
        </div>
      </div>
    </div>
  );
}
