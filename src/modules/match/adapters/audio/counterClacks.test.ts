import {
  resetGamePreferences,
  updateGamePreferences,
} from "@/infrastructure/preferences/gamePreferences";

import { createCounterClacks } from "./counterClacks";

function audio() {
  const sources: {
    start: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }[] = [];
  const close = vi.fn().mockResolvedValue(undefined);
  const resume = vi.fn().mockResolvedValue(undefined);
  class Context {
    state = "running";
    currentTime = 0;
    destination = {};
    close = close;
    resume = resume;
    createOscillator() {
      const source = {
        start: vi.fn(),
        stop: vi.fn(),
        disconnect: vi.fn(),
        connect: vi.fn(),
        frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      };
      sources.push(source);
      return source;
    }
    createGain() {
      return {
        gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
    }
  }
  vi.stubGlobal("AudioContext", Context);
  return { sources, close };
}
afterEach(() => {
  resetGamePreferences();
  vi.unstubAllGlobals();
});

test("wooden taps respect current mute/volume preferences and cancel active voices", () => {
  const context = audio();
  const sound = createCounterClacks();
  sound.prepare();
  updateGamePreferences({ muted: true });
  sound.play(1);
  expect(context.sources).toHaveLength(0);
  updateGamePreferences({ muted: false, volume: 0 });
  sound.play(1);
  expect(context.sources).toHaveLength(0);
  updateGamePreferences({ volume: 0.4 });
  sound.play(0.7);
  expect(context.sources).toHaveLength(2);
  sound.stop();
  expect(context.sources.every((source) => source.disconnect.mock.calls.length > 0)).toBe(true);
  sound.dispose();
  expect(context.close).toHaveBeenCalledOnce();
});

test("missing Web Audio or an unprepared session remains silent without throwing", () => {
  vi.stubGlobal("AudioContext", undefined);
  const sound = createCounterClacks();
  expect(() => {
    sound.prepare();
    sound.play(1);
    sound.stop();
    sound.dispose();
  }).not.toThrow();
});
