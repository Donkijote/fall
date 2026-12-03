import { useState } from "react";

import { ActionButton, SelectField } from "@/components";
import { DeckPicker } from "@/components/cards/DeckPicker";
import { SuitGlyph } from "@/components/cards/SuitGlyph";
import { cardDecks, isCardDeckId } from "@/domain/artwork/decks";
import {
  getCardBackUrl,
  isCardDeckAvailable,
  resolveCardDeck,
} from "@/infrastructure/adapters/cards/cardArtwork";
import { updateGamePreferences } from "@/infrastructure/preferences/gamePreferences";
import { useGamePreferences } from "@/infrastructure/ui/hooks/useGamePreferences";

export function DeckPreferences({ inMatch = false }: { inMatch?: boolean }) {
  const { cardDeck } = useGamePreferences();
  const [preview, setPreview] = useState(() => resolveCardDeck(cardDeck));
  const selected = cardDecks.find(({ id }) => id === preview)!;
  const preference =
    cardDeck === "random" ? "Random" : cardDecks.find(({ id }) => id === cardDeck)!.name;

  return (
    <section aria-label="Cards" className="grid gap-3">
      <h2 className="text-base">Cards</h2>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">Card deck</span>
        <SelectField
          value={cardDeck}
          options={[
            { value: "random", label: "Random" },
            ...cardDecks.map(({ id, name }) => ({
              value: id,
              label: name,
              disabled: !isCardDeckAvailable(id),
            })),
          ]}
          onValueChange={(value) => {
            if (value === "random" || isCardDeckId(value))
              updateGamePreferences({ cardDeck: value });
          }}
          triggerProps={{ "aria-label": "Card deck", className: "min-h-11 min-w-44" }}
        />
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        Selected: {preference}. Random chooses one complete deck for each new match.
        {inMatch
          ? " Deck changes apply to your next match; this match keeps its artwork. Play and timers continue while Settings is open."
          : " Deck changes apply to your next match."}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">Preview a deck</span>
        <DeckPicker value={preview} onValueChange={setPreview} label="Preview deck" />
      </div>
      <div aria-label={`${selected.name} artwork preview`} className="grid grid-cols-5 gap-2">
        <SuitGlyph deck={preview} suit="coins" rank={1} className="w-full" />
        <SuitGlyph deck={preview} suit="cups" rank={10} className="w-full" />
        <SuitGlyph deck={preview} suit="swords" rank={11} className="w-full" />
        <SuitGlyph deck={preview} suit="clubs" rank={12} className="w-full" />
        <img
          src={getCardBackUrl(preview)}
          alt={`${selected.name} card back`}
          className="w-full"
          draggable={false}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        {selected.description} Previewing does not change your selection.
      </p>
      <ActionButton
        tone="quiet"
        className="justify-self-start"
        onClick={() => updateGamePreferences({ cardDeck: preview })}
      >
        Use {selected.name}
      </ActionButton>
    </section>
  );
}
