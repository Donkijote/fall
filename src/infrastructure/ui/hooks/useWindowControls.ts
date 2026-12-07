import { useEffect, useState } from "react";

import {
  closeWindow,
  minimizeWindow,
  observeWindowSize,
  readWindowMaximized,
  toggleWindowMaximized,
} from "@/infrastructure/adapters/platform/nativeWindowChrome";

export function useWindowControls(enabled: boolean) {
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let sequence = 0;
    let unlisten: (() => void) | undefined;
    const refresh = () => {
      const request = ++sequence;
      void readWindowMaximized()
        .then((value) => {
          if (active && request === sequence) setMaximized(value);
        })
        .catch(console.error);
    };
    refresh();
    void observeWindowSize(refresh)
      .then((cleanup) => {
        if (active) unlisten = cleanup;
        else cleanup();
      })
      .catch(console.error);
    return () => {
      active = false;
      unlisten?.();
    };
  }, [enabled]);

  return {
    maximized,
    onMinimize: () => void minimizeWindow().catch(console.error),
    onToggleMaximize: () => void toggleWindowMaximized().catch(console.error),
    onClose: () => void closeWindow().catch(console.error),
  };
}
