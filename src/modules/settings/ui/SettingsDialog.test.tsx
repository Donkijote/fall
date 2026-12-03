import { useState } from "react";
import { MemoryRouter } from "react-router";

import { readGamePreferences } from "@/infrastructure/preferences/gamePreferences";

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { SettingsDialog } from "./SettingsDialog";

beforeEach(() => localStorage.clear());

function SettingsFixture() {
  const [open, setOpen] = useState(false);
  return (
    <MemoryRouter>
      <button onClick={() => setOpen(true)}>Settings</button>
      <SettingsDialog open={open} onOpenChange={setOpen} inMatch />
    </MemoryRouter>
  );
}

test("previewing keeps Random until an explicit selection; reset restores Random", async () => {
  const user = userEvent.setup();
  render(<SettingsFixture />);
  await user.click(screen.getByRole("button", { name: "Settings" }));
  await user.click(screen.getByRole("combobox", { name: "Preview deck" }));
  await user.click(await screen.findByRole("option", { name: "Maritime Guild" }));
  expect(readGamePreferences().cardDeck).toBe("random");
  expect(screen.getByRole("img", { name: "Maritime Guild card back" })).toHaveAttribute(
    "src",
    expect.stringContaining("maritime-guild"),
  );
  expect(screen.getByRole("img", { name: "11 of swords" })).toHaveAttribute(
    "src",
    expect.stringContaining("maritime-guild"),
  );
  await user.click(screen.getByRole("button", { name: "Use Maritime Guild" }));
  expect(readGamePreferences().cardDeck).toBe("maritime-guild");
  await user.click(screen.getByRole("button", { name: "Reset preferences" }));
  expect(readGamePreferences().cardDeck).toBe("random");
  expect(screen.getByText(/Play and timers continue/)).toBeVisible();
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
  await user.click(screen.getByRole("switch", { name: "Mute card effects" }));
  expect(readGamePreferences().muted).toBe(true);
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  await waitFor(() => expect(screen.getByRole("button", { name: "Settings" })).toHaveFocus());
});
