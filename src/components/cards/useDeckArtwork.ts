import { createContext, useContext } from "react";

import type { CardDeckId } from "@/domain/artwork/decks";
import { getCardArtwork, resolveCardDeck } from "@/infrastructure/adapters/cards/cardArtwork";
import { useGamePreferences } from "@/infrastructure/ui/hooks/useGamePreferences";
export const DeckArtworkContext = createContext<CardDeckId | null>(null);

export function useDeckArtwork() {
  const { cardDeck } = useGamePreferences();
  const matchDeck = useContext(DeckArtworkContext);
  const deck = matchDeck ?? resolveCardDeck(cardDeck);
  return { deck, ...getCardArtwork(deck) };
}
