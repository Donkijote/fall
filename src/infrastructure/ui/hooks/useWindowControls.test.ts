import {
  observeWindowSize,
  readWindowMaximized,
} from "@/infrastructure/adapters/platform/nativeWindowChrome";

import { act, renderHook } from "@testing-library/react";

import { useWindowControls } from "./useWindowControls";

vi.mock("@/infrastructure/adapters/platform/nativeWindowChrome", () => ({
  readWindowMaximized: vi.fn(),
  observeWindowSize: vi.fn(),
  minimizeWindow: vi.fn(),
  toggleWindowMaximized: vi.fn(),
  closeWindow: vi.fn(),
}));

afterEach(() => vi.resetAllMocks());

it("makes no native calls when the Windows caption is disabled", () => {
  renderHook(() => useWindowControls(false));
  expect(readWindowMaximized).not.toHaveBeenCalled();
  expect(observeWindowSize).not.toHaveBeenCalled();
});

it("cleans up a resize subscription that resolves after unmount", async () => {
  const cleanup = vi.fn();
  let resolve!: (value: () => void) => void;
  vi.mocked(readWindowMaximized).mockResolvedValue(false);
  vi.mocked(observeWindowSize).mockReturnValue(
    new Promise((done) => {
      resolve = done;
    }),
  );
  const { unmount } = renderHook(() => useWindowControls(true));
  unmount();
  await act(async () => {
    resolve(cleanup);
  });
  expect(cleanup).toHaveBeenCalledOnce();
});
