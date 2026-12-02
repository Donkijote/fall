import manor from "@/assets/sings-celebration/big-house/manor.webp";
import pairLeft from "@/assets/sings-celebration/pair/figure-left.webp";
import pairRight from "@/assets/sings-celebration/pair/figure-right.webp";
import patrol from "@/assets/sings-celebration/patrol/guard-leader.webp";
import register from "@/assets/sings-celebration/register/board.webp";
import lodge from "@/assets/sings-celebration/small-house/lodge.webp";
import counter from "@/assets/sings-celebration/three-of-a-kind/counter.webp";
import tower from "@/assets/sings-celebration/watchtower/tower.webp";
import type { SingFamily } from "@/domain/rules/singFamilies";

const artwork: Record<SingFamily, readonly string[]> = {
  pair: [pairLeft, pairRight],
  patrol: [patrol],
  watchtower: [tower],
  register: [register],
  "big-house": [manor],
  "small-house": [lodge],
  "three-of-a-kind": [counter, counter, counter],
};

/** Full standalone layers reused as small choice icons, without new art or crops. */
export function SingChoiceArtwork({ family }: { family: SingFamily }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-6 w-full max-w-12 items-center justify-center lg:h-10 lg:max-w-20 [@media(max-height:450px)]:h-6"
    >
      {artwork[family].map((src, index) => (
        <img
          key={index}
          src={src}
          alt=""
          draggable={false}
          className="h-full min-w-0 flex-1 object-contain"
        />
      ))}
    </span>
  );
}
