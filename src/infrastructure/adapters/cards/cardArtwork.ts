import {
  cardDecks,
  defaultCardDeck,
  type CardDeckId,
  type CardDeckPreference,
} from "@/domain/artwork/decks";
import type { Rank, Suit } from "@/domain/entities/Card";
import { createDeck } from "@/domain/rules/deck";
import { readGamePreferences } from "@/infrastructure/preferences/gamePreferences";

const images = import.meta.glob<string>("@/assets/cards/decks/*/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const available = new Set(
  cardDecks
    .filter(
      ({ id }) =>
        Boolean(images[`/src/assets/cards/decks/${id}/back.webp`]) &&
        createDeck().every(({ suit, rank }) =>
          Boolean(images[`/src/assets/cards/decks/${id}/${suit}-${rank}.webp`]),
        ),
    )
    .map(({ id }) => id),
);

export function isCardDeckAvailable(deck: CardDeckId) {
  return available.has(deck);
}
export function resolveCardDeck(deck: CardDeckPreference): CardDeckId {
  return deck !== "random" && available.has(deck) ? deck : defaultCardDeck;
}
// Resolve once at the match boundary, never from a card render or texture lookup.
export function chooseMatchCardDeck(
  preference: CardDeckPreference,
  random = Math.random,
): CardDeckId {
  if (preference !== "random") return resolveCardDeck(preference);
  const complete = cardDecks.filter(({ id }) => available.has(id));
  return complete[Math.floor(random() * complete.length)]?.id ?? defaultCardDeck;
}
export function getCardFaceUrl(
  suit: Suit,
  rank: Rank,
  deck: CardDeckId = resolveCardDeck(readGamePreferences().cardDeck),
) {
  return images[`/src/assets/cards/decks/${deck}/${suit}-${rank}.webp`];
}
export function getCardBackUrl(deck: CardDeckId = resolveCardDeck(readGamePreferences().cardDeck)) {
  return images[`/src/assets/cards/decks/${deck}/back.webp`];
}
export function getCardArtwork(deck: CardDeckId = resolveCardDeck(readGamePreferences().cardDeck)) {
  return {
    face: getCardFaceUrl("coins", 1, deck),
    back: getCardBackUrl(deck),
    label: "ACE OF COINS",
  };
}
export function getCardFaceUrls(
  deck: CardDeckId = resolveCardDeck(readGamePreferences().cardDeck),
) {
  return createDeck().map(({ suit, rank }) => getCardFaceUrl(suit, rank, deck));
}
