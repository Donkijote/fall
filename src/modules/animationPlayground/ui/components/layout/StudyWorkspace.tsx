import type { ReactNode } from "react";

import { FramedCard, type PreviewSlots } from "@/components";

export function StudyWorkspace({
  title,
  description,
  catalog,
  stage,
  controls,
  playback,
  information,
}: PreviewSlots & { title: string; description?: string; catalog: ReactNode }) {
  return (
    <section
      aria-label="Study workspace"
      tabIndex={0}
      className="max-w-full overflow-x-auto rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div
        data-study-workspace
        className="grid min-w-[52rem] grid-cols-[8rem_minmax(0,1fr)_10rem] items-start gap-2 md:min-w-[60rem] md:grid-cols-[11rem_minmax(0,1fr)_14rem] md:gap-4 xl:grid-cols-[15rem_minmax(0,1fr)_18rem]"
      >
        <FramedCard className="min-w-0 gap-3 p-4">
          <h2 className="text-sm md:text-base">Animation catalog</h2>
          <div
            role="group"
            aria-label="Animation catalog"
            className="grid min-w-0 gap-2 [&_button]:w-full [&_button]:justify-start [&_button]:px-3 [&_button]:text-left [&_button]:whitespace-normal"
          >
            {catalog}
          </div>
        </FramedCard>
        <FramedCard className="min-w-0 gap-3 p-4">
          <header className="space-y-2">
            <h2 className="text-base md:text-xl">{title}</h2>
            {description && (
              <p className="text-xs text-muted-foreground md:text-sm">{description}</p>
            )}
          </header>
          <section aria-label="Animation stage" className="min-w-0">
            {stage}
          </section>
          {playback && (
            <footer
              aria-label="Playback controls"
              className="flex flex-wrap gap-2 border-t border-border pt-3"
            >
              {playback}
            </footer>
          )}
          {information && <div className="text-xs text-muted-foreground">{information}</div>}
        </FramedCard>
        <FramedCard className="min-w-0 gap-3 p-4">
          <h2 className="text-sm md:text-base">Live tuning</h2>
          <aside
            aria-label="Animation modifiers"
            className="grid min-w-0 gap-4 [&_button[role=combobox]]:w-full [&_button[role=combobox]]:min-w-0 [&_button[role=combobox]]:whitespace-normal [&_label]:min-w-0 [&>div]:min-w-0"
          >
            {controls}
          </aside>
        </FramedCard>
      </div>
    </section>
  );
}
