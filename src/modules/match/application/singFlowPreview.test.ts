import { toCardKey } from "@/domain/helpers/card";
import { singFamily } from "@/domain/rules/singFamilies";
import { bestHand } from "@/domain/services/resolveHands";
import { needsSingDeclaration } from "@/domain/services/singDeclarations";

import { declareMatchSing, playMatchCard, type MatchFrame } from "./localMatch";
import { singFlowExamples, singFlowPreview } from "./singFlowPreview";

test.each(["1vs1", "1vs2", "2vs2"] as const)(
  "all %s flow examples use a full unique deck and resolve through live transitions",
  (mode) => {
    for (const winner of ["local", "opponent"] as const)
      for (const example of Object.keys(singFlowExamples) as (keyof typeof singFlowExamples)[]) {
        let state = singFlowPreview(mode, example, winner)[0].state;
        const all = [
          ...state.deck,
          ...state.table,
          ...state.players.flatMap((player) => player.hand),
        ].map(toCardKey);
        expect(all.length).toBe(40);
        expect(new Set(all).size).toBe(40);
        let frames: MatchFrame[] = [];
        for (let turn = 0; turn < state.players.length * 3; turn++) {
          const active = state.players.find((player) => player.id === state.currentPlayer)!;
          if (needsSingDeclaration(state, active.id))
            state = declareMatchSing(
              state,
              active.id,
              example === "none"
                ? null
                : (singFamily(bestHand(active.hand, state.config.allowOptional)?.name ?? "") ??
                    null),
            ).at(-1)!.state;
          frames = playMatchCard(state, active.id, active.hand[0]);
          state = frames.at(-1)!.state;
        }
        const result = frames.find((frame) => frame.singResolution)?.singResolution;
        expect(frames.some((frame) => frame.motion?.kind === "sing-result")).toBe(false);
        if (example === "none") expect(result).toBeUndefined();
        else {
          if (!result) throw Error("Expected resolved Sing");
          expect(result.name).toBe(
            example === "instant" || example === "five"
              ? "Three of a Kind"
              : example === "tie" || example === "optional"
                ? "Pair of 12"
                : "Big House",
          );
          expect(result.player).toBe(winner === "local" ? "local" : "bot-1");
          expect(result.matchWinning).toBe(example === "instant");
          expect(result.side).toBe(winner === "local" ? "1" : "2");
        }
      }
  },
);
