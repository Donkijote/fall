import gsap from "gsap";

import type { CardDeckId } from "@/domain/artwork/decks";
import type { CardKey } from "@/domain/entities/Card";
import { toCardKey } from "@/domain/helpers/card";
import { artworkSource } from "@/infrastructure/adapters/assets/artworkLoader";
import { getCardFaceUrl } from "@/infrastructure/adapters/cards/cardArtwork";

import type { MatchFrame } from "../../../application/localMatch";

type Audio = { playCard: () => void; playDealCard: () => void; stop: () => void };

/** Discrete placements only: no flight, elemental buildup, tweened pose or trailing sound. */
export function reducedMatchPlayback(
  root: HTMLElement,
  frame: MatchFrame,
  deck: CardDeckId,
  audio: Audio,
  complete: () => void,
  started: () => void,
) {
  const { motion, state } = frame;
  if (!motion || motion.kind === "count" || motion.kind.startsWith("sing-")) return;
  const find = (attribute: string, key: string) =>
    root.querySelector<HTMLElement>(`[data-${attribute}="${key}"]`);
  const layer = document.createElement("div");
  layer.dataset.reducedCapture = "";
  layer.setAttribute("aria-hidden", "true");
  layer.className = "pointer-events-none absolute inset-0 z-20";
  root.append(layer);
  const cards = new Map(
    [...state.table, ...state.players.flatMap(({ hand }) => hand)].map((card) => [
      toCardKey(card),
      card,
    ]),
  );
  const stack: HTMLImageElement[] = [];
  let anchor: HTMLElement | undefined;
  let ended = false;
  const context = gsap.context(() => {}, root);
  // Late timeline/resize callbacks must also belong to the interruption context.
  const place = () =>
    context.add(() => {
      if (!anchor) return;
      const bounds = root.getBoundingClientRect();
      const rect = anchor.getBoundingClientRect();
      stack.forEach((image, index) =>
        gsap.set(image, {
          left: rect.left - bounds.left + index * 2,
          top: rect.top - bounds.top - index * 2,
          width: rect.width,
          height: rect.height,
        }),
      );
    });
  const addCard = (key: CardKey) => {
    const card = cards.get(key);
    if (!card) return;
    const image = document.createElement("img");
    image.src = artworkSource(getCardFaceUrl(card.suit, card.rank, deck));
    image.alt = "";
    image.draggable = false;
    image.className = "absolute object-contain drop-shadow-sm";
    image.dataset.reducedCard = key;
    layer.append(image);
    stack.push(image);
    return image;
  };
  let timeline!: gsap.core.Timeline;
  context.add(() => {
    timeline = gsap.timeline({
      onComplete: () => {
        ended = true;
        audio.stop();
        complete();
      },
    });
    timeline.call(started, [], 0.001);
    if (motion.kind === "deal") {
      motion.cards.forEach((key, index) => {
        const element = find("table-card", key) ?? find("hand-card", key);
        if (!element) return;
        gsap.set(element, { visibility: "hidden" });
        timeline.set(element, { visibility: "visible" }, index * 0.35 + 0.001);
        timeline.call(audio.playDealCard, [], index * 0.35 + 0.001);
      });
      timeline.to({}, { duration: 0.75 });
      const perfect = root.querySelector("[data-perfect-award]");
      if (perfect && motion.openingTable?.award?.sourceCards?.length === 4) {
        timeline
          .call(audio.stop)
          .set(perfect, { opacity: 1 })
          .to({}, { duration: 1 })
          .set(perfect, { opacity: 0 });
      }
    } else if (motion.kind === "play") {
      const source = find("hand-card", motion.card);
      const target = find("table-card", motion.card);
      if (source) timeline.set(source, { visibility: "hidden" }, 0.001);
      if (target) timeline.set(target, { visibility: "visible" }, 0.001);
      timeline.call(audio.playCard, [], 0.001).to({}, { duration: 0.75 });
    } else if (motion.kind === "collect") {
      motion.targets.forEach((key, index) => {
        timeline.call(
          () =>
            context.add(() => {
              const target = find("table-card", key);
              if (index === 0 && "card" in motion) {
                addCard(motion.card);
                const source = find("hand-card", motion.card);
                if (source) gsap.set(source, { visibility: "hidden" });
              }
              if (target) {
                anchor = target;
                gsap.set(target, { visibility: "hidden" });
                // New target is the bottom of the accumulated packet.
                const image = addCard(key);
                if (image) {
                  stack.pop();
                  stack.unshift(image);
                }
                stack.forEach((image) => layer.append(image));
                place();
              }
              audio.playCard();
            }),
          [],
          index * 0.7 + 0.001,
        );
      });
      timeline.to({}, { duration: 0.85 });
      timeline.set(layer, { visibility: "hidden" });
    }
  });
  window.addEventListener("resize", place);
  return {
    timeline,
    dispose() {
      window.removeEventListener("resize", place);
      context.revert();
      layer.remove();
      if (!ended) audio.stop();
    },
  };
}
