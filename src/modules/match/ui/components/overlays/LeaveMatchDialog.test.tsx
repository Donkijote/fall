import { createRef } from "react";

import { fireEvent, render, screen } from "@testing-library/react";

import { LeaveMatchDialog } from "./LeaveMatchDialog";

test("keeps confirmation opaque and readable while art is pending or unavailable", async () => {
  render(<LeaveMatchDialog open setOpen={vi.fn()} leaveButton={createRef()} leave={vi.fn()} />);
  const dialog = await screen.findByRole("dialog", { name: "Leave match?" });
  const image = dialog.querySelector('img[src*="leave-parchment"]')!;
  expect(dialog).toHaveClass("bg-popover!", "text-popover-foreground!");
  fireEvent.load(image);
  expect(dialog).not.toHaveClass("bg-popover!");
  fireEvent.error(image);
  expect(dialog).toHaveClass("bg-popover!", "text-popover-foreground!");
  expect(screen.getByText("Your match will end and your progress will be lost.")).toHaveClass(
    "text-popover-foreground",
  );
  expect(screen.getByRole("button", { name: "Keep playing" })).toBeEnabled();
});
