import { useSyncExternalStore } from "react";

function subscribe(notify: () => void) {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
}

/** Visibility, rather than focus, determines whether rendering can be suspended. */
export function useMatchBackground() {
  return useSyncExternalStore(
    subscribe,
    () => document.hidden,
    () => false,
  );
}
