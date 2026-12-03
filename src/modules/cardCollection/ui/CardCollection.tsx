import { useState } from "react";
import { Link } from "react-router";

import { DeckPicker } from "@/components/cards/DeckPicker";
import { DeckArtworkContext } from "@/components/cards/useDeckArtwork";
import { HallReturnAction } from "@/components/navigation/HallReturnAction";
import { defaultCardDeck } from "@/domain/artwork/decks";
import { cardDecks } from "@/domain/artwork/decks";
import { getCardBackUrl } from "@/infrastructure/adapters/cards/cardArtwork";
import { HOME_PATH } from "@/routes/Routes";

import { DeckCards } from "./components/DeckCards";

export function CardCollection() {
  const [deck, setDeck] = useState(defaultCardDeck);
  const back = getCardBackUrl(deck);
  const selected = cardDecks.find(({ id }) => id === deck)!;
  return (
    <main className="h-dvh overflow-y-auto bg-background px-4 pt-[max(1.5rem,var(--safe-area-top))] pb-[max(1.5rem,var(--safe-area-bottom))] text-foreground lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8">
        <header className="grid gap-4">
          <HallReturnAction render={<Link to={HOME_PATH} />} className="w-fit justify-self-start" />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-3xl">Card collection</h1>
            <DeckPicker value={deck} onValueChange={setDeck} />
          </div>
          <div className="flex items-center gap-4">
            <img
              src={back}
              alt={`${selected.name} shared card back`}
              className="aspect-[63/88] w-16 drop-shadow-sm"
              draggable={false}
            />
            <div className="grid gap-1">
              <h2 className="text-xl">{selected.name}</h2>
              <p className="text-sm text-muted-foreground">{selected.description}</p>
              <p className="text-sm text-muted-foreground">
                40 faces · one shared back. Choose your match preference in Settings.
              </p>
            </div>
          </div>
        </header>
        <DeckArtworkContext value={deck}>
          <DeckCards />
        </DeckArtworkContext>
      </div>
    </main>
  );
}
