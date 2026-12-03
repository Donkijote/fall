import { useEffect, useState } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router";

import { HallReturnAction } from "@/components/navigation/HallReturnAction";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCardAudio } from "@/infrastructure/ui/hooks/useCardAudio";
import { ArtworkGate } from "@/modules/assetLoading";
import { GAME_PATH, LOCAL_MATCH_ID } from "@/routes/Routes";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";

import { TavernFormatCard } from "./components/TavernFormatCard";
import { tavernFormats } from "./components/tavernFormats";
import { TavernRoom } from "./components/TavernRoom";
import { useMatchTravel } from "./components/useMatchTravel";
import { useTavernMotion } from "./components/useTavernMotion";

const tavernArtwork = Object.values(
  import.meta.glob<string>(["/src/assets/lobby/tavern/*.webp"], {
    eager: true,
    query: "?url",
    import: "default",
  }),
);

type TavernPickerProps = {
  open: boolean;
  canPlay: boolean;
  origin?: HTMLElement | null;
  onClose: () => void;
};

export function TavernPicker({ open, canPlay, origin, onClose }: TavernPickerProps) {
  const [artworkReady, setArtworkReady] = useState(false);
  useEffect(() => {
    if (!open) setArtworkReady(false);
  }, [open]);
  const [selectedFormat, setSelectedFormat] = useState<string | null>(null);
  const [popup, setPopup] = useState<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const audio = useCardAudio(open && canPlay);
  const location = useLocation();
  const navigationType = useNavigationType();
  const openedFromUrl = Boolean(new URLSearchParams(location.search).get("bottomSidebar"));
  const focusMode =
    navigationType === "REPLACE"
      ? tavernFormats.find(({ mode }) => mode === location.state?.returnFocusMode)?.mode
      : undefined;
  const { dismiss } = useTavernMotion(popup, origin, Boolean(focusMode), artworkReady);
  const { departing, depart } = useMatchTravel(popup);

  return (
    <Dialog
      open={open && canPlay}
      onOpenChange={(nextOpen, details) => {
        if (nextOpen) return;
        if (departing) {
          details.cancel();
          return;
        }
        dismiss(() => {
          setSelectedFormat(null);
          onClose();
          if (openedFromUrl) {
            const params = new URLSearchParams(location.search);
            params.delete("bottomSidebar");
            navigate({ search: params.toString(), hash: location.hash }, { replace: true });
          }
        });
      }}
    >
      <DialogPortal>
        <DialogPrimitive.Popup
          ref={setPopup}
          initialFocus={
            focusMode
              ? () =>
                  popup?.querySelector<HTMLButtonElement>(`[data-tavern-mode="${focusMode}"]`) ??
                  undefined
              : openedFromUrl
                ? () => popup ?? false
                : undefined
          }
          finalFocus={origin ? () => origin : undefined}
          aria-label="Tavern"
          data-departing={departing}
          className="fixed inset-0 z-50 h-dvh overflow-clip outline-none data-[departing=true]:bg-artwork-shadow"
        >
          <ArtworkGate urls={tavernArtwork} exit={onClose} onReady={() => setArtworkReady(true)}>
            <TavernRoom />
            {origin && (
              <div
                data-tavern-zoom=""
                aria-hidden="true"
                inert
                className="pointer-events-none invisible absolute z-10"
              />
            )}
            <div
              data-tavern-picker-content=""
              inert={departing}
              className="relative size-full overflow-y-auto overscroll-contain"
            >
              <div className="mx-auto flex min-h-full max-w-7xl flex-col px-[calc(1rem+var(--safe-area-left))] pt-[calc(0.25rem+var(--safe-area-top))] pr-[calc(1rem+var(--safe-area-right))] pb-[calc(0.5rem+var(--safe-area-bottom))] lg:pt-[calc(0.75rem+var(--safe-area-top))] lg:pb-[calc(1rem+var(--safe-area-bottom))]">
                <header
                  data-tavern-chrome=""
                  className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2"
                >
                  <HallReturnAction
                    overArtwork
                    render={<DialogClose />}
                    className="justify-self-start py-1 max-[420px]:px-2.5 max-[375px]:[&_[data-hall-return-label]]:sr-only"
                  />
                  <DialogTitle className="artwork-title text-2xl font-normal lg:text-[clamp(1.5rem,4vw,3.35rem)]">
                    Tavern
                  </DialogTitle>
                  <DialogDescription className="sr-only">Choose a match format.</DialogDescription>
                </header>
                <div className="mx-auto my-auto grid w-full max-w-[min(100%,calc(var(--tavern-card-height)*2.2))] grid-cols-3 items-start gap-[clamp(0.75rem,2vw,2rem)] py-1 [--tavern-card-height:clamp(6.5rem,calc(100dvh_-_9.25rem_-_var(--safe-area-top)_-_var(--safe-area-bottom)),13rem)] lg:py-4 lg:[--tavern-card-height:clamp(9rem,44dvh,27rem)]">
                  {tavernFormats.map((format) => (
                    <TavernFormatCard
                      key={format.title}
                      {...format}
                      selected={selectedFormat === format.title}
                      onTouchFocus={(selected) => setSelectedFormat(selected ? format.title : null)}
                      onActivate={() => {
                        audio.current?.unlock();
                        depart(() =>
                          navigate(`${GAME_PATH}/${LOCAL_MATCH_ID}?mode=${format.mode}`, {
                            state: { fromTavern: true },
                          }),
                        );
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </ArtworkGate>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}
