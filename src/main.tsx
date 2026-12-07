import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { initializeNativeSafeArea } from "@/infrastructure/adapters/platform/nativeSafeArea";
import { NativeWindowChrome } from "@/infrastructure/ui/NativeWindowChrome";
import { AppRouter } from "@/routes/Router";

void initializeNativeSafeArea().catch((error: unknown) => {
  console.error("Could not initialize native safe areas", error);
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <NativeWindowChrome />
    <AppRouter />
  </StrictMode>,
);
