import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";

import board from "@/assets/sings-celebration/register/board.webp";
import plaque1 from "@/assets/sings-celebration/register/plaque-1.webp";
import plaque11 from "@/assets/sings-celebration/register/plaque-11.webp";
import plaque12 from "@/assets/sings-celebration/register/plaque-12.webp";
import seal from "@/assets/sings-celebration/register/seal.webp";

import { registerPlayback } from "./registerPlayback";

export const registerArtwork = [board, plaque12, plaque11, plaque1, seal];

// Measured slot interiors on the 960×576 board, and each plaque's visible-alpha
// bounds on its 200×360 canvas. Transparent image padding must not set alignment.
const entries = [
  { src: plaque12, left: 198, width: 157, bounds: { x: 16, y: 12, width: 168, height: 337 } },
  { src: plaque11, left: 402, width: 156, bounds: { x: 17, y: 6, width: 165, height: 346 } },
  { src: plaque1, left: 606, width: 157, bounds: { x: 20, y: 4, width: 159, height: 349 } },
];

/** Fixed Register iconography, never the declaring player's actual cards/suits. */
export function RegisterBoard({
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
      registerPlayback(root.current!, reducedMotion, speed, () => callback.current());
    }, root);
    return () => context.revert();
  }, [reducedMotion, speed]);
  return (
    <div
      ref={root}
      data-register-reveal
      aria-hidden="true"
      className="[container-type:inline-size] pointer-events-none relative aspect-[4/3] w-full overflow-hidden opacity-0"
    >
      <div data-register-board className="absolute inset-x-0 top-[5%] aspect-[5/3] opacity-0">
        <img
          src={board}
          alt=""
          draggable={false}
          className="absolute inset-0 size-full object-fill"
        />
        {entries.map(({ src, left, width, bounds }) => (
          <div
            key={src}
            data-register-slot
            className="absolute overflow-hidden"
            style={{
              left: `${(left / 960) * 100}%`,
              top: `${(160 / 576) * 100}%`,
              width: `${(width / 960) * 100}%`,
              height: `${(311 / 576) * 100}%`,
            }}
          >
            <div data-register-plaque className="absolute inset-0 opacity-0">
              <img
                src={src}
                alt=""
                draggable={false}
                className="absolute max-w-none object-fill"
                style={{
                  left: `${(-bounds.x / bounds.width) * 100}%`,
                  top: `${(-bounds.y / bounds.height) * 100}%`,
                  width: `${(200 / bounds.width) * 100}%`,
                  height: `${(360 / bounds.height) * 100}%`,
                }}
              />
              <img
                data-register-seal
                src={seal}
                alt=""
                draggable={false}
                className="absolute bottom-[1%] left-[27%] aspect-square w-[46%] opacity-0"
              />
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-[4%] h-[17%] overflow-hidden">
        <div
          data-register-title
          className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-[3%] opacity-0"
        >
          <span className="h-px w-[9%] bg-gold/60" />
          <span className="artwork-title text-[clamp(1rem,9cqw,2rem)] font-normal">Register</span>
          <span className="h-px w-[9%] bg-gold/60" />
        </div>
      </div>
    </div>
  );
}
