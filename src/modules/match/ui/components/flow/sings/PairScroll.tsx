import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";
import type { CSSProperties } from "react";

import left from "@/assets/sings-celebration/pair/figure-left.webp";
import right from "@/assets/sings-celebration/pair/figure-right.webp";
import paper from "@/assets/sings-celebration/pair/paper.webp";
import bottom from "@/assets/sings-celebration/pair/roller-bottom.webp";
import top from "@/assets/sings-celebration/pair/roller-top.webp";

import { pairScrollGeometry, pairScrollPlayback } from "./pairScrollPlayback";

export const pairScrollArtwork = [paper, top, bottom, left, right];

/** Decorative layers only. The board owns the declaring seat and announcement. */
export function PairScroll({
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
      pairScrollPlayback(root.current!, reducedMotion, speed, () => callback.current());
    }, root);
    return () => context.revert();
  }, [reducedMotion, speed]);
  return (
    <div
      ref={root}
      data-pair-scroll
      aria-hidden="true"
      className="[container-type:inline-size] pointer-events-none relative aspect-[4/5] w-full opacity-0"
      style={{ "--pair-roll-offset": pairScrollGeometry.rollerTravel } as CSSProperties}
    >
      <div
        data-pair-paper
        className="absolute inset-x-[5%]"
        style={{
          top: `${pairScrollGeometry.paperTop}%`,
          bottom: `${100 - pairScrollGeometry.paperBottom}%`,
          clipPath: `inset(calc(var(--pair-roll-offset) * ${100 / (pairScrollGeometry.paperBottom - pairScrollGeometry.paperTop)}%) 0%)`,
        }}
      >
        <img src={paper} alt="" draggable={false} className="absolute inset-0 size-full" />
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ maskImage: `url(${paper})`, maskSize: "100% 100%", maskRepeat: "no-repeat" }}
        >
          <div className="absolute inset-x-[4%] top-[7%] h-[72%] overflow-hidden [mask-image:linear-gradient(to_bottom,black_72%,transparent_100%)]">
            <div data-pair-left className="absolute bottom-0 left-0 h-full w-[57%] opacity-0">
              <img
                src={left}
                alt=""
                draggable={false}
                className="size-full object-contain object-bottom"
              />
            </div>
            <div data-pair-right className="absolute right-0 bottom-0 h-full w-[57%] opacity-0">
              <img
                src={right}
                alt=""
                draggable={false}
                className="size-full origin-top-left translate-x-[1.5%] translate-y-[6.5%] scale-90 object-contain object-bottom"
              />
            </div>
          </div>
          <div
            data-pair-title
            className="absolute inset-x-[13%] bottom-[8%] flex items-center justify-center gap-[4%] text-artwork-shadow opacity-0"
          >
            <span className="h-px flex-1 bg-artwork-shadow/55" />
            <span className="title-type text-[clamp(1rem,12cqw,2.5rem)] leading-none font-normal uppercase">
              Pair
            </span>
            <span className="h-px flex-1 bg-artwork-shadow/55" />
          </div>
        </div>
      </div>
      <div
        data-pair-top
        className="absolute inset-0"
        style={{ transform: "translateY(calc(var(--pair-roll-offset) * 1%))" }}
      >
        <img
          src={top}
          alt=""
          draggable={false}
          className="absolute inset-x-0 top-[5%] h-[12%] w-full object-fill"
        />
      </div>
      <div
        data-pair-bottom
        className="absolute inset-0"
        style={{ transform: "translateY(calc(var(--pair-roll-offset) * -1%))" }}
      >
        <img
          src={bottom}
          alt=""
          draggable={false}
          className="absolute inset-x-0 top-[73%] h-[25%] w-full object-fill"
        />
      </div>
    </div>
  );
}
