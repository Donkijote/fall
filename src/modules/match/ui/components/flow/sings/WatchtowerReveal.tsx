import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";

import mist from "@/assets/sings-celebration/watchtower/mist.webp";
import pennant from "@/assets/sings-celebration/watchtower/pennant.webp";
import tower from "@/assets/sings-celebration/watchtower/tower.webp";

import { watchtowerPlayback } from "./watchtowerPlayback";

export const watchtowerArtwork = [tower, mist, pennant];

export function WatchtowerReveal({
  reducedMotion,
  speed,
  complete,
}: {
  reducedMotion: boolean;
  speed: number;
  complete: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const callback = useRef(complete);
  callback.current = complete;
  useLayoutEffect(() => {
    if (!root.current) return;
    const context = gsap.context(() => {
      watchtowerPlayback(root.current!, reducedMotion, speed, () => callback.current());
    }, root);
    return () => context.revert();
  }, [reducedMotion, speed]);
  return (
    <div
      ref={root}
      data-watchtower-reveal
      aria-hidden="true"
      className="[container-type:inline-size] pointer-events-none relative aspect-[4/5] w-full overflow-hidden opacity-0"
    >
      <div className="absolute inset-x-0 top-0 h-[80%] overflow-hidden">
        <div
          data-watchtower-structure
          className="absolute bottom-0 left-[10%] h-[87.5%] w-[70%] opacity-0"
        >
          <img
            src={tower}
            alt=""
            draggable={false}
            className="absolute inset-0 size-full object-fill"
          />
          <div
            data-watchtower-beam
            className="absolute top-[35.7%] left-[49.5%] h-[55%] w-[150%] origin-left -translate-y-1/2 opacity-0 blur-[3px]"
          >
            <span className="absolute inset-0 bg-linear-to-r from-amber-100/45 via-amber-100/10 to-transparent [clip-path:polygon(0_50%,100%_0,100%_100%)]" />
          </div>
          <span
            data-watchtower-light
            className="absolute top-[35.7%] left-[49.5%] h-[3.7%] w-[3%] -translate-1/2 rounded-sm bg-amber-100/80 opacity-0 shadow-[0_0_12px_var(--gold)] blur-[1px]"
          />
          <img
            data-watchtower-pennant
            src={pennant}
            alt=""
            draggable={false}
            className="absolute top-[7%] left-[65.8%] h-[7%] w-[23%] origin-left object-fill"
          />
        </div>
      </div>
      {[0, 1].map((index) => (
        <img
          key={index}
          data-watchtower-mist
          src={mist}
          alt=""
          draggable={false}
          className="absolute bottom-[15%] -left-[10%] h-[30%] w-[120%] object-fill opacity-0"
        />
      ))}
      <div className="absolute inset-x-0 bottom-[12%] h-[17%] overflow-hidden">
        <div
          data-watchtower-title
          className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-[3%] opacity-0"
        >
          <span className="h-px w-[7%] bg-gold/60" />
          <span className="artwork-title text-[clamp(1rem,8cqw,2rem)] font-normal">Watchtower</span>
          <span className="h-px w-[7%] bg-gold/60" />
        </div>
      </div>
    </div>
  );
}
