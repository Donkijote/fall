import { cn } from "cn";
import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";

import { Callout } from "@/components/surfaces/Callout";
import type { GameMode, GameState } from "@/domain/entities/GameState";
import { toCardKey } from "@/domain/helpers/card";
import { needsSingDeclaration } from "@/domain/services/singDeclarations";

import { useGSAP } from "@gsap/react";

import {
  declareMatchSing,
  localPlayerId,
  playMatchCard,
  type MatchFrame,
} from "../../../application/localMatch";
import {
  getActiveSeatPlayer,
  getMatchSeats,
  simulatedGuests,
} from "../../../application/matchSeats";
import { BonusArtworkPreload } from "../flow/awards/BonusArtworkPreload";
import { CleanTableCelebration } from "../flow/cleanTable/CleanTableCelebration";
import { useCleanTableFeedback } from "../flow/cleanTable/useCleanTableFeedback";
import { MatchMotionLayer } from "../flow/MatchMotionLayer";
import { MatchPointsLayer } from "../flow/MatchPointsLayer";
import { MatchSingLayer } from "../flow/sings/MatchSingLayer";
import { SingDeclarationChoice } from "../flow/sings/SingDeclarationChoice";
import { PerfectTableAward } from "../flow/tableBonus/PerfectTableAward";
import { TableBonusFlames } from "../flow/tableBonus/TableBonusFlames";
import { useOpeningTableBonus } from "../flow/tableBonus/useOpeningTableBonus";
import { useScorePresentation } from "../flow/useScorePresentation";
import { MatchResult } from "../overlays/MatchResult";
import { MatchSeatCards, MatchTableCards } from "./MatchBoardCards";
import { MatchControls } from "./MatchControls";
import { MatchScoreboard } from "./MatchScoreboard";
import { MatchSeatMarker, type SeatPlayer } from "./MatchSeatMarker";

