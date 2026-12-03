import { MotionDialog as Dialog } from "@/components/surfaces/PopupMotion";

import { SettingsContent, type SettingsDialogProps } from "./components/SettingsContent";

export function SettingsDialog({ open, onOpenChange, inMatch }: SettingsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SettingsContent open={open} onOpenChange={onOpenChange} inMatch={inMatch} />
    </Dialog>
  );
}
