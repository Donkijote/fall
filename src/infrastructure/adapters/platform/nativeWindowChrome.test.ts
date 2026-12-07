import { isTauri } from "@tauri-apps/api/core";

import { hasMacOsWindowChrome, hasWindowsWindowChrome } from "./nativeWindowChrome";

vi.mock("@tauri-apps/api/core", () => ({ isTauri: vi.fn() }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

it("keeps browser composition unchanged even if native marker names are present", () => {
  vi.mocked(isTauri).mockReturnValue(false);
  vi.stubGlobal("__FALL_MACOS_TITLEBAR__", true);
  vi.stubGlobal("__FALL_WINDOWS_TITLEBAR__", true);
  expect(hasMacOsWindowChrome()).toBe(false);
  expect(hasWindowsWindowChrome()).toBe(false);
});

it.each(["macos", "windows"])("enables only the %s host's overlay", (platform) => {
  vi.mocked(isTauri).mockReturnValue(true);
  vi.stubGlobal("__FALL_MACOS_TITLEBAR__", platform === "macos");
  vi.stubGlobal("__FALL_WINDOWS_TITLEBAR__", platform === "windows");
  expect(hasMacOsWindowChrome()).toBe(platform === "macos");
  expect(hasWindowsWindowChrome()).toBe(platform === "windows");
});
