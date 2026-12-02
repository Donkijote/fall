import { useState } from "react";

import { ActionButton } from "@/components/actions/ActionButton";
import { ChoiceButton } from "@/components/controls/ChoiceButton";
import { FramedCard } from "@/components/surfaces/FramedCard";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { isSingFamily, type SingFamily } from "@/domain/rules/singFamilies";

import { singDeclarationOptions } from "../../../../application/singPresentation";
import { SingChoiceArtwork } from "./SingChoiceArtwork";

export function SingDeclarationChoice({
  disabled,
  allowOptional,
  declare,
}: {
  disabled: boolean;
  allowOptional: boolean;
  declare: (claim: SingFamily | null) => void;
}) {
  const [selected, setSelected] = useState<SingFamily | null>(null);
  const choices = singDeclarationOptions(allowOptional);
  const claim = choices.some((choice) => choice.family === selected) ? selected : null;
  return (
    <FramedCard className="absolute top-[40%] left-1/2 z-30 w-[min(94%,38rem)] -translate-1/2 gap-2 p-2 sm:p-3 lg:w-[min(94%,44rem)] [&_*]:transition-none [@media(max-height:450px)]:p-2">
      <fieldset disabled={disabled} className="grid justify-items-center gap-2">
        <legend className="mb-1 w-full text-center title-type text-sm">Choose your Sing</legend>
        <ToggleGroup
          disabled={disabled}
          value={claim ? [claim] : []}
          onValueChange={([value]) => setSelected(isSingFamily(value) ? value : null)}
          aria-label="Sing to declare"
          className="grid w-full grid-cols-7 items-stretch gap-1 lg:items-center"
        >
          {choices.map(({ family, name }) => (
            <ChoiceButton
              key={family}
              value={family}
              aria-label={name}
              className="grid h-full min-h-16 min-w-11 content-center justify-items-center gap-1 px-1 py-1 text-[0.5625rem] leading-tight sm:text-[0.625rem] lg:h-auto lg:min-h-14 lg:content-normal lg:text-xs"
            >
              <SingChoiceArtwork family={family} />
              <span className="w-full text-center title-type font-normal [overflow-wrap:anywhere] whitespace-normal">
                {name}
              </span>
            </ChoiceButton>
          ))}
        </ToggleGroup>
        <p className="text-center text-xs text-muted-foreground">
          One declaration per deal. An incorrect Sing costs 1 point.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <ActionButton
            tone="primary"
            disabled={disabled || !claim}
            onClick={() => {
              if (claim) declare(claim);
            }}
          >
            Declare Sing
          </ActionButton>
          <ActionButton tone="outline" disabled={disabled} onClick={() => declare(null)}>
            No Sing
          </ActionButton>
        </div>
      </fieldset>
    </FramedCard>
  );
}
