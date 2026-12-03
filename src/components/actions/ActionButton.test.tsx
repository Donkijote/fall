import { artworkLoader } from "@/infrastructure/adapters/assets/artworkLoader";

import { act } from "@testing-library/react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ActionButton } from "./ActionButton";

test("wraps the public shadcn button with separate game presentation", async () => {
  const user = userEvent.setup();
  const action = vi.fn();
  render(
    <ActionButton tone="primary" onClick={action}>
      Enter
    </ActionButton>,
  );
  const button = screen.getByRole("button", { name: "Enter" });
  expect(button).toHaveAttribute("data-slot", "button");
  expect(button).toHaveAttribute("data-tone", "primary");
  expect(button).toHaveClass("game-button");
  await user.tab();
  await user.keyboard("{Enter}");
  expect(action).toHaveBeenCalledOnce();
});

afterEach(() => vi.restoreAllMocks());

test("keeps CSS artwork unset after a failed managed load, with no rerender retries", async () => {
  const load = vi.spyOn(artworkLoader, "load").mockRejectedValue(new Error("429"));
  const view = render(<ActionButton tone="primary">Retry</ActionButton>);
  await act(async () => {});
  const button = screen.getByRole("button", { name: "Retry" });
  expect(button.style.getPropertyValue("--action-art")).toBe("none");
  view.rerender(<ActionButton tone="primary">Retry</ActionButton>);
  expect(load).toHaveBeenCalledOnce();
});

test("uses a decoded local image source for the animated CSS surface", async () => {
  vi.spyOn(artworkLoader, "load").mockResolvedValue({ src: "blob:ready-art" } as HTMLImageElement);
  render(<ActionButton tone="primary">Enter</ActionButton>);
  await act(async () => {});
  expect(screen.getByRole("button", { name: "Enter" }).style.getPropertyValue("--action-art")).toBe(
    'url("blob:ready-art")',
  );
});
