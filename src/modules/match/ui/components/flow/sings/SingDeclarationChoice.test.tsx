import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { SingDeclarationChoice } from "./SingDeclarationChoice";

afterEach(cleanup);

test("requires an explicit choice and confirmation, with one common Pair and no hand-based hints", () => {
  const declare = vi.fn();
  render(<SingDeclarationChoice disabled={false} allowOptional declare={declare} />);
  expect(screen.getByRole("button", { name: "Declare Sing" })).toBeDisabled();
  for (const name of [
    "Big House",
    "Small House",
    "Register",
    "Watchtower",
    "Patrol",
    "Pair",
    "Three of a Kind",
  ])
    expect(screen.getByRole("button", { name })).toHaveAttribute("aria-pressed", "false");
  expect(screen.queryByRole("button", { name: "Pair of 12" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Patrol" }));
  expect(declare).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Patrol" })).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("button", { name: "Declare Sing" }));
  expect(declare).toHaveBeenCalledExactlyOnceWith("patrol");
});

test("respects optional rules, can decline without a selection and disables input while the board is busy", () => {
  const declare = vi.fn();
  const view = render(
    <SingDeclarationChoice disabled={false} allowOptional={false} declare={declare} />,
  );
  expect(screen.queryByRole("button", { name: "Big House" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Small House" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "No Sing" }));
  expect(declare).toHaveBeenCalledExactlyOnceWith(null);
  view.rerender(<SingDeclarationChoice disabled allowOptional={false} declare={declare} />);
  for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
});
