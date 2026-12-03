import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router";

import { StorageKeys, StorageService } from "@/application/services/StorageService";
import { CreditsScreen } from "@/modules/credits";
import { MatchScreen } from "@/modules/match";
import { CARDS_PATH, COMPONENT_GALLERY_PATH, MATCH_PATH } from "@/routes/Routes";

import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { HomeLobby } from "./HomeLobby";

// HUD requests and optional artwork are separate boundaries. Keep the HUD's
// strict no-network assertion independent of shared button decoration timing.
vi.mock("@/infrastructure/adapters/assets/artworkLoader", async (original) => {
  const actual = await original<typeof import("@/infrastructure/adapters/assets/artworkLoader")>();
  return {
    ...actual,
    artworkLoader: {
      ...actual.artworkLoader,
      load: vi.fn(async () => ({ src: "blob:lobby-button-artwork" }) as HTMLImageElement),
    },
  };
});

const { setupGame } = vi.hoisted(() => ({ setupGame: vi.fn() }));
vi.mock("@/application/hooks/useGameStoreService", () => ({
  useGameStoreService: () => ({ setupGame }),
}));

function renderLobby(entry = "/") {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/" element={<HomeLobby />} />
        <Route path="/credits" element={<CreditsScreen />} />
        <Route path={MATCH_PATH} element={<MatchScreen />} />
        <Route path="/rules" element={<h1>Rules scene</h1>} />
        <Route path="/sings" element={<h1>Sings scene</h1>} />
        <Route path="/dev/animations" element={<h1>Animation playground scene</h1>} />
        <Route path={CARDS_PATH} element={<h1>Card collection scene</h1>} />
        <Route path={COMPONENT_GALLERY_PATH} element={<h1>Component gallery scene</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: false,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
  document.documentElement.classList.remove("light", "dark");
  localStorage.clear();
  StorageService.set(StorageKeys.FALL_USER, {
    id: "player",
    username: "Player",
    name: "Player One",
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  document.documentElement.classList.remove("light", "dark");
  document.documentElement.style.removeProperty("color-scheme");
});

test("opens the working Card Hall with Tavern playable and no placeholder campaign progress", () => {
  renderLobby();
  expect(screen.queryByRole("heading", { name: "The Hearth" })).not.toBeInTheDocument();
  expect(screen.queryByText("A moment of rest. Another hand awaits.")).not.toBeInTheDocument();
  expect(screen.getByText("Player One")).toBeVisible();
  expect(screen.getByRole("button", { name: "Tavern" })).toBeEnabled();
  expect(screen.getByRole("button", { name: "Tavern" })).toHaveAttribute("aria-haspopup", "dialog");
  expect(screen.queryByRole("button", { name: "Play at the tavern" })).not.toBeInTheDocument();
  expect(screen.queryByText("CHAPTER II")).not.toBeInTheDocument();
  expect(screen.queryByRole("navigation", { name: "Main navigation" })).not.toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("composes real activity controls over the clean hall, not the flattened mockup", () => {
  const { container } = renderLobby();
  expect(container.querySelector('[data-slot="card-hall"]')).toBeInTheDocument();
  expect(container.querySelector('[data-slot="living-town-scene"], canvas')).toBeNull();
  expect(container.querySelector(".card-hall-backdrop")).toHaveAttribute("aria-hidden", "true");
  expect(screen.getByRole("group", { name: "Activities" }).querySelectorAll("button")).toHaveLength(
    3,
  );
  expect(screen.getByRole("banner", { name: "Player HUD" })).toContainElement(
    screen.getByText("Player One"),
  );
  expect(screen.queryByRole("group", { name: "Current quest" })).not.toBeInTheDocument();
});

test("onboarding updates the HUD immediately and only then allows play", async () => {
  localStorage.clear();
  const user = userEvent.setup();
  const { container } = renderLobby();
  expect(container.querySelector('[aria-label="Tavern"]')).toBeDisabled();
  await user.type(screen.getByLabelText("Username"), "  New Traveller  {Enter}");

  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(screen.getByText("New Traveller")).toBeVisible();
  expect(screen.getByRole("button", { name: "Tavern" })).toBeEnabled();
  expect(setupGame).not.toHaveBeenCalled();
});

test.each([
  ["Duel", 2, "{Enter}"],
  ["Free-for-All", 3, null],
  ["Team Match", 4, "{Enter}"],
])("%s opens its waiting table and returns focus on cancel", async (label, seatCount, key) => {
  const user = userEvent.setup();
  renderLobby();
  await user.click(screen.getByRole("button", { name: "Tavern" }));
  const mode = screen.getByRole("button", { name: label });
  if (key) {
    act(() => mode.focus());
    await user.keyboard(key);
  } else {
    await user.click(mode);
  }
  expect(await screen.findByRole("main", { name: label }, { timeout: 2000 })).toBeVisible();
  expect(screen.getByRole("list", { name: "Table seats" }).children).toHaveLength(seatCount);
  expect(screen.getByRole("status")).toHaveTextContent(`1 of ${seatCount} seats filled`);
  await waitFor(() => expect(screen.getByText("You")).toBeVisible());
  expect(screen.getByText("You").closest("li")).not.toHaveTextContent("Active seat");
  const cancel = screen.getByRole("button", { name: "Cancel matchmaking" });
  expect(cancel).toHaveFocus();
  if (label === "Team Match") await user.keyboard("{Escape}");
  else await user.click(cancel);
  await waitFor(() => expect(screen.getByRole("button", { name: label })).toHaveFocus(), {
    timeout: 2500,
  });
  expect(screen.getByRole("dialog", { name: "Tavern" })).toBeVisible();
  expect(setupGame).not.toHaveBeenCalled();
});

test("touch previews one Tavern format and clears selection on the second tap", async () => {
  const user = userEvent.setup();
  renderLobby("/?bottomSidebar=true");
  await waitFor(() => expect(screen.getByRole("dialog", { name: "Tavern" })).toHaveFocus());
  const duel = screen.getByRole("button", { name: "Duel" });
  const team = screen.getByRole("button", { name: "Team Match" });
  // Initial dialog focus precedes the staggered card reveal. Touch only once
  // both cards have finished entering, rather than racing rendering/focus work.
  await waitFor(() => {
    expect(duel).toHaveStyle({ opacity: "1" });
    expect(team).toHaveStyle({ opacity: "1" });
  });
  const tap = (target: HTMLElement) => user.pointer({ keys: "[TouchA]", target });

  await tap(duel);
  expect(duel).toHaveFocus();
  expect(duel).toHaveAttribute("data-selected", "true");
  await tap(team);
  expect(duel).toHaveAttribute("data-selected", "false");
  expect(team).toHaveAttribute("data-selected", "true");
  await tap(team);
  expect(team).toHaveAttribute("data-selected", "false");
  expect(await screen.findByRole("main", { name: "Team Match" }, { timeout: 2000 })).toBeVisible();
  expect(setupGame).not.toHaveBeenCalled();
});

test("the game-mode deep link waits for onboarding rather than opening two dialogs", async () => {
  localStorage.clear();
  const user = userEvent.setup();
  renderLobby("/?bottomSidebar=true");
  expect(screen.getAllByRole("dialog")).toHaveLength(1);
  await waitFor(() =>
    expect(screen.getByRole("dialog", { name: "Welcome to Fall!" })).toBeVisible(),
  );
  await user.type(screen.getByLabelText("Username"), "Traveller{Enter}");
  expect(await screen.findByRole("dialog", { name: "Tavern" })).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Duel" }));
  expect(setupGame).not.toHaveBeenCalled();
  expect(await screen.findByRole("main", { name: "Duel" }, { timeout: 2000 })).toBeVisible();
});

test.each([
  { label: "How to play", heading: "Rules scene" },
  { label: "Sings reference", heading: "Sings scene" },
])("Help opens the $label guide", async ({ label, heading }) => {
  const user = userEvent.setup();
  renderLobby();
  await user.click(screen.getByRole("button", { name: "Help" }));
  await user.click(screen.getByRole("link", { name: label }));
  expect(await screen.findByRole("heading", { name: heading })).toBeVisible();
});

test("Escape closes Help and restores focus to its trigger", async () => {
  const user = userEvent.setup();
  renderLobby();
  const help = screen.getByRole("button", { name: "Help" });
  help.focus();
  await user.keyboard("{Enter}");
  await waitFor(() => expect(screen.getByRole("dialog", { name: "Help" })).toBeVisible());
  await waitFor(() => expect(screen.getByRole("link", { name: "How to play" })).toHaveFocus());
  await user.keyboard("{Escape}");
  await waitFor(() =>
    expect(screen.queryByRole("dialog", { name: "Help" })).not.toBeInTheDocument(),
  );
  await waitFor(() => expect(help).toHaveFocus());
});

test.each(["Animation playground", "Component gallery", "Card collection"])(
  "Settings opens the development %s",
  async (name) => {
    vi.stubEnv("DEV", true);
    const user = userEvent.setup();
    renderLobby();
    await user.click(screen.getByRole("button", { name: "Settings" }));
    expect(screen.queryByRole("link", { name: "How to play" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Sings reference" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("link", { name }));
    expect(await screen.findByRole("heading", { name: `${name} scene` })).toBeVisible();
  },
);

test("production Settings keeps the deck selector without developer links", async () => {
  vi.stubEnv("DEV", false);
  const user = userEvent.setup();
  renderLobby();
  await user.click(screen.getByRole("button", { name: "Settings" }));
  await waitFor(() => expect(screen.getByRole("combobox", { name: "Card deck" })).toBeVisible());
  for (const name of ["Animation playground", "Component gallery", "Card collection"])
    expect(screen.queryByRole("link", { name })).not.toBeInTheDocument();
});

test("Settings has no appearance selector and returns keyboard focus on Escape", async () => {
  const user = userEvent.setup();
  renderLobby();
  const settings = screen.getByRole("button", { name: "Settings" });
  await user.click(settings);
  expect(screen.queryByRole("button", { name: "Dark" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Light" })).not.toBeInTheDocument();
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  await waitFor(() => expect(settings).toHaveFocus());
});

test("Settings opens credits, then returns focus to its credits link", async () => {
  const user = userEvent.setup();
  renderLobby();
  await user.click(screen.getByRole("button", { name: "Settings" }));
  await user.click(screen.getByRole("link", { name: "Credits & licenses" }));
  expect(await screen.findByRole("region", { name: "Credits content" })).toBeVisible();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Settings" }));
  expect(await screen.findByRole("dialog", { name: "Settings" })).toBeVisible();
  await waitFor(() =>
    expect(screen.getByRole("link", { name: "Credits & licenses" })).toHaveFocus(),
  );
});

test("Escape closes the mode picker and returns focus to Tavern", async () => {
  const user = userEvent.setup();
  renderLobby();
  const play = screen.getByRole("button", { name: "Tavern" });
  await user.click(play);
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  await waitFor(() => expect(play).toHaveFocus());
});

test.each(["{Enter}", " "])("the tavern opens the Tavern picker with %s", async (key) => {
  const user = userEvent.setup();
  renderLobby();
  const tavern = screen.getByRole("button", { name: "Tavern" });
  tavern.focus();
  await user.keyboard(key);
  expect(await screen.findByRole("dialog", { name: "Tavern" })).toBeVisible();
  expect(setupGame).not.toHaveBeenCalled();
});

test("the presentational HUD never writes an economy or performs network requests", async () => {
  const user = userEvent.setup();
  const storageSpy = vi.spyOn(Storage.prototype, "setItem");
  const fetchSpy = vi.spyOn(globalThis, "fetch");
  renderLobby();
  for (const resource of ["Energy", "Coins", "Diamonds"]) {
    const action = screen.getByRole("button", { name: `${resource}: Unavailable` });
    expect(action).toHaveTextContent("—");
    await user.click(action);
  }
  await user.click(screen.getByRole("button", { name: "Player profile" }));
  expect(screen.getByText("Level —")).toBeVisible();
  expect(screen.getByRole("img", { name: "Experience unavailable" })).toBeVisible();
  expect(storageSpy).not.toHaveBeenCalled();
  expect(fetchSpy).not.toHaveBeenCalled();
  storageSpy.mockRestore();
  fetchSpy.mockRestore();
});

test("future activities cannot start a game; return to Tavern to choose a format", async () => {
  const user = userEvent.setup();
  renderLobby();
  for (const title of ["Campaign", "Arena"]) {
    const activity = screen.getByRole("button", { name: title });
    expect(activity).toHaveAccessibleDescription("Coming soon");
    await user.click(activity);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  }
  expect(setupGame).not.toHaveBeenCalled();
  expect(screen.queryByRole("button", { name: "All Caída modes" })).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Tavern" }));
  expect(await screen.findByRole("dialog", { name: "Tavern" })).toBeVisible();
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.getByRole("button", { name: "Tavern" })).toHaveFocus());
});

vi.mock("@/modules/assetLoading", () => ({
  ArtworkGate: ({ children }: { children: ReactNode }) => children,
}));
