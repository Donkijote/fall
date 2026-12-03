import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";

import laurel from "@/assets/sings-celebration/three-of-a-kind/laurel.webp";
import pole from "@/assets/sings-celebration/three-of-a-kind/pole.webp";
import shield from "@/assets/sings-celebration/three-of-a-kind/shield.webp";
import standard from "@/assets/sings-celebration/three-of-a-kind/standard.webp";

import { kindHeraldryPlayback } from "./kindHeraldryPlayback";

export const kindHeraldryArtwork = [shield, standard, pole, laurel];

export function KindHeraldry({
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
      kindHeraldryPlayback(root.current!, reducedMotion, speed, () => callback.current());
    }, root);
    return () => context.revert();
  }, [reducedMotion, speed]);
  return (
    <div
      ref={root}
      data-kind-heraldry
      aria-hidden="true"
      className="[container-type:inline-size] pointer-events-none relative aspect-[4/5] w-full overflow-hidden opacity-0"
    >
      <div data-kind-crest className="absolute inset-0">
        {[0, 1].map((side) => (
          <div
            key={side}
            data-kind-standard
            className="absolute top-[8%] h-[60%] w-[39%] opacity-0"
            style={{ left: `${4 + side * 53}%`, transform: `rotate(${side === 0 ? 9 : -9}deg)` }}
          >
            <div
              data-kind-unfurl
              className="absolute inset-x-[8%] top-[4%] h-[92%] overflow-hidden"
            >
              <img
                data-kind-cloth
                src={standard}
                alt=""
                draggable={false}
                className="size-full origin-top object-fill"
              />
            </div>

            <img
              src={pole}
              alt=""
              draggable={false}
              className="absolute inset-x-0 top-0 h-[10%] w-full object-fill"
            />
          </div>
        ))}
        {[
          { left: 7, top: 34, angle: -14 },
          { left: 30, top: 28, angle: 0 },
          { left: 53, top: 34, angle: 14 },
        ].map(({ left, top, angle }, index) => (
          <div
            key={left}
            data-kind-shield
            className="absolute aspect-[3/4] w-[40%] opacity-0"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              zIndex: index === 1 ? 20 : 10,
              transform: `rotate(${angle}deg)`,
            }}
          >
            <img src={shield} alt="" draggable={false} className="size-full object-fill" />
            <div
              className="absolute inset-0 overflow-hidden"
              style={{
                maskImage: `url(${shield})`,
                maskSize: "100% 100%",
                maskRepeat: "no-repeat",
              }}
            >
              <span
                data-kind-glint
                className="absolute -inset-y-[10%] left-0 w-[25%] rotate-12 bg-linear-to-r from-transparent via-amber-50/60 to-transparent opacity-0 blur-[2px]"
              />
            </div>
            <div
              className="absolute inset-0 overflow-hidden"
              style={{
                maskImage: `url(${shield}), url(${shield})`,
                maskSize: "100% 100%, 84% 90%",
                maskPosition: "center, center 47%",
                maskRepeat: "no-repeat",
                maskComposite: "exclude",
              }}
            >
              <span
                data-kind-border-glint
                className="absolute -inset-y-[10%] left-0 w-[35%] rotate-12 bg-linear-to-r from-transparent via-amber-50 to-transparent opacity-0 blur-[1px]"
              />
            </div>
          </div>
        ))}
        {[0, 1].map((side) => (
          <div
            key={side}
            data-kind-laurel
            className="absolute top-[21%] z-5 h-[58%] w-[56%] origin-bottom opacity-0"
            style={{ left: `${side * 44}%` }}
          >
            <img
              src={laurel}
              alt=""
              draggable={false}
              className="size-full object-fill"
              style={{ transform: side === 0 ? undefined : "scaleX(-1)" }}
            />
            <div
              className="absolute inset-0 overflow-hidden"
              style={{
                maskImage: `url(${laurel})`,
                maskSize: "100% 100%",
                maskRepeat: "no-repeat",
                transform: side === 0 ? undefined : "scaleX(-1)",
              }}
            >
              <span
                data-kind-laurel-glint
                className="absolute -inset-x-[10%] top-0 h-[25%] -rotate-12 bg-linear-to-b from-transparent via-amber-50/90 to-transparent opacity-0 blur-[1px]"
              />
            </div>
          </div>
        ))}
        {[15, 30, 65, 82].map((left, index) => (
          <span
            key={left}
            data-kind-mote
            className="absolute z-40 size-[1%] rounded-full bg-amber-100/55 opacity-0"
            style={{ left: `${left}%`, top: `${60 + index * 3}%` }}
          />
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-[4%] h-[20%] overflow-hidden">
        <div
          data-kind-heraldry-title
          className="absolute inset-x-0 bottom-0 text-center artwork-title text-[clamp(0.9rem,7.5cqw,1.8rem)] leading-[1.05] font-normal opacity-0"
        >
          Three of a<br />
          Kind
        </div>
      </div>
    </div>
  );
}
