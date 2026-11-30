import { ArrowLeft, Play, RotateCcw } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Link } from "react-router";

import { SelectField, TextInput } from "@/components";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RULES } from "@/domain/constants/rules";
import {
  ScoreAwardsPreview,
  TableBonusPreview,
  CleanTablePreview,
  PairSingPreview,
} from "@/modules/match";
import { HOME_PATH } from "@/routes/Routes";

import { createHowlerAudio } from "../adapters/audio/howlerAudio";
import { createZustandLabState } from "../adapters/state/zustandLabState";
import { LabViewport } from "../adapters/three/LabViewport";
import { MotionContext } from "../adapters/three/MotionSettings";
import { lessonsByStudy, studies, type PlaygroundExperiment } from "../application/catalog";
import { createLab } from "../application/lab";
import type { CardDropEffect, Experiment, Study } from "../application/lab";

type Settings = {
  speed: number;
  ease: string;
  rate: number;
  dpr: number;
  perf: boolean;
  effect: CardDropEffect;
  countTotal: number;
  countQuota: number;
};
const defaults: Settings = {
  speed: 1,
  ease: "original",
  rate: 110,
  dpr: 2,
  perf: false,
  effect: "plain",
  countTotal: 26,
  countQuota: RULES.modeQuotas.duel.quota,
};

// State-driven effects can start in their target state before the next frame.
// Timelines start after their subscribers have attached to the new lab.
const stateDrivenExperiments = new Set<Experiment>([
  "drop-card",
  "shatter-card",
  "drop-hot-card",
  "drop-flame-card",
  "drop",
  "reset-table",
  "count-cards",
]);

// Reset the lab without replacing the viewport or its WebGL context.
function createPreview(
  audio: ReturnType<typeof createHowlerAudio>,
  revision: number,
  effect: CardDropEffect,
  experiment?: Experiment,
) {
  const state = createZustandLabState();
  // Dependent studies start from a settled dealt hand on every replay.
  if (
    experiment === "play-card" ||
    experiment === "fall-capture" ||
    experiment === "capture-card" ||
    experiment === "cascade-capture"
  ) {
    state.update((current) => ({ ...current, tableDeals: 1 }));
  }
  if (experiment === "capture-card" || experiment === "cascade-capture") {
    state.update((current) => ({
      ...current,
      centerDeals: 1,
      activeCaptureMode: experiment === "cascade-capture" ? "cascade" : "card",
    }));
  }
  const lab = createLab(state, audio);
  lab.setCaptureIntensity(effect);
  const immediate = experiment !== undefined && stateDrivenExperiments.has(experiment);
  if (immediate) lab.run(experiment);
  return { revision, experiment, autoplay: immediate ? undefined : experiment, lab };
}

