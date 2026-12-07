import { WindowControls } from "@/components/navigation/WindowControls";
import { WindowDragRegion } from "@/components/navigation/WindowDragRegion";
import {
  hasMacOsWindowChrome,
  hasWindowsWindowChrome,
} from "@/infrastructure/adapters/platform/nativeWindowChrome";

import { useWindowControls } from "./hooks/useWindowControls";

export function NativeWindowChrome() {
  const windows = hasWindowsWindowChrome();
  const controls = useWindowControls(windows);
  return (
    <>
      <WindowDragRegion
        enabled={hasMacOsWindowChrome() || windows}
        controls={windows ? "right" : "left"}
      />
      {windows && <WindowControls {...controls} />}
    </>
  );
}
