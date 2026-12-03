import { StrictMode } from "react";

import { act, cleanup, renderHook } from "@testing-library/react";

import { useMatchBackground } from "./useMatchBackground";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("tracks visibility in Strict Mode, including initially hidden pages, without treating blur as suspension", () => {
  let hidden = true;
  vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
  const view = renderHook(useMatchBackground, { wrapper: StrictMode });
  expect(view.result.current).toBe(true);
  act(() => {
    hidden = false;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(view.result.current).toBe(false);
  act(() => window.dispatchEvent(new Event("blur")));
  expect(view.result.current).toBe(false);
  act(() => {
    hidden = true;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(view.result.current).toBe(true);
  view.unmount();
});