export function AnimationPlayground() {
  const [audio] = useState(createHowlerAudio);
  const [study, setStudy] = useState<Study | "points" | "sings">("card");
  const [selected, setSelected] = useState<PlaygroundExperiment>("flip");
  const [settings, setSettings] = useState(defaults);
  const [preview, setPreview] = useState(() => createPreview(audio, 0, settings.effect));
  const { lab } = preview;
  const state = useSyncExternalStore(lab.subscribe, lab.getState);
  const lessons = study === "points" || study === "sings" ? [] : lessonsByStudy[study];

  useEffect(() => () => audio.dispose(), [audio]);

  function updateSettings(patch: Partial<Settings>) {
    audio.stop();
    audio.prepare();
    setSettings((current) => ({ ...current, ...patch }));
    setPreview((current) =>
      createPreview(
        audio,
        current.revision + 1,
        patch.effect ?? settings.effect,
        current.experiment,
      ),
    );
  }

  function play() {
    if (selected === "table-bonus" || selected === "clean-table") return;
    audio.stop();
    audio.prepare();
    setPreview((current) => createPreview(audio, current.revision + 1, settings.effect, selected));
  }

  return (
    <main className="h-dvh overflow-y-auto bg-background text-foreground">
      <div className="mx-auto max-w-[100rem] space-y-6 p-4 sm:p-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-3">
            <Link
              to={HOME_PATH}
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" /> Back to The Fall
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl">Animation playground</h1>
              <Badge variant="secondary">Development only</Badge>
            </div>
          </div>
        </header>
        <Tabs
          value={study}
          onValueChange={(value) => {
            audio.stop();
            const nextStudy = value as Study | "points" | "sings";
            setStudy(nextStudy);
            if (nextStudy !== "points" && nextStudy !== "sings")
              setSelected(lessonsByStudy[nextStudy][0].experiment);
            setPreview((current) => createPreview(audio, current.revision + 1, settings.effect));
          }}
          className="gap-6"
        >
          <TabsList
            aria-label="Animation studies"
            className="flex-wrap group-data-horizontal/tabs:h-auto"
          >
            {studies.map((item) => (
              <TabsTrigger key={item.value} value={item.value}>
                {item.label}
                <Badge variant="outline">{lessonsByStudy[item.value].length}</Badge>
              </TabsTrigger>
            ))}
            <TabsTrigger value="points">Points</TabsTrigger>
            <TabsTrigger value="sings">Sings</TabsTrigger>
          </TabsList>
          <TabsContent value={study} keepMounted>
            {study === "sings" ? (
              <Card>
                <CardHeader>
                  <CardTitle className="title-type font-normal">
                    <h2>Pair declaration</h2>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    A parchment scroll opens beside the active player. Two companions emerge from
                    its edges and meet face to face before the scroll rolls closed.
                  </p>
                </CardHeader>
                <CardContent>
                  <PairSingPreview />
                </CardContent>
              </Card>
            ) : study === "points" ? (
              <Card>
                <CardHeader>
                  <CardTitle className="title-type font-normal">
                    <h2>Earned points</h2>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Choose a format and trigger an award to watch it travel into the scoreboard.
                    Queue several awards or reset the scene to replay from zero.
                  </p>
                </CardHeader>
                <CardContent>
                  <ScoreAwardsPreview />
                </CardContent>
              </Card>
            ) : (
              <div className="grid items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)_18rem]">
                <Card>
                  <CardHeader>
                    <CardTitle className="title-type font-normal">Animation catalog</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    {lessons.map((item) => (
                      <Button
                        key={item.experiment}
                        variant={selected === item.experiment ? "secondary" : "ghost"}
                        aria-pressed={selected === item.experiment}
                        className="h-auto w-full justify-start py-3 text-left whitespace-normal"
                        onClick={() => {
                          audio.stop();
                          setSelected(item.experiment);
                          setPreview((current) =>
                            createPreview(audio, current.revision + 1, settings.effect),
                          );
                        }}
                      >
                        {item.label}
                      </Button>
                    ))}
                  </CardContent>
                </Card>
                {selected === "table-bonus" || selected === "clean-table" ? (
                  <div className="min-w-0 lg:col-span-2">
                    <Card>
                      <CardHeader>
                        <CardTitle className="title-type font-normal">
                          <h2>
                            {selected === "clean-table" ? "Clean table bonus" : "Table build bonus"}
                          </h2>
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {selected === "clean-table"
                            ? "Capture the last table cards, sweep the empty space with gold, then celebrate the resolved bonus before its points reach the scoreboard."
                            : "Slow table landings build intensity with consecutive pattern matches. A perfect table earns a larger celebration before the resolved points travel to the scoreboard."}
                        </p>
                      </CardHeader>
                      <CardContent>
                        {selected === "clean-table" ? <CleanTablePreview /> : <TableBonusPreview />}
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <div className="min-w-0">
                    <MotionContext value={settings}>
                      <LabViewport
                        revision={preview.revision}
                        lab={lab}
                        state={state}
                        settings={settings}
                        study={study}
                        experiment={preview.autoplay}
                        footerActions={
                          <>
                            <Button onClick={play}>
                              <Play /> Play / replay
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => {
                                audio.stop();
                                setPreview((current) =>
                                  createPreview(audio, current.revision + 1, settings.effect),
                                );
                              }}
                            >
                              <RotateCcw /> Reset scene
                            </Button>
                          </>
                        }
                      />
                    </MotionContext>
                  </div>
                )}
                {selected !== "table-bonus" && selected !== "clean-table" && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="title-type font-normal">Live tuning</CardTitle>
                      <p className="text-xs text-muted-foreground">
                        Changes restart the current preview.
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <NumericControl
                        label="Timeline speed"
                        value={settings.speed}
                        min={0.25}
                        max={2}
                        step={0.25}
                        change={(speed) => updateSettings({ speed })}
                      />
                      <Choice
                        label="Motion easing"
                        value={settings.ease}
                        choices={[
                          ["original", "Original choreography"],
                          ["none", "Linear"],
                          ["power2.inOut", "Smooth"],
                          ["back.out", "Overshoot"],
                        ]}
                        change={(ease) => updateSettings({ ease })}
                      />
                      <p className="text-xs text-muted-foreground">
                        Speed adjusts animation timing. Easing adjusts flips, deck motion, deals and
                        plays. Impact curves and physics keep their original motion.
                      </p>
                      {study === "card" && (
                        <NumericControl
                          label="Embers per second"
                          value={settings.rate}
                          min={10}
                          max={350}
                          step={5}
                          change={(rate) => updateSettings({ rate })}
                        />
                      )}
                      {study === "table" && selected === "count-cards" && (
                        <>
                          <NumericControl
                            label="Captured cards"
                            value={settings.countTotal}
                            min={0}
                            max={40}
                            step={1}
                            change={(countTotal) =>
                              updateSettings({ countTotal: Math.round(countTotal) })
                            }
                          />
                          <Choice
                            label="Counting quota"
                            value={String(settings.countQuota)}
                            choices={[
                              [String(RULES.modeQuotas.duel.quota), "20 · Duel / team"],
                              [String(RULES.modeQuotas.ffa3.quota), "12 · Three players"],
                              [
                                String(RULES.modeQuotas.ffa3.dealerQuota),
                                "13 · Three-player dealer",
                              ],
                            ]}
                            change={(quota) => updateSettings({ countQuota: Number(quota) })}
                          />
                        </>
                      )}
                      {study === "table" && selected === "fall-capture" && (
                        <Choice
                          label="Capture impact"
                          value={settings.effect}
                          choices={[
                            ["plain", "Card drop"],
                            ["ice", "Ice shatter"],
                            ["heat", "Heat transfer"],
                            ["flame", "Flame impact"],
                          ]}
                          change={(effect) => updateSettings({ effect: effect as CardDropEffect })}
                        />
                      )}
                      <NumericControl
                        label="Pixel ratio cap"
                        value={settings.dpr}
                        min={1}
                        max={3}
                        step={0.25}
                        change={(dpr) => updateSettings({ dpr })}
                      />
                      <Label className="flex items-center gap-2">
                        <Checkbox
                          checked={settings.perf}
                          onCheckedChange={(perf) => updateSettings({ perf })}
                        />{" "}
                        Performance HUD
                      </Label>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => updateSettings(defaults)}
                      >
                        Restore defaults
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}

function NumericControl({
  label,
  value,
  min,
  max,
  step,
  change,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  change: (value: number) => void;
}) {
  return (
    <Label className="grid gap-2">
      {label}
      <TextInput
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => {
          const next = event.target.valueAsNumber;
          if (Number.isFinite(next) && next >= min && next <= max) change(next);
        }}
      />
    </Label>
  );
}

function Choice({
  label,
  value,
  choices,
  change,
}: {
  label: string;
  value: string;
  choices: string[][];
  change: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <SelectField
        value={value}
        options={choices.map(([key, text]) => ({ value: key, label: text }))}
        onValueChange={(next) => {
          if (next) change(next);
        }}
        triggerProps={{ "aria-label": label, className: "w-full" }}
      />
    </div>
  );
}
