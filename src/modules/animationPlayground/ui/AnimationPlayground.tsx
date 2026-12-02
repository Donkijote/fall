import { ArrowLeft, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link, useSearchParams } from "react-router";

import { ActionButton, type PreviewSlots } from "@/components";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { ScoreAwardsPreview, TableBonusPreview, CleanTablePreview } from "@/modules/match";
import { HOME_PATH } from "@/routes/Routes";

import { createHowlerAudio } from "../adapters/audio/howlerAudio";
import { LabViewport } from "../adapters/three/LabViewport";
import { MotionContext } from "../adapters/three/MotionSettings";
import { lessonsByStudy, type PlaygroundExperiment } from "../application/catalog";
import type { Study } from "../application/lab";
import { LabControls, defaults, type Settings } from "./components/controls/LabControls";
import { createPreview } from "./components/layout/labPreview";
import { StudyWorkspace } from "./components/layout/StudyWorkspace";
import { CatalogLink } from "./components/navigation/CatalogLink";
import { StudyTabs } from "./components/navigation/StudyTabs";
import { SingStudies } from "./components/sings/SingStudies";

export function AnimationPlayground() {
  const [audio] = useState(createHowlerAudio);
  const [params, setParams] = useSearchParams();
  const requestedStudy = params.get("study");
  const study: Study | "sings" =
    requestedStudy === "deck" || requestedStudy === "table" || requestedStudy === "sings"
      ? requestedStudy
      : "card";
  const lessons = study === "sings" ? [] : lessonsByStudy[study];
  const selected: PlaygroundExperiment =
    lessons.find((item) => item.experiment === params.get("animation"))?.experiment ??
    lessons[0]?.experiment ??
    "flip";
  const [settings, setSettings] = useState(defaults);
  const [preview, setPreview] = useState(() => createPreview(audio, 0, settings.effect));
  const { lab } = preview;
  const state = useSyncExternalStore(lab.subscribe, lab.getState);
  const navigation = `${study}:${selected}`;
  const previousNavigation = useRef(navigation);
  useEffect(() => {
    if (previousNavigation.current === navigation) return;
    previousNavigation.current = navigation;
    audio.stop();
    setPreview((current) => createPreview(audio, current.revision + 1, settings.effect));
  }, [navigation, audio, settings.effect]);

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

  const catalog = lessons.map((item) => (
    <CatalogLink
      key={item.experiment}
      value={item.experiment}
      selected={selected === item.experiment}
    >
      {item.label}
    </CatalogLink>
  ));
  const lesson = lessons.find((item) => item.experiment === selected);
  const renderStudy = (slots: PreviewSlots) => (
    <StudyWorkspace
      {...slots}
      catalog={slots.catalog ?? catalog}
      title={
        selected === "points"
          ? "Earned points"
          : selected === "table-bonus"
            ? "Table build bonus"
            : "Clean table bonus"
      }
      description={
        selected === "points"
          ? "Trigger an award to watch it travel into the scoreboard. Queue awards or reset to replay from zero."
          : lesson?.description
      }
    />
  );

  function play() {
    if (selected === "table-bonus" || selected === "clean-table" || selected === "points") return;
    audio.stop();
    audio.prepare();
    setPreview((current) => createPreview(audio, current.revision + 1, settings.effect, selected));
  }

  return (
    <main className="h-dvh overflow-y-auto bg-background text-foreground [&_*]:transition-none [&_*]:after:transition-none">
      <div className="mx-auto max-w-[100rem] space-y-4 pt-[max(var(--workspace-padding),env(safe-area-inset-top))] pr-[max(var(--workspace-padding),env(safe-area-inset-right))] pb-[max(var(--workspace-padding),env(safe-area-inset-bottom))] pl-[max(var(--workspace-padding),env(safe-area-inset-left))] [--workspace-padding:0.5rem] md:[--workspace-padding:1rem]">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={HOME_PATH}
            className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> Back to The Fall
          </Link>
          <h1 className="text-xl md:text-2xl">Animation playground</h1>
          <Badge variant="secondary">Development only</Badge>
        </header>
        <Tabs
          value={study}
          onValueChange={(value) => {
            const next = new URLSearchParams(params);
            next.set("study", value as string);
            next.delete("sing");
            if (value !== "sings")
              next.set("animation", lessonsByStudy[value as Study][0].experiment);
            else next.delete("animation");
            setParams(next);
          }}
          className="gap-4"
        >
          <StudyTabs study={study} />
          <TabsContent value={study} keepMounted>
            {study === "sings" ? (
              <SingStudies />
            ) : selected === "points" ? (
              <ScoreAwardsPreview renderLayout={renderStudy} />
            ) : selected === "table-bonus" ? (
              <TableBonusPreview renderLayout={renderStudy} />
            ) : selected === "clean-table" ? (
              <CleanTablePreview renderLayout={renderStudy} />
            ) : (
              <StudyWorkspace
                title={lesson?.label ?? "Animation preview"}
                description={lesson?.description}
                catalog={catalog}
                controls={
                  <LabControls
                    settings={settings}
                    study={study}
                    selected={selected}
                    updateSettings={updateSettings}
                  />
                }
                stage={
                  <MotionContext value={settings}>
                    <LabViewport
                      revision={preview.revision}
                      lab={lab}
                      state={state}
                      settings={settings}
                      study={study}
                      experiment={preview.autoplay}
                      footerActions={null}
                    />
                  </MotionContext>
                }
                playback={
                  <>
                    <ActionButton tone="primary" onClick={play}>
                      <Play aria-hidden="true" /> Play / replay
                    </ActionButton>
                    <ActionButton
                      tone="outline"
                      onClick={() => {
                        audio.stop();
                        setPreview((current) =>
                          createPreview(audio, current.revision + 1, settings.effect),
                        );
                      }}
                    >
                      <RotateCcw aria-hidden="true" /> Reset scene
                    </ActionButton>
                  </>
                }
              />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
