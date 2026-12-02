import { cn } from "cn";
import type { ComponentProps } from "react";

import "./ChoicePanel.css";

/** Shared input frame for segmented choices; the child owns selection semantics. */
export function ChoicePanel({ className, ...props }: ComponentProps<"div">) {
  return (
    <div {...props} className={cn("choice-panel relative isolate rounded-md p-1.5", className)} />
  );
}