export function PlayableBoard({
  mode,
  title,
  player,
  frame,
  act,
  completeMotion,
  reducedMotion,
  returning,
  paused,
  close,
  leaveControl,
  bonusFeedbackBusy,
}: {
  mode: GameMode;
  title: string;
  player: SeatPlayer;
  frame: MatchFrame;
  act: (transition: (state: GameState) => MatchFrame[]) => void;
  completeMotion: () => void;
  reducedMotion: boolean;
  returning: boolean;
  paused: boolean;
  close: () => void;
  leaveControl: ReactNode;
  bonusFeedbackBusy?: (busy: boolean) => void;
}) {
  const presentationRoot = useRef<HTMLDivElement>(null);
  const points = useScorePresentation(frame, reducedMotion);
  const hud = useRef<HTMLDivElement>(null);
  const scope = useRef<HTMLDivElement>(null);
  const restoreHandFocus = useRef(false);
  const bonus = useOpeningTableBonus(frame, scope, reducedMotion, returning);
  const { state, motion } = frame;
  const clean = useCleanTableFeedback(
    points.pending[0],
    points.busy,
    scope,
    reducedMotion,
    returning || Boolean(motion) || Boolean(frame.snapshot),
  );
  const feedbackBusy = bonus.busy || clean.busy;
  useLayoutEffect(() => {
    bonusFeedbackBusy?.(feedbackBusy || points.pending.length > 0);
  }, [feedbackBusy, points.pending.length, bonusFeedbackBusy]);
  const seats = getMatchSeats(mode);
  const activePlayer = getActiveSeatPlayer(frame);
  const landing =
    motion?.kind === "play"
      ? state.players
          .find(({ id }) => id === motion.player)
          ?.hand.find((card) => toCardKey(card) === motion.card)
      : undefined;
  const canPlay =
    !returning &&
    !motion &&
    !feedbackBusy &&
    !points.busy &&
    !paused &&
    state.phase === "play" &&
    state.currentPlayer === localPlayerId &&
    !needsSingDeclaration(state, localPlayerId);
  const ownDeclaration = state.singDeal?.declarations.find(
    (entry) => entry.playerId === localPlayerId,
  );
  const incorrectDeclaration =
    !!ownDeclaration?.claimedFamily &&
    !ownDeclaration.match &&
    state.currentPlayer === localPlayerId &&
    state.players.find((player) => player.id === localPlayerId)?.hand.length === 3;
  const finished = !motion && !points.busy && !clean.busy && state.phase === "gameOver";

  useGSAP(
    () => {
      if (!reducedMotion) gsap.from(hud.current, { opacity: 0, duration: 0.28, ease: "sine.out" });
    },
    { scope: hud },
  );

  useLayoutEffect(() => {
    if (!returning && canPlay && restoreHandFocus.current) {
      restoreHandFocus.current = false;
      if (document.activeElement === document.body) {
        scope.current
          ?.querySelector<HTMLButtonElement>('[data-match-hand="local"] button')
          ?.focus({ preventScroll: true });
      }
    }
  }, [canPlay, returning]);

  function playerName(id: string) {
    if (id === localPlayerId) return "You";
    return simulatedGuests[state.players.findIndex((seat) => seat.id === id) - 1]?.name ?? id;
  }

  function sideName(side: string) {
    if (state.scores.type === "team") return side === "1" ? "Your team" : "Opponents";
    const owner = state.players.find(({ team }) => String(team) === side);
    return owner ? playerName(owner.id) : side;
  }

  return (
    <>
      <div ref={presentationRoot} className="absolute inset-0" inert={returning || finished}>
        <BonusArtworkPreload />
        <h1 className="sr-only">{title}</h1>
        <div
          ref={hud}
          className="pointer-events-none absolute inset-x-[max(var(--safe-area-left),var(--safe-area-right),0.25rem)] top-[calc(var(--safe-area-top)+0.25rem)] z-10 grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-start"
        >
          <div
            className={cn(
              "col-start-2 justify-self-center",
              mode !== "1vs2" &&
                "col-span-2 col-start-1 justify-self-start lg:col-span-1 lg:col-start-2 lg:justify-self-center",
            )}
          >
            <MatchScoreboard
              state={state}
              sideName={sideName}
              displayed={points.displayed}
              reducedMotion={reducedMotion}
            />
          </div>
          {leaveControl}
        </div>
        <div ref={scope} className="[container-type:size] absolute inset-0">
          <MatchTableCards
            cards={state.table}
            landing={landing}
            opening={Boolean(motion?.kind === "deal" && motion.openingTable)}
          />
          <ul
            aria-label="Table seats"
            className="pointer-events-none absolute inset-[var(--safe-area-top)_var(--safe-area-right)_var(--safe-area-bottom)_var(--safe-area-left)]"
          >
            {state.players.map((seat, index) => {
              const position = seats[index];
              return (
                <MatchSeatMarker
                  key={position}
                  playerId={seat.id}
                  position={position}
                  player={index === 0 ? player : simulatedGuests[index - 1]}
                  reducedMotion
                  active={seat.id === activePlayer}
                  dealer={seat.id === state.dealer}
                  scoreSide={String(seat.team)}
                >
                  <MatchSeatCards
                    hand={seat.hand}
                    collected={seat.collected.length}
                    deck={seat.id === state.dealer ? state.deck.length : undefined}
                    player={seat.id}
                    local={index === 0}
                    canPlay={canPlay}
                    reducedMotion={reducedMotion}
                    play={(card) => {
                      restoreHandFocus.current = Boolean(
                        scope.current
                          ?.querySelector('[data-match-hand="local"]')
                          ?.contains(document.activeElement),
                      );
                      act((current) => playMatchCard(current, localPlayerId, card));
                    }}
                    align={
                      position === "bottom" || position === "top"
                        ? "center"
                        : position === "right" || position === "upper-right"
                          ? "right"
                          : "left"
                    }
                  />
                </MatchSeatMarker>
              );
            })}
          </ul>
          {!motion && needsSingDeclaration(state, localPlayerId) && !returning && (
            <SingDeclarationChoice
              allowOptional={state.config.allowOptional}
              disabled={paused || feedbackBusy || points.busy}
              declare={(declared) => {
                restoreHandFocus.current = true;
                act((current) => declareMatchSing(current, localPlayerId, declared));
              }}
            />
          )}
          <MatchSingLayer
            board={scope}
            frame={frame}
            reducedMotion={reducedMotion}
            returning={returning}
            complete={completeMotion}
            sideName={sideName}
            playerName={playerName}
          />
          <MatchControls
            frame={frame}
            sideName={sideName}
            act={act}
            reducedMotion={reducedMotion}
            returning={returning}
            paused={paused}
          />
          {bonus.session?.deal.award && !bonus.session.cleared && !returning && (
            <>
              {!reducedMotion && (
                <TableBonusFlames
                  board={scope}
                  effects={bonus.session.effects}
                  cards={bonus.session.cards}
                />
              )}
              <PerfectTableAward award={bonus.session.deal.award} />
            </>
          )}
          {!returning && clean.award && <CleanTableCelebration award={clean.award} />}
          <MatchMotionLayer
            board={scope}
            frame={frame}
            reducedMotion={reducedMotion}
            returning={returning}
            complete={completeMotion}
            openingTable={
              motion?.kind === "deal" && motion.openingTable ? bonus.playback : undefined
            }
          />
        </div>
        <MatchPointsLayer
          board={presentationRoot}
          award={clean.hold ? undefined : points.pending[0]}
          reducedMotion={reducedMotion}
          returning={returning}
          sideName={sideName}
          arrive={(id, message) => {
            if (points.pending[0]?.id !== id) return;
            points.arrive(id, message);
            bonus.clearAward(id);
          }}
        />
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={cn(
            "pointer-events-none absolute inset-x-4 top-[23%] z-30 mx-auto w-fit max-w-[calc(100%-2rem)] text-center text-sm",
            !incorrectDeclaration &&
              "rounded-md bg-background/90 px-3 py-2 text-foreground shadow-md",
            !reducedMotion && !incorrectDeclaration && "sr-only",
            (motion?.kind === "sing-declaration" || motion?.kind === "sing-result") && "sr-only",
            !points.announcement && !clean.award && !incorrectDeclaration && "sr-only",
          )}
        >
          {incorrectDeclaration ? (
            <Callout tone="warning" className="text-left">
              <p className="title-type font-normal">Incorrect Sing declaration</p>
              <p className="text-primary">-1 point</p>
            </Callout>
          ) : clean.award ? (
            `Clean table! ${sideName(clean.award.side)} +${clean.award.amount} points.`
          ) : (
            points.announcement
          )}
        </div>
      </div>
      {finished && (
        <MatchResult
          state={state}
          sideName={sideName}
          reducedMotion={reducedMotion}
          returning={returning}
          close={close}
        />
      )}
    </>
  );
}
