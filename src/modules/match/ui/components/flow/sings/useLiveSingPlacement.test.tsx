import { act, cleanup, renderHook } from "@testing-library/react";

import { useLiveSingPlacement } from "./useLiveSingPlacement";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

test("retargets after board resize and seat/hand reflow, keeping the portrait clear, and disposes observers", () => {
  const board = document.createElement("div");
  board.innerHTML =
    '<div data-match-seat="local"><div data-sing-seat-anchor></div><div data-sing-seat-label></div></div>';
  document.body.append(board);
  const seat = board.firstElementChild!,
    anchor = seat.firstElementChild!,
    label = seat.lastElementChild!;
  let width = 900,
    x = 430;
  vi.spyOn(board, "getBoundingClientRect").mockImplementation(() => new DOMRect(0, 0, width, 600));
  vi.spyOn(anchor, "getBoundingClientRect").mockImplementation(() => new DOMRect(x, 500, 40, 40));
  vi.spyOn(label, "getBoundingClientRect").mockImplementation(
    () => new DOMRect(x + 40, 505, 90, 30),
  );
  let notify!: () => void;
  const observe = vi.fn(),
    disconnect = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = observe;
      disconnect = disconnect;
      constructor(callback: () => void) {
        notify = callback;
      }
    },
  );
  const reference = { current: board };
  const study = { maxWidth: 300, aspectRatio: 4 / 3 };
  const view = renderHook(({ result }) => useLiveSingPlacement(reference, "local", result, study), {
    initialProps: { result: false },
  });
  expect(Number(view.result.current!.left)).toBeGreaterThanOrEqual(x + 130);
  expect(observe).toHaveBeenCalledWith(seat);
  expect(observe).toHaveBeenCalledWith(label);
  width = 600;
  x = 200;
  act(() => notify());
  expect(Number(view.result.current!.width)).toBeLessThan(300);
  x = 330;
  act(() => notify());
  expect(
    Number(view.result.current!.left) + Number(view.result.current!.width),
  ).toBeLessThanOrEqual(x);
  view.rerender({ result: true });
  expect(Number(view.result.current!.left) + Number(view.result.current!.width) / 2).toBe(
    width / 2,
  );
  view.unmount();
  expect(disconnect).toHaveBeenCalledTimes(2);
});
