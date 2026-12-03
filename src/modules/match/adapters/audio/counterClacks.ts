import { readGamePreferences } from "@/infrastructure/preferences/gamePreferences";

/** Short procedural wooden taps, owned by this preview; no borrowed capture cue. */
export function createCounterClacks() {
  let context: AudioContext | undefined;
  const active = new Set<AudioScheduledSourceNode>();
  function prepare() {
    if (!window.AudioContext) return;
    context ??= new AudioContext();
    if (context.state === "suspended" || (context.state as string) === "interrupted")
      void context.resume().catch(() => {});
  }
  function stop() {
    active.forEach((source) => {
      try {
        source.stop();
      } catch {
        /* Already ended. */
      }
      source.disconnect();
    });
    active.clear();
  }
  return {
    prepare,
    stop,
    play(strength: number) {
      const { muted, volume } = readGamePreferences();
      if (
        !context ||
        context.state !== "running" ||
        muted ||
        volume === 0 ||
        document.visibilityState === "hidden"
      )
        return;
      const now = context.currentTime;
      for (const frequency of [430, 1170]) {
        const source = context.createOscillator();
        const gain = context.createGain();
        source.type = "triangle";
        source.frequency.setValueAtTime(frequency, now);
        source.frequency.exponentialRampToValueAtTime(frequency * 0.62, now + 0.035);
        gain.gain.setValueAtTime(Math.max(0.001, volume * Math.min(1, strength) * 0.09), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
        source.connect(gain);
        gain.connect(context.destination);
        active.add(source);
        source.onended = () => {
          active.delete(source);
          source.disconnect();
          gain.disconnect();
        };
        source.start(now);
        source.stop(now + 0.06);
      }
    },
    dispose() {
      stop();
      void context?.close().catch(() => {});
      context = undefined;
    },
  };
}
