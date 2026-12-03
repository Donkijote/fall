import gsap from "gsap";
import { Settings } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import woodenDoor from "@/assets/icons/wooden-door.svg";
import landscape from "@/assets/lobby/tavern-match/table-landscape.webp";
import { ActionButton } from "@/components/actions/ActionButton";
import { DeckArtworkContext } from "@/components/cards/useDeckArtwork";
import { Icon } from "@/components/icons/Icon";
import type { CardDeckId } from "@/domain/artwork/decks";
import type { GameMode } from "@/domain/entities/GameState";
import { chooseMatchCardDeck } from "@/infrastructure/adapters/cards/cardArtwork";
import { readGamePreferences } from "@/infrastructure/preferences/gamePreferences";
import { SettingsDialog } from "@/modules/settings";

import { useGSAP } from "@gsap/react";

import { getMatchSeats, simulatedGuests } from "../../../application/matchSeats";
import { MatchSeatMarker, type SeatPlayer } from "../board/MatchSeatMarker";
import { PlayableBoard } from "../board/PlayableBoard";
import { useLocalMatch } from "../flow/useLocalMatch";
import { useMatchBackground } from "../flow/useMatchBackground";
import { useSimulatedLobby } from "../flow/useSimulatedLobby";
import { LeaveMatchDialog } from "../overlays/LeaveMatchDialog";
import { WaitingSign } from "../overlays/WaitingSign";
import { TavernMatchAtmosphere } from "./TavernMatchAtmosphere";

export function TavernMatchArtworkPreload() {
  return (
    <>
      <link rel="preload" as="image" href={landscape} />
    </>
  );
}

type TavernMatchProps = {
  mode: GameMode;
  title: string;
  player: SeatPlayer;
  returning: boolean;
  reducedMotion: boolean;
  cancel: () => void;
};

export function TavernMatch(props: TavernMatchProps) {
  const [deck] = useState(() => chooseMatchCardDeck(readGamePreferences().cardDeck));
  return (
    <DeckArtworkContext value={deck}>
      <TavernMatchContent {...props} deck={deck} />
    </DeckArtworkContext>
  );
}

