import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";

import cloakLeft from "@/assets/sings-celebration/big-house/cloak-left.webp";
import cloakRight from "@/assets/sings-celebration/big-house/cloak-right.webp";
import crest from "@/assets/sings-celebration/big-house/crest.webp";
import door from "@/assets/sings-celebration/big-house/door.webp";
import kingLeft from "@/assets/sings-celebration/big-house/king-left.webp";
import kingRight from "@/assets/sings-celebration/big-house/king-right.webp";
import manor from "@/assets/sings-celebration/big-house/manor.webp";

import { bigHousePlayback } from "./bigHousePlayback";

export const bigHouseArtwork = [manor, door, kingLeft, kingRight, cloakLeft, cloakRight, crest];

// Portal geometry follows the painted opening, not the original storyboard.
// All royal figures and door leaves are clipped inside that same aperture.
export function BigHouseReveal({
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
      bigHousePlayback(root.current!, reducedMotion, speed, () => callback.current());
    }, root);
    return () => context.revert();
  }, [reducedMotion, speed]);
  return (
    <div
      ref={root}
      data-big-house-reveal
      aria-hidden="true"
      className="[container-type:inline-size] pointer-events-none relative aspect-[4/3] w-full overflow-hidden opacity-0"
    >
      <div data-big-house-manor className="absolute inset-x-0 top-[2%] aspect-[8/5] opacity-0">
        <img
          src={manor}
          alt=""
          draggable={false}
          className="absolute inset-0 size-full object-fill"
        />
        <div
          data-big-house-portal
          className="absolute top-[40.2%] left-[36.4%] h-[45%] w-[27.1%] overflow-hidden [border-radius:50%_50%_0_0/35%_35%_0_0] [perspective:600px]"
        >
          <div className="absolute inset-0 bg-stone-950" />
          <div
            data-big-house-light
            className="absolute inset-0 bg-radial from-amber-100/35 via-amber-200/10 to-transparent opacity-0"
          />
          {[
            { king: kingLeft, cloak: cloakLeft },
            { king: kingRight, cloak: cloakRight },
          ].map(({ king, cloak }, index) => (
            <div
              key={king}
              data-big-house-king
              className="absolute bottom-[1%] h-[84%] w-[45%]"
              style={{ left: `${5 + index * 45}%` }}
            >
              <img
                data-big-house-cloak
                src={cloak}
                alt=""
                draggable={false}
                className="absolute inset-x-0 bottom-0 h-[78%] w-full origin-top object-fill"
              />
              <img
                src={king}
                alt=""
                draggable={false}
                className="absolute inset-0 size-full object-fill"
              />
            </div>
          ))}
          {[0, 1].map((index) => (
            <div
              key={index}
              data-big-house-door
              className="absolute top-0 h-full w-[50.5%]"
              style={{
                left: `${index * 49.5}%`,
                transformOrigin: index === 0 ? "left center" : "right center",
              }}
            >
              <img
                src={door}
                alt=""
                draggable={false}
                className="absolute inset-0 size-full object-fill"
                style={{ transform: index === 0 ? undefined : "scaleX(-1)" }}
              />
            </div>
          ))}
        </div>
        <div className="absolute top-[16%] left-[42%] aspect-square w-[16%]">
          <img src={crest} alt="" draggable={false} className="size-full object-fill" />
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ maskImage: `url(${crest})`, maskSize: "100% 100%", maskRepeat: "no-repeat" }}
          >
            <span
              data-big-house-glint
              className="absolute -inset-y-[20%] left-0 w-[25%] rotate-12 bg-linear-to-r from-transparent via-amber-50/60 to-transparent opacity-0 blur-[2px]"
            />
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-[4%] h-[15%] overflow-hidden">
        <div
          data-big-house-title
          className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-[3%] opacity-0"
        >
          <span className="h-px w-[6%] bg-gold/60" />
          <span className="artwork-title text-[clamp(1rem,8cqw,2rem)] font-normal">Big House</span>
          <span className="h-px w-[6%] bg-gold/60" />
        </div>
      </div>
    </div>
  );
}
