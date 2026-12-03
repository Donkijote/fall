import { StrictMode } from "react";

import { artworkLoader } from "@/infrastructure/adapters/assets/artworkLoader";

import { act, fireEvent, render, screen } from "@testing-library/react";

import { ArtworkGate } from "./ArtworkGate";

vi.mock("@/components/actions/ActionButton", () => ({
  ActionButton: ({ tone, ...props }: React.ComponentProps<"button"> & { tone?: string }) => (
    <button {...props} data-tone={tone} />
  ),
}));
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

test("does not mount gameplay until every distinct image is decoded, including Strict Mode", async () => {
  const resolve = new Map<string, () => void>();
  vi.spyOn(artworkLoader, "load").mockImplementation(
    (url) => new Promise((done) => resolve.set(url, () => done({} as HTMLImageElement))),
  );
  render(
    <StrictMode>
      <ArtworkGate urls={["a", "a", "b"]} exit={vi.fn()}>
        <p>Gameplay</p>
      </ArtworkGate>
    </StrictMode>,
  );
  expect(screen.queryByText("Gameplay")).toBeNull();
  await act(async () => resolve.get("a")!());
  expect(screen.getByRole("progressbar")).toHaveAttribute("value", "1");
  await act(async () => resolve.get("b")!());
  expect(screen.getByText("Gameplay")).toBeInTheDocument();
});

test("failure keeps gameplay unmounted, allows exit and explicit retry", async () => {
  vi.spyOn(artworkLoader, "load").mockRejectedValue(new Error("429"));
  const exit = vi.fn();
  render(
    <ArtworkGate urls={["a"]} exit={exit}>
      <p>Gameplay</p>
    </ArtworkGate>,
  );
  await screen.findByText("Artwork unavailable");
  expect(screen.queryByText("Gameplay")).toBeNull();
  fireEvent.click(screen.getByText("Back"));
  expect(exit).toHaveBeenCalledOnce();
  vi.mocked(artworkLoader.load).mockResolvedValue({} as HTMLImageElement);
  fireEvent.click(screen.getByText("Retry"));
  expect(await screen.findByText("Gameplay")).toBeInTheDocument();
});

test("bounds a stalled batch without updates after unmount", async () => {
  vi.useFakeTimers();
  vi.spyOn(artworkLoader, "load").mockImplementation(() => new Promise(() => {}));
  const view = render(
    <ArtworkGate urls={["a"]} exit={vi.fn()}>
      <p>Gameplay</p>
    </ArtworkGate>,
  );
  await act(async () => vi.advanceTimersByTime(60000));
  expect(screen.getByText("Artwork unavailable")).toBeInTheDocument();
  view.unmount();
  expect(vi.getTimerCount()).toBe(0);
});
