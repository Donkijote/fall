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

test("one deck selector saves the preference and updates its preview; Random hides the preview", async () => {
  const user = userEvent.setup();
  render(<SettingsFixture />);
  await user.click(screen.getByRole("button", { name: "Settings" }));
  expect(screen.getAllByRole("combobox")).toHaveLength(2); // Card deck and Motion.
  expect(screen.queryByRole("combobox", { name: "Preview deck" })).not.toBeInTheDocument();
  expect(screen.queryByRole("group", { name: /artwork preview/ })).not.toBeInTheDocument();
  await user.click(screen.getByRole("combobox", { name: "Card deck" }));
  await user.click(await screen.findByRole("option", { name: "Maritime Guild" }));
  expect(readGamePreferences().cardDeck).toBe("maritime-guild");
  expect(screen.getAllByRole("group", { name: /artwork preview/ })).toHaveLength(1);
  expect(screen.getByRole("img", { name: "Maritime Guild card back" })).toHaveAttribute(
    "src",
    expect.stringContaining("maritime-guild"),
  );
  expect(screen.getByRole("img", { name: "11 of swords" })).toHaveAttribute(
    "src",
    expect.stringContaining("maritime-guild"),
  );
  await user.click(screen.getByRole("button", { name: "Reset preferences" }));
  expect(readGamePreferences().cardDeck).toBe("random");
  expect(screen.queryByRole("group", { name: /artwork preview/ })).not.toBeInTheDocument();
  expect(screen.getByText(/Play and timers continue/)).toBeVisible();
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
  await user.click(screen.getByRole("switch", { name: "Mute card effects" }));
  expect(readGamePreferences().muted).toBe(true);
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  await waitFor(() => expect(screen.getByRole("button", { name: "Settings" })).toHaveFocus());
});
