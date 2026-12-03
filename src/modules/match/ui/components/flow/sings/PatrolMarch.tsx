import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";
import type { CSSProperties } from "react";

import cloak from "@/assets/sings-celebration/patrol/cloak.webp";
import leader from "@/assets/sings-celebration/patrol/guard-leader.webp";
import middle from "@/assets/sings-celebration/patrol/guard-middle.webp";
import rear from "@/assets/sings-celebration/patrol/guard-rear.webp";
import leg from "@/assets/sings-celebration/patrol/leg.webp";
import path from "@/assets/sings-celebration/patrol/path.webp";

import { patrolPlayback, patrolTravel } from "./patrolPlayback";

export const patrolArtwork = [leader, middle, rear, leg, cloak, path];
const guards = [rear, middle, leader];

export function PatrolMarch({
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
      patrolPlayback(root.current!, reducedMotion, speed, () => callback.current());
    }, root);
    return () => context.revert();
  }, [reducedMotion, speed]);
  return (
    <div
      ref={root}
      data-patrol-march
      aria-hidden="true"
      className="[container-type:inline-size] pointer-events-none relative aspect-[4/3] w-full opacity-0"
      style={{ "--patrol-pass": patrolTravel.start } as CSSProperties}
    >
      <div
        data-patrol-trail
        className="absolute inset-0"
        style={{
          maskImage: `linear-gradient(to right, transparent calc((var(--patrol-pass) - ${patrolTravel.fadeBehind}) * 1%), black calc((var(--patrol-pass) - ${patrolTravel.fadeBehind - patrolTravel.fadeWidth}) * 1%))`,
        }}
      >
        <img
          data-patrol-path
          src={path}
          alt=""
          draggable={false}
          className="absolute inset-x-0 bottom-[16%] h-[23%] w-full object-fill opacity-0"
        />
        <div className="absolute inset-x-0 bottom-0 h-[21%] overflow-hidden">
          <div
            data-patrol-title
            className="absolute inset-x-0 bottom-[5%] flex items-center justify-center gap-[4%] opacity-0"
          >
            <span className="h-px w-[12%] bg-gold/70" />
            <span className="artwork-title text-[clamp(1.125rem,10cqw,2.5rem)] font-normal">
              Patrol
            </span>
            <span className="h-px w-[12%] bg-gold/70" />
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 top-0 h-[84%] overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]">
        <div
          data-patrol-procession
          className="absolute inset-0"
          style={{ transform: "translateX(calc(var(--patrol-pass) * 1%))" }}
        >
          {guards.map((src, index) => (
            <div
              key={src}
              data-patrol-guard
              className="absolute bottom-0 aspect-[2/5] h-full"
              style={{ left: `${3 + index * 29}%` }}
            >
              <img
                data-patrol-cloak
                src={cloak}
                alt=""
                draggable={false}
                className="absolute top-[16%] left-[2%] h-[63%] w-[79%] origin-[72%_12%] object-fill"
              />
              <img
                data-patrol-leg-back
                src={leg}
                alt=""
                draggable={false}
                className="absolute top-[42%] left-[34%] h-[56%] w-[25%] origin-[50%_8%] object-fill brightness-75"
              />
              <img
                data-patrol-leg-front
                src={leg}
                alt=""
                draggable={false}
                className="absolute top-[42%] left-[43%] h-[56%] w-[25%] origin-[50%_8%] object-fill"
              />
              <div data-patrol-body className="absolute top-[6%] left-[7.5%] h-[50%] w-[85%]">
                <span className="absolute top-[90%] left-[81%] h-[88%] w-[2.35%] bg-linear-to-r from-stone-800 via-amber-950 to-stone-700" />
                <img
                  src={src}
                  alt=""
                  draggable={false}
                  className="relative size-full object-fill"
                />
              </div>
              {Array.from({ length: 6 }, (_, dust) => (
                <span
                  key={dust}
                  data-patrol-dust
                  className="absolute bottom-[9%] left-[45%] size-[5%] rounded-full bg-amber-200/35 opacity-0 blur-[1px]"
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
