import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";

import interior from "@/assets/sings-celebration/small-house/interior.webp";
import knightLeft from "@/assets/sings-celebration/small-house/knight-left.webp";
import knightRight from "@/assets/sings-celebration/small-house/knight-right.webp";
import lodge from "@/assets/sings-celebration/small-house/lodge.webp";
import shutter from "@/assets/sings-celebration/small-house/shutter.webp";
import smoke from "@/assets/sings-celebration/small-house/smoke.webp";

import { smallHousePlayback } from "./smallHousePlayback";

export const smallHouseArtwork = [lodge, shutter, knightLeft, knightRight, smoke, interior];

// Match the exported lodge's painted window interiors. Shutters may swing outside
// these rectangles, while each knight/light stays clipped behind its window frame.
export function SmallHouseReveal({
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
      smallHousePlayback(root.current!, reducedMotion, speed, () => callback.current());
    }, root);
    return () => context.revert();
  }, [reducedMotion, speed]);
  return (
    <div
      ref={root}
      data-small-house-reveal
      aria-hidden="true"
      className="[container-type:inline-size] pointer-events-none relative aspect-[4/3] w-full overflow-hidden opacity-0"
    >
      <div data-small-house-motion className="absolute inset-x-0 top-[6%] aspect-[8/5]">
        <div data-small-house-lodge className="absolute inset-0 opacity-0">
          <img
            src={lodge}
            alt=""
            draggable={false}
            className="absolute inset-0 size-full object-fill"
          />
          {[knightLeft, knightRight].map((src, index) => (
            <div
              key={src}
              data-small-house-window
              className="absolute top-[42%] h-[25.1%] w-[17.3%] [perspective:500px]"
              style={{ left: `${16.5 + index * 49.9}%` }}
            >
              <div className="absolute inset-0 overflow-hidden">
                <img
                  data-small-house-interior
                  src={interior}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 size-full object-fill"
                />
                <span
                  data-small-house-light
                  className="absolute inset-0 bg-radial from-amber-100/35 via-amber-200/10 to-transparent opacity-0"
                />
                <img
                  data-small-house-knight
                  src={src}
                  alt=""
                  draggable={false}
                  className="absolute inset-x-[5%] bottom-0 h-[95%] w-[90%] object-fill"
                />
              </div>
              {[0, 1].map((side) => (
                <div
                  key={side}
                  data-small-house-shutter
                  className="absolute top-0 h-full w-[50.5%]"
                  style={{
                    left: `${side * 49.5}%`,
                    transformOrigin: side === 0 ? "left center" : "right center",
                  }}
                >
                  <img
                    src={shutter}
                    alt=""
                    draggable={false}
                    className="absolute inset-0 size-full object-fill"
                    style={{ transform: side === 0 ? undefined : "scaleX(-1)" }}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
        {[0, 1].map((index) => (
          <img
            key={index}
            data-small-house-smoke
            src={smoke}
            alt=""
            draggable={false}
            className="absolute -top-[6.6%] left-[79.8%] h-[16.8%] w-[9%] origin-bottom object-fill opacity-0"
          />
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-[3%] h-[15%] overflow-hidden">
        <div
          data-small-house-title
          className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-[3%] opacity-0"
        >
          <span className="h-px w-[5%] bg-gold/60" />
          <span className="artwork-title text-[clamp(1rem,7.5cqw,2rem)] font-normal">
            Small House
          </span>
          <span className="h-px w-[5%] bg-gold/60" />
        </div>
      </div>
    </div>
  );
}
