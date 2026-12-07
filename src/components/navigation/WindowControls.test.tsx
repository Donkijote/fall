import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

import { fireEvent, render, screen } from "@testing-library/react";

import { WindowControls } from "./WindowControls";

it("keeps all caption actions available and changes maximize to restore", () => {
  const actions = { onMinimize: vi.fn(), onToggleMaximize: vi.fn(), onClose: vi.fn() };
  const { rerender } = render(<WindowControls maximized={false} {...actions} />);
  fireEvent.click(screen.getByRole("button", { name: "Minimize window" }));
  fireEvent.click(screen.getByRole("button", { name: "Maximize window" }));
  fireEvent.click(screen.getByRole("button", { name: "Close window" }));
  expect(actions.onMinimize).toHaveBeenCalledOnce();
  expect(actions.onToggleMaximize).toHaveBeenCalledOnce();
  expect(actions.onClose).toHaveBeenCalledOnce();
  rerender(<WindowControls maximized {...actions} />);
  expect(screen.getByRole("button", { name: "Restore window" })).toBeVisible();
});

it("retains caption access while an application dialog is open", () => {
  const minimize = vi.fn();
  render(
    <>
      <WindowControls
        maximized={false}
        onMinimize={minimize}
        onToggleMaximize={vi.fn()}
        onClose={vi.fn()}
      />
      <Dialog open>
        <DialogContent>
          <DialogTitle>Application dialog</DialogTitle>
        </DialogContent>
      </Dialog>
    </>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Minimize window" }));
  expect(minimize).toHaveBeenCalledOnce();
  expect(screen.getByRole("dialog", { name: "Application dialog" })).toBeVisible();
});
