import {
  defaultGamePreferences,
  readGamePreferences,
  resetGamePreferences,
  subscribeGamePreferences,
  updateGamePreferences,
} from "./gamePreferences";

beforeEach(() => localStorage.clear());

test("loads old and invalid preferences safely and bounds volume", () => {
  expect(readGamePreferences()).toEqual(defaultGamePreferences);
  expect(readGamePreferences("{invalid")).toEqual(defaultGamePreferences);
  expect(readGamePreferences("null")).toEqual(defaultGamePreferences);
  expect(readGamePreferences('{"volume":5,"muted":"yes","motion":"unknown"}')).toEqual({
    ...defaultGamePreferences,
    volume: 1,
  });
});

test("merges independent changes and persists reset without losing player data", () => {
  localStorage.setItem("FALL_USER", '{"id":"traveller"}');
  updateGamePreferences({ muted: true });
  updateGamePreferences({ volume: 0.75, motion: "reduced" });
  expect(readGamePreferences()).toEqual({
    ...defaultGamePreferences,
    volume: 0.75,
    muted: true,
    motion: "reduced",
  });
  resetGamePreferences();
  expect(readGamePreferences()).toEqual(defaultGamePreferences);
  expect(localStorage.getItem("FALL_USER")).toBe('{"id":"traveller"}');
});

test("restores only known visual decks and retains other preferences when switching", () => {
  expect(readGamePreferences('{"cardDeck":"unknown"}').cardDeck).toBe("random");
  updateGamePreferences({ volume: 0.3, motion: "reduced" });
  updateGamePreferences({ cardDeck: "maritime-guild" });
  expect(readGamePreferences()).toMatchObject({
    cardDeck: "maritime-guild",
    volume: 0.3,
    motion: "reduced",
  });
  resetGamePreferences();
  expect(readGamePreferences().cardDeck).toBe("random");
});

test("notifies live and cross-tab subscribers and releases listeners", () => {
  const listener = vi.fn();
  const unsubscribe = subscribeGamePreferences(listener);
  updateGamePreferences({ volume: 0.2 });
  window.dispatchEvent(new StorageEvent("storage", { key: "fall-preferences" }));
  expect(listener).toHaveBeenCalledTimes(2);
  unsubscribe();
  updateGamePreferences({ muted: true });
  window.dispatchEvent(new StorageEvent("storage", { key: null }));
  expect(listener).toHaveBeenCalledTimes(2);
});

test("Random is persisted and legacy theme choices never enter preferences", () => {
  for (const theme of ["light", "system"]) {
    localStorage.setItem("fall-theme", theme);
    expect(readGamePreferences().cardDeck).toBe("random");
    expect(readGamePreferences()).not.toHaveProperty("theme");
    updateGamePreferences({ cardDeck: "random" });
    expect(readGamePreferences().cardDeck).toBe("random");
    resetGamePreferences();
    expect(readGamePreferences().cardDeck).toBe("random");
  }
});