function TavernMatchContent({
  mode,
  title,
  player,
  returning,
  reducedMotion,
  cancel,
  deck,
}: TavernMatchProps & { deck: CardDeckId }) {
  const seats = getMatchSeats(mode);
  const guestCount = useSimulatedLobby(seats.length, returning);
  const connectedCount = guestCount + 1;
  const ready = connectedCount === seats.length;
  const [waitingFaded, setWaitingFaded] = useState(false);
  const [bonusFeedbackBusy, setBonusFeedbackBusy] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const background = useMatchBackground();
  const leaveButton = useRef<HTMLButtonElement>(null);
  const waitingOverlay = useRef<HTMLDivElement>(null);
  const showWaiting = !ready || (!reducedMotion && !waitingFaded && !background);
  const match = useLocalMatch(
    mode,
    !showWaiting,
    returning,
    reducedMotion,
    leaveOpen || (!background && bonusFeedbackBusy),
    undefined,
    background,
  );

  useLayoutEffect(() => {
    if (background) {
      setBonusFeedbackBusy(false);
    }
    if (ready && (background || reducedMotion)) setWaitingFaded(true);
  }, [background, ready, reducedMotion]);

  const hasBoard = Boolean(match.frame);
  const finished = match.frame?.state.phase === "gameOver" && !match.frame.motion;

  useEffect(() => {
    if (reducedMotion || typeof WebGL2RenderingContext === "undefined") return;
    void import("../../../adapters/three/MatchCardCanvas")
      .then(({ preloadMatchCardArt }) => preloadMatchCardArt(deck))
      .catch(() => {}); // The match canvas handles unavailable graphics.
  }, [reducedMotion, deck]);

  useLayoutEffect(() => {
    if (hasBoard && !returning && !background && document.activeElement === document.body) {
      leaveButton.current?.focus({ preventScroll: true });
    }
  }, [hasBoard, returning, background]);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (
        event.key !== "Escape" ||
        event.defaultPrevented ||
        event.repeat ||
        leaveOpen ||
        settingsOpen ||
        returning
      )
        return;
      if (showWaiting || finished) cancel();
      else setLeaveOpen(true);
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [cancel, finished, leaveOpen, returning, showWaiting, settingsOpen]);

  useGSAP(
    () => {
      if (!ready || !showWaiting || !waitingOverlay.current) return;

      gsap.to(waitingOverlay.current.children, {
        opacity: 0,
        duration: 0.28,
        ease: "sine.inOut",
        onComplete: () => setWaitingFaded(true),
      });
    },
    { scope: waitingOverlay, dependencies: [ready, showWaiting], revertOnUpdate: true },
  );

  return (
    <div
      data-tavern-match=""
      className="[container-type:size] absolute inset-0 isolate overflow-hidden bg-background"
    >
      <div data-tavern-table-scene="" inert={settingsOpen} className="absolute inset-0 isolate">
        <picture
          data-match-artwork=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block"
        >
          <img src={landscape} alt="" className="size-full object-fill" />
        </picture>
        <TavernMatchAtmosphere playing={!reducedMotion && !returning && !background} />
        {match.frame && !background ? (
          <PlayableBoard
            mode={mode}
            title={title}
            player={player}
            frame={match.frame}
            act={match.act}
            completeMotion={match.completeMotion}
            reducedMotion={reducedMotion}
            returning={returning}
            paused={settingsOpen || leaveOpen || bonusFeedbackBusy}
            bonusFeedbackBusy={setBonusFeedbackBusy}
            close={cancel}
            leaveControl={
              <ActionButton
                ref={leaveButton}
                iconOnly
                tone="quiet"
                aria-label="Leave match"
                className="pointer-events-auto col-start-3 row-start-1 text-artwork-foreground drop-shadow-[0_2px_3px_var(--artwork-shadow)] hover:bg-transparent! hover:text-gold"
                onClick={() => setLeaveOpen(true)}
              >
                <Icon icon={woodenDoor} className="size-6" />
              </ActionButton>
            }
          />
        ) : !match.frame ? (
          <ul
            aria-label="Table seats"
            className="pointer-events-none absolute inset-[var(--safe-area-top)_var(--safe-area-right)_var(--safe-area-bottom)_var(--safe-area-left)]"
          >
            {seats.map((position, index) => (
              <MatchSeatMarker
                key={position}
                position={position}
                player={
                  index === 0
                    ? player
                    : index <= guestCount
                      ? simulatedGuests[index - 1]
                      : undefined
                }
                reducedMotion={reducedMotion}
                active={false}
                dealer={false}
              />
            ))}
          </ul>
        ) : null}
      </div>
      {showWaiting && (
        <div
          ref={waitingOverlay}
          data-tavern-match-detail=""
          className="absolute inset-[var(--safe-area-top)_var(--safe-area-right)_var(--safe-area-bottom)_var(--safe-area-left)] z-10 grid place-items-center px-4"
        >
          <WaitingSign
            title={title}
            filled={connectedCount}
            total={seats.length}
            cancel={cancel}
            returning={returning}
          />
        </div>
      )}
      {hasBoard && !returning && (
        <ActionButton
          iconOnly
          tone="quiet"
          aria-label="Settings"
          aria-haspopup="dialog"
          className="absolute top-[max(0.5rem,var(--safe-area-top))] right-[calc(max(var(--safe-area-left),var(--safe-area-right),0.25rem)+2.75rem)] z-20 text-artwork-foreground"
          onClick={() => setSettingsOpen(true)}
        >
          <Settings aria-hidden="true" className="size-6" />
        </ActionButton>
      )}
      <SettingsDialog open={settingsOpen && !returning} onOpenChange={setSettingsOpen} inMatch />
      <LeaveMatchDialog
        open={leaveOpen && !returning}
        setOpen={setLeaveOpen}
        leaveButton={leaveButton}
        leave={cancel}
      />
    </div>
  );
}
