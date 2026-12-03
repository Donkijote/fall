import { FlaskConical, Layers, LayoutGrid } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { Link, useLocation } from "react-router";

import { ActionButton, BronzeArrow, ModalContent, SelectField } from "@/components";
import { BronzeSlider } from "@/components/controls/BronzeSlider";
import { WaxSwitch } from "@/components/controls/WaxSwitch";
import { DialogClose, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  resetGamePreferences,
  updateGamePreferences,
} from "@/infrastructure/preferences/gamePreferences";
import { useGamePreferences } from "@/infrastructure/ui/hooks/useGamePreferences";
import {
  ANIMATION_PLAYGROUND_PATH,
  CARDS_PATH,
  COMPONENT_GALLERY_PATH,
  CREDITS_PATH,
} from "@/routes/Routes";

import { DeckPreferences } from "./DeckPreferences";

export type SettingsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inMatch?: boolean;
};

const rowClassName = "flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3";
const sectionClassName = "text-base";

export function SettingsContent({ open, onOpenChange, inMatch }: SettingsDialogProps) {
  const { volume, muted, motion } = useGamePreferences();
  const id = useId();
  const location = useLocation();
  const creditsLink = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (open && location.state?.focusCredits) {
      const frame = requestAnimationFrame(() => creditsLink.current?.focus());
      return () => cancelAnimationFrame(frame);
    }
  }, [open, location.key, location.state]);

  return (
    <ModalContent className="top-[calc((100dvh+var(--safe-area-top)-var(--safe-area-bottom))/2)] max-h-[calc(100dvh-var(--safe-area-top)-var(--safe-area-bottom)-2rem)] max-w-[min(36rem,calc(100%-2rem-2*max(var(--safe-area-left),var(--safe-area-right))))]! grid-rows-[auto_minmax(0,1fr)_auto] gap-4 overflow-hidden">
      <DialogHeader className="min-h-11 justify-center pr-12">
        <DialogTitle className="text-2xl font-normal">Settings</DialogTitle>
        <DialogDescription className="sr-only">
          Card deck, audio, and accessibility preferences.
        </DialogDescription>
      </DialogHeader>
      <div className="min-h-0 [scrollbar-width:none] overflow-y-auto overscroll-contain [&::-webkit-scrollbar]:hidden">
        <>
          <DeckPreferences inMatch={inMatch} />
          <BronzeArrow tone="faded" className="my-3 h-0.5 w-full" />
          <section aria-labelledby={`${id}-audio`}>
            <h2 id={`${id}-audio`} className={sectionClassName}>
              Audio
            </h2>
            <div className={rowClassName}>
              <Label id={`${id}-volume`} className="font-medium">
                Card effects volume
              </Label>
              <div className="flex w-52 max-w-full items-center gap-3">
                <BronzeSlider
                  aria-labelledby={`${id}-volume`}
                  value={[Math.round(volume * 100)]}
                  onValueChange={(values) =>
                    updateGamePreferences({
                      volume: (Array.isArray(values) ? values[0] : values) / 100,
                    })
                  }
                  min={0}
                  max={100}
                  step={1}
                />
                <output className="w-10 shrink-0 text-right text-xs tabular-nums">
                  {Math.round(volume * 100)}%
                </output>
              </div>
            </div>
            <div className={rowClassName}>
              <Label
                htmlFor={`${id}-mute`}
                className="flex min-h-11 flex-1 cursor-pointer items-center font-medium"
              >
                Mute card effects
              </Label>
              <div className="flex min-h-11 items-center pr-3">
                <WaxSwitch
                  id={`${id}-mute`}
                  checked={muted}
                  onCheckedChange={(checked) => updateGamePreferences({ muted: checked })}
                />
              </div>
            </div>
          </section>
          <BronzeArrow tone="faded" className="my-3 h-0.5 w-full" />
          <section aria-labelledby={`${id}-accessibility`}>
            <h2 id={`${id}-accessibility`} className={sectionClassName}>
              Accessibility
            </h2>
            <div className={rowClassName}>
              <div>
                <Label id={`${id}-motion`} className="font-medium">
                  Motion
                </Label>
                <p id={`${id}-motion-description`} className="mt-1 text-xs text-muted-foreground">
                  Follow your device or reduce motion in Fall.
                </p>
              </div>
              <SelectField
                value={motion}
                onValueChange={(value) => {
                  if (value === "system" || value === "reduced")
                    updateGamePreferences({ motion: value });
                }}
                options={[
                  { value: "system", label: "System" },
                  { value: "reduced", label: "Reduced" },
                ]}
                triggerProps={{
                  "aria-labelledby": `${id}-motion`,
                  "aria-describedby": `${id}-motion-description`,
                  className: "min-h-11 min-w-32",
                }}
              />
            </div>
          </section>
          <BronzeArrow tone="faded" className="my-3 h-0.5 w-full" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ActionButton
              tone="quiet"
              onClick={() => {
                resetGamePreferences();
              }}
            >
              Reset preferences
            </ActionButton>
            {import.meta.env.DEV && !inMatch && (
              <div role="group" aria-label="Development tools" className="flex flex-wrap gap-2">
                <ActionButton
                  tone="quiet"
                  nativeButton={false}
                  role="link"
                  render={<Link to={CARDS_PATH} onClick={() => onOpenChange(false)} />}
                >
                  <Layers aria-hidden="true" />
                  Card collection
                </ActionButton>
                <ActionButton
                  tone="quiet"
                  nativeButton={false}
                  role="link"
                  render={
                    <Link to={ANIMATION_PLAYGROUND_PATH} onClick={() => onOpenChange(false)} />
                  }
                >
                  <FlaskConical aria-hidden="true" />
                  Animation playground
                </ActionButton>
                <ActionButton
                  tone="quiet"
                  nativeButton={false}
                  role="link"
                  render={<Link to={COMPONENT_GALLERY_PATH} onClick={() => onOpenChange(false)} />}
                >
                  <LayoutGrid aria-hidden="true" />
                  Component gallery
                </ActionButton>
              </div>
            )}
          </div>
        </>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {!inMatch && (
          <ActionButton
            tone="quiet"
            nativeButton={false}
            render={
              <Link ref={creditsLink} to={CREDITS_PATH} onClick={() => onOpenChange(false)} />
            }
            role="link"
          >
            Credits & licenses
          </ActionButton>
        )}
        <DialogClose render={<ActionButton tone="primary" />}>Done</DialogClose>
      </div>
    </ModalContent>
  );
}
