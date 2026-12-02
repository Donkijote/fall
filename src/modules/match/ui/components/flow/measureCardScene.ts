import type { CardAnchor } from "@/components/cards/motion/cardFlights";
import { toCardKey } from "@/domain/helpers/card";

import {
  cardPitch,
  viewHeight,
  type CardScene,
  type SceneCard,
} from "../../../adapters/three/matchCardScene";
import { localPlayerId, type MatchFrame } from "../../../application/localMatch";

function measureAngle(element: Element) {
  const style = getComputedStyle(element);
  return ((parseFloat(style.rotate) || 0) * Math.PI) / 180;
}

export function measureCardScene(root: Element, frame: MatchFrame) {
  const { state, motion } = frame;
  if (!motion || motion.kind === "sing-declaration" || motion.kind === "sing-result") return;
  const bounds = root.getBoundingClientRect();
  if (!bounds.height || !bounds.width) return;

  const unit = viewHeight / bounds.height;
  const hidden: HTMLElement[] = [];
  const find = (attribute: string, key: string) =>
    root.querySelector<HTMLElement>(`[data-${attribute}="${key}"]`);
  const anchor = (rect: DOMRect, angle = 0, faceUp = false): CardAnchor => ({
    x: (rect.left + rect.width / 2 - bounds.left - bounds.width / 2) * unit,
    y: (bounds.top + bounds.height / 2 - rect.top - rect.height / 2) * unit,
    z: 0,
    angle: -angle,
    faceUp,
  });
  const cards = new Map(
    [...state.table, ...state.players.flatMap(({ hand }) => hand)].map((card) => [
      toCardKey(card),
      card,
    ]),
  );
  const cardAt = (
    element: HTMLElement,
    key: Parameters<typeof cards.get>[0],
    faceUp: boolean,
  ): SceneCard => {
    const rect = (
      element.querySelector("img:not([data-card-decoration])") ?? element
    ).getBoundingClientRect();
    const angle = measureAngle(element);
    // A rotated card's bounding box is taller than the card itself.
    const height =
      rect.height / (Math.abs(Math.cos(angle)) + (63 / 88) * Math.abs(Math.sin(angle)));
    hidden.push(element);
    return {
      art: faceUp ? cards.get(key) : undefined,
      origin: anchor(rect, angle, faceUp),
      size: (height * unit) / 2.88,
    };
  };
  const stackAt = (attribute: string, player: string) => find(attribute, player)?.firstElementChild;
  let scene: CardScene;

  if (motion.kind === "deal") {
    const deck = stackAt("draw-pile", motion.dealer);
    if (!deck) return;
    const deckRect = deck.getBoundingClientRect();
    const localHand = find("match-hand", localPlayerId);
    const handLine = localHand ? anchor(localHand.getBoundingClientRect()).y : undefined;
    scene = {
      kind: "deal",
      deck: {
        ...anchor(deckRect),
        z: (state.deck.length + motion.cards.length - 1) * cardPitch,
      },
      deckSize: (deckRect.height * unit) / 2.88,
      cards: motion.cards.flatMap((key) => {
        const table = find("table-card", key);
        const hand = find("hand-card", key);
        const element = table ?? hand;
        if (!element) return [];
        const card = cardAt(element, key, Boolean(table || element.querySelector("img")?.alt));
        if (handLine !== undefined && localHand?.contains(element)) {
          return [
            {
              ...card,
              center: false,
              fan: card.origin,
              origin: { ...card.origin, y: handLine, angle: 0 },
            },
          ];
        }
        return [{ ...card, center: Boolean(table) }];
      }),
    };
  } else if (motion.kind === "play" || motion.kind === "collect") {
    const key = "card" in motion ? motion.card : undefined;
    const hand = key && find("hand-card", key);
    const played = hand && cardAt(hand, key, Boolean(hand.querySelector("img")?.alt));
    // Opponent cards start face down, but reveal the actual artwork in flight.
    if (played && key) played.art = cards.get(key);

    if (motion.kind === "play") {
      const landing = find("table-card", motion.card);
      if (!played || !landing) return;
      const target = cardAt(landing, motion.card, true);
      scene = { kind: "play", card: played, target: target.origin, targetSize: target.size };
    } else {
      const pile = stackAt("collector", motion.player);
      if (!pile) return;
      const pileRect = pile.getBoundingClientRect();
      scene = {
        kind: "collect",
        capture: motion.capture,
        played: played || undefined,
        targets: motion.targets.flatMap((target) => {
          const element = find("table-card", target);
          return element ? [cardAt(element, target, true)] : [];
        }),
        pile: anchor(pileRect),
        pileSize: (pileRect.height * unit) / 2.88,
      };
      if (!scene.targets.length || (scene.capture !== "sweep" && !scene.played)) return;
    }
  } else {
    const groups: Extract<CardScene, { kind: "count" }>["groups"] = [];
    const sources = new Map<string, DOMRect>();
    for (const { player, cards } of motion.piles) {
      if (!cards.length) continue;
      const rect = stackAt("collector", player)?.getBoundingClientRect();
      if (!rect?.width || !rect.height) return;
      sources.set(player, rect);
    }
    for (const { side, quota } of motion.groups) {
      const mouth = find("capture-pocket", String(side));
      // A missing overlay must settle through fallback rather than fly into an
      // invented position or the bonus coin. Measure the actual leather opening.
      if (!mouth) return;
      const rect = mouth.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      groups.push({
        side,
        quota,
        pocket: { mouth: anchor(rect), cardSize: (rect.width * unit * 0.85) / 2.06 },
        cards: motion.piles
          .filter((pile) => pile.side === side)
          .flatMap(({ player, cards }) => {
            if (!cards.length) return [];
            const rect = sources.get(player)!;
            return cards.map((art) => ({
              player,
              art,
              origin: anchor(rect),
              size: (rect.height * unit) / 2.88,
            }));
          }),
      });
    }
    scene = { kind: "count", groups };
  }
  return { scene, hidden };
}
