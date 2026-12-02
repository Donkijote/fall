import type { ReactNode } from "react";

/** A preview owns its lifecycle; its host owns placement of these presentation slots. */
export type PreviewSlots = {
  stage: ReactNode;
  controls?: ReactNode;
  playback?: ReactNode;
  information?: ReactNode;
  catalog?: ReactNode;
};

export type PreviewLayoutProps = {
  renderLayout?: (slots: PreviewSlots) => ReactNode;
};

export function PreviewLayout({ renderLayout, ...slots }: PreviewSlots & PreviewLayoutProps) {
  if (renderLayout) return renderLayout(slots);
  return (
    <div className="grid min-w-0 gap-4 [&_*]:transition-none">
      {slots.catalog}
      {slots.controls}
      {slots.stage}
      <div className="flex flex-wrap gap-2">{slots.playback}</div>
      {slots.information}
    </div>
  );
}
