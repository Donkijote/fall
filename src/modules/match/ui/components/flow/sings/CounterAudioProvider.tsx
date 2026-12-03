import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from "react";

import { createCounterClacks } from "../../../../adapters/audio/counterClacks";

const CounterAudio = createContext<ReturnType<typeof createCounterClacks> | null>(null);
export const useCounterClacks = () => useContext(CounterAudio);

export function CounterAudioProvider({ children }: { children: ReactNode }) {
  const player = useRef<ReturnType<typeof createCounterClacks> | null>(null);
  player.current ??= createCounterClacks();
  useLayoutEffect(() => {
    const sound = player.current!;
    const unlock = () => sound.prepare();
    const visibility = () => {
      if (document.visibilityState === "hidden") sound.stop();
    };
    document.addEventListener("pointerdown", unlock, true);
    document.addEventListener("keydown", unlock, true);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("pointerdown", unlock, true);
      document.removeEventListener("keydown", unlock, true);
      document.removeEventListener("visibilitychange", visibility);
      sound.dispose();
    };
  }, []);
  return <CounterAudio value={player.current}>{children}</CounterAudio>;
}
