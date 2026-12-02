import { useEffect } from "react";
import type { ReactNode } from "react";
import { MemoryRouter, useNavigate } from "react-router";

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

import type { Experiment, Lab } from "../application/lab";
import { AnimationPlayground } from "./AnimationPlayground";

const viewport = vi.hoisted(() => ({ mount: vi.fn(), unmount: vi.fn() }));
const audio = vi.hoisted(() => ({
  playDealCard: vi.fn(),
  playCard: vi.fn(),
  dispose: vi.fn(),
  stop: vi.fn(),
  prepare: vi.fn(),
  playCapture: vi.fn(),
}));
vi.mock("../adapters/audio/howlerAudio", () => ({ createHowlerAudio: () => audio }));
vi.mock("../adapters/three/LabViewport", () => ({
  LabViewport: ({
    lab,
    experiment,
    footerActions,
  }: {
    lab: Lab;
    experiment?: Experiment;
    footerActions: ReactNode;
  }) => {
    useEffect(() => {
      viewport.mount();
      return () => viewport.unmount();
    }, []);
    useEffect(() => {
      if (experiment) lab.run(experiment);
    }, [lab, experiment]);
    return (
      <section>
        <output aria-label="Scene state">{JSON.stringify(lab.getState())}</output>
        <footer>{footerActions}</footer>
      </section>
    );
  },
}));

afterEach(cleanup);
beforeEach(() => vi.clearAllMocks());

function scene() {
  return JSON.parse(screen.getByLabelText("Scene state").textContent!);
}
function HistoryControls() {
  const navigate = useNavigate();
  return (
    <>
      <button onClick={() => navigate(-1)}>History back</button>
      <button onClick={() => navigate(1)}>History forward</button>
    </>
  );
}
function open(initialEntries = ["/dev/animations"]) {
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <AnimationPlayground />
      <HistoryControls />
    </MemoryRouter>,
  );
}

function openPoints() {
  fireEvent.click(screen.getByRole("tab", { name: /^Table\s*\d/ }));
  fireEvent.click(screen.getByRole("link", { name: "Earned points" }));
}

describe("Animation playground", () => {
  it("opens points through the Table catalog and supports catalog link history without replaying old state", () => {
    open(["/dev/animations?study=table&animation=points"]);
    expect(screen.getByRole("tab", { name: /^Table/ })).toHaveAttribute("aria-selected", "true");
    const points = screen.getByRole("link", { name: "Earned points" });
    expect(points).toHaveAttribute("aria-current", "page");
    expect(points.getAttribute("href")).toContain("animation=points");
    fireEvent.click(screen.getByRole("button", { name: "Clear table" }));
    expect(document.querySelector("[data-score-award]")).not.toBeNull();
    fireEvent.click(screen.getByRole("link", { name: "Deal cards" }));
    expect(document.querySelector("[data-score-award]")).toBeNull();
    expect(screen.getByLabelText("Scene state")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "History back" }));
    expect(screen.getByRole("heading", { name: "Earned points" })).toBeVisible();
    expect(document.querySelector("[data-score-award]")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "History forward" }));
    expect(screen.getByRole("link", { name: "Deal cards" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(scene().tableDeals).toBe(0);
  });

  it("places every composed preview in one catalog, stage, playback and modifier workspace", () => {
    open();
    function workspace(control: string, playback = "Reset scene") {
      expect(document.querySelectorAll("[data-study-workspace]")).toHaveLength(1);
      expect(screen.getAllByRole("group", { name: "Animation catalog" })).toHaveLength(1);
      const modifiers = screen.getByRole("complementary", { name: "Animation modifiers" });
      expect(within(modifiers).getByRole("combobox", { name: control })).toBeVisible();
      expect(
        within(screen.getByLabelText("Playback controls")).getByRole("button", {
          name: playback,
        }),
      ).toBeVisible();
      expect(screen.getByRole("region", { name: "Animation stage" })).toBeVisible();
    }
    workspace("Motion easing");
    fireEvent.click(screen.getByRole("tab", { name: /^Deck stack/ }));
    workspace("Motion easing");
    fireEvent.click(screen.getByRole("tab", { name: /^Table\s*\d/ }));
    workspace("Motion easing");
    fireEvent.click(screen.getByRole("link", { name: "Table bonus" }));
    workspace("Playback speed");
    fireEvent.click(screen.getByRole("link", { name: "Clean table" }));
    workspace("Capturing seat");
    openPoints();
    expect(screen.queryByRole("tab", { name: "Points" })).not.toBeInTheDocument();
    const catalog = screen.getByRole("group", { name: "Animation catalog" });
    expect(within(catalog).getByRole("link", { name: "Earned points" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(catalog).queryByRole("button")).not.toBeInTheDocument();
    expect(
      within(screen.getByRole("complementary", { name: "Animation modifiers" })).getByRole(
        "button",
        { name: "Clear table" },
      ),
    ).toBeVisible();
    expect(
      within(screen.getByRole("complementary", { name: "Animation modifiers" })).getByRole(
        "button",
        { name: "2vs2" },
      ),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("tab", { name: /^Sings/ }));
    for (const name of [
      "Pair",
      "Patrol",
      "Watchtower",
      "Register",
      "Big House",
      "Small House",
      "Three of a Kind",
    ]) {
      fireEvent.click(screen.getByRole("link", { name }));
      workspace("Declaring seat");
    }
    expect(
      within(screen.getByRole("complementary", { name: "Animation modifiers" })).getByRole(
        "combobox",
        { name: "Combination value" },
      ),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("link", { name: "Open live flow" }));
    workspace("Deal example", "Reset deal");
    expect(document.querySelector("[data-sing-stage]")).toBeNull();
    expect(document.querySelectorAll("[data-sing-flow-preview]")).toHaveLength(1);
    fireEvent.click(
      within(screen.getByRole("group", { name: "Animation catalog" })).getByRole("link", {
        name: "Pair",
      }),
    );
    workspace("Declaring seat");
    expect(document.querySelector("[data-sing-flow-preview]")).toBeNull();
  });

  it("opens Watchtower and disposes its lookout when switching to another Sing", () => {
    open();
    fireEvent.click(screen.getByRole("tab", { name: /^Sings/ }));
    fireEvent.click(screen.getByRole("link", { name: /^Watchtower$/ }));
    expect(screen.getByRole("heading", { name: "Watchtower declaration" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    document
      .querySelectorAll("[data-watchtower-stage] .hidden img")
      .forEach((img) => fireEvent.load(img));
    expect(document.querySelector("[data-watchtower-reveal]")).toHaveTextContent(/^Watchtower$/);
    fireEvent.click(screen.getByRole("link", { name: /^Patrol$/ }));
    expect(document.querySelector("[data-watchtower-stage]")).toBeNull();
    expect(screen.getByRole("heading", { name: "Patrol declaration" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    document
      .querySelectorAll("[data-patrol-stage] .hidden img")
      .forEach((img) => fireEvent.load(img));
    expect(document.querySelectorAll("[data-patrol-guard]")).toHaveLength(3);
  });

  it("switches between the distinct Pair and Patrol studies and cancels the departing scene", () => {
    open();
    fireEvent.click(screen.getByRole("tab", { name: /^Sings/ }));
    fireEvent.click(screen.getByRole("link", { name: /^Patrol$/ }));
    expect(screen.getByRole("heading", { name: "Patrol declaration" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    document
      .querySelectorAll("[data-patrol-stage] .hidden img")
      .forEach((img) => fireEvent.load(img));
    expect(document.querySelectorAll("[data-patrol-guard]")).toHaveLength(3);
    fireEvent.click(screen.getByRole("link", { name: /^Pair$/ }));
    expect(document.querySelector("[data-patrol-stage]")).toBeNull();
    expect(screen.getByRole("heading", { name: "Pair declaration" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    document
      .querySelectorAll("[data-pair-stage] .hidden img")
      .forEach((img) => fireEvent.load(img));
    expect(document.querySelector("[data-pair-scroll]")).toHaveTextContent(/^Pair$/);
    openPoints();
    expect(document.querySelector("[data-pair-stage]")).toBeNull();
  });

  it("isolates the Pair declaration study and disposes it when leaving Sings", () => {
    open();
    fireEvent.click(screen.getByRole("tab", { name: /^Sings/ }));
    expect(screen.getByRole("heading", { name: "Pair declaration" })).toBeVisible();
    expect(screen.queryByLabelText("Scene state")).not.toBeInTheDocument();
    expect(screen.queryByRole("spinbutton", { name: "Timeline speed" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    document
      .querySelectorAll("[data-pair-stage] .hidden img")
      .forEach((img) => fireEvent.load(img));
    expect(document.querySelector("[data-pair-scroll]")).toHaveTextContent(/^Pair$/);
    fireEvent.click(screen.getByRole("tab", { name: /^Card/ }));
    expect(document.querySelector("[data-pair-stage]")).toBeNull();
    expect(screen.getByLabelText("Scene state")).toBeVisible();
  });

  it("isolates the shared points animation and resets or leaves an active flight", () => {
    open();
    openPoints();
    expect(screen.getByRole("heading", { name: "Earned points" })).toBeVisible();
    expect(screen.queryByLabelText("Scene state")).not.toBeInTheDocument();
    expect(screen.queryByRole("spinbutton", { name: "Timeline speed" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear table" }));
    expect(document.querySelector("[data-score-award]")).toHaveTextContent("+4");
    fireEvent.click(screen.getByRole("button", { name: "Reset scene" }));
    expect(document.querySelector("[data-score-award]")).toBeNull();
    expect(screen.getByRole("list", { name: "Scores" })).toHaveTextContent("0");
    fireEvent.click(screen.getByRole("button", { name: "1vs2" }));
    expect(document.querySelectorAll("[data-score-side]")).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "2vs2" }));
    expect(document.querySelectorAll("[data-score-side]")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "All recipients" }));
    expect(document.querySelector("[data-score-award]")).not.toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: /^Card/ }));
    expect(document.querySelector("[data-score-award]")).toBeNull();
    expect(screen.getByRole("button", { name: "Play / replay" })).toBeVisible();
  });

  it("opens the bonus from Table and restores the other table studies on leave", () => {
    open();
    expect(screen.queryByRole("tab", { name: "Table bonus" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Table bonus" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /^Table\s*\d/ }));
    fireEvent.click(screen.getByRole("link", { name: "Table bonus" }));
    expect(screen.getByRole("heading", { name: "Table build bonus" })).toBeVisible();
    expect(screen.queryByRole("spinbutton", { name: "Timeline speed" })).not.toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Playback speed" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    fireEvent.click(screen.getByRole("link", { name: "Deal cards" }));
    expect(screen.queryByRole("heading", { name: "Table build bonus" })).not.toBeInTheDocument();
    expect(document.querySelector("[data-bonus-card]")).toBeNull();
    expect(screen.getByLabelText("Scene state")).toBeVisible();
    expect(screen.getByRole("spinbutton", { name: "Timeline speed" })).toBeVisible();
  });

  it("opens the clean-table study with its own controls and clears it on leave", () => {
    open();
    fireEvent.click(screen.getByRole("tab", { name: /^Table\s*\d/ }));
    fireEvent.click(screen.getByRole("link", { name: "Clean table" }));
    expect(screen.getByRole("heading", { name: "Clean table bonus" })).toBeVisible();
    expect(screen.getByRole("combobox", { name: "Capturing seat" })).toBeVisible();
    expect(screen.getByRole("checkbox", { name: "Reduce motion" })).toBeVisible();
    expect(screen.queryByRole("spinbutton", { name: "Timeline speed" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "Deal cards" }));
    expect(document.querySelector("[data-clean-table-stage]")).toBeNull();
    expect(screen.getByLabelText("Scene state")).toBeVisible();
  });

  it("replays from fresh state rather than toggling the previous result", () => {
    open();
    expect(scene().faceUp).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(scene().faceUp).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(scene().faceUp).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Reset scene" }));
    expect(scene().faceUp).toBe(true);
  });

  it("keeps the viewport mounted across replay, tuning, reset, and study changes", () => {
    open();
    const canvasHost = screen.getByLabelText("Scene state");
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    fireEvent.change(screen.getByRole("spinbutton", { name: "Timeline speed" }), {
      target: { value: "0.5" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset scene" }));
    const tableTab = screen.getByRole("tab", { name: /^Table\s*\d/ });
    fireEvent.click(tableTab);
    expect(tableTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toContainElement(canvasHost);
    fireEvent.click(screen.getByRole("tab", { name: /^Card/ }));
    expect(screen.getByLabelText("Scene state")).toBe(canvasHost);
    expect(viewport.mount).toHaveBeenCalledTimes(1);
    expect(viewport.unmount).not.toHaveBeenCalled();
  });

  it("restarts drops directly without an intermediate empty scene", () => {
    open();
    fireEvent.click(screen.getByRole("link", { name: "Shatter frozen card" }));
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(scene()).toMatchObject({ cardFalls: 1, cardDropEffect: "ice" });
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(scene()).toMatchObject({ cardFalls: 1, cardDropEffect: "ice" });
    expect(viewport.mount).toHaveBeenCalledTimes(1);
  });

  it("prepares the same dealt hand for standalone capture replays", () => {
    open();
    fireEvent.click(screen.getByRole("tab", { name: /^Table\s*\d/ }));
    fireEvent.click(screen.getByRole("link", { name: "Fall capture" }));
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(scene()).toMatchObject({ tableDeals: 1, tableCaptures: 1, tablePlays: 0 });
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(scene().tableCaptures).toBe(1);
  });

  it("prepares an existing table card for ordinary capture and keeps replay mounted", () => {
    open();
    fireEvent.click(screen.getByRole("tab", { name: /^Table\s*\d/ }));
    expect(screen.getByRole("link", { name: "Fall capture" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "Capture card" }));
    expect(screen.queryByRole("combobox", { name: "Capture impact" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(scene()).toMatchObject({
      tableDeals: 1,
      centerDeals: 1,
      tableCaptures: 1,
      activeCaptureMode: "card",
      activeCaptureIntensity: "plain",
    });
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(scene().tableCaptures).toBe(1);
    expect(viewport.mount).toHaveBeenCalledTimes(1);
  });

  it("prepares the cascade board and replays without remounting the viewport", () => {
    open();
    fireEvent.click(screen.getByRole("tab", { name: /^Table\s*\d/ }));
    fireEvent.click(screen.getByRole("link", { name: "Cascade capture" }));
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(scene()).toMatchObject({
      tableDeals: 1,
      centerDeals: 1,
      tableCaptures: 1,
      activeCaptureMode: "cascade",
      activeCaptureIntensity: "plain",
    });
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(scene().tableCaptures).toBe(1);
    expect(viewport.mount).toHaveBeenCalledTimes(1);
  });

  it("starts counting with an exhausted deck and replays or tunes without remounting", () => {
    open();
    fireEvent.click(screen.getByRole("tab", { name: /^Table\s*\d/ }));
    fireEvent.click(screen.getByRole("link", { name: "Count cards" }));
    expect(screen.getByRole("spinbutton", { name: "Captured cards" })).toHaveValue(26);
    expect(
      within(screen.getByRole("complementary", { name: "Animation modifiers" })).getByRole(
        "combobox",
        { name: "Counting format" },
      ),
    ).toHaveTextContent("Teams");
    expect(screen.getByRole("combobox", { name: "Counting quota" })).toHaveTextContent("20");
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(scene()).toMatchObject({ tableCounts: 1, tableDeals: 0, centerDeals: 0 });
    fireEvent.change(screen.getByRole("spinbutton", { name: "Captured cards" }), {
      target: { value: "18" },
    });
    expect(scene().tableCounts).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(scene().tableCounts).toBe(1);
    expect(viewport.mount).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Reset scene" }));
    expect(scene().tableCounts).toBe(0);
  });

  it("restarts the active preview when tuning changes and rejects out-of-range values", () => {
    open();
    fireEvent.click(screen.getByRole("link", { name: "Shake card" }));
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    fireEvent.change(screen.getByRole("spinbutton", { name: "Timeline speed" }), {
      target: { value: "0.5" },
    });
    expect(screen.getByRole("spinbutton", { name: "Timeline speed" })).toHaveValue(0.5);
    expect(scene().impact).toBe(1);
    fireEvent.change(screen.getByRole("spinbutton", { name: "Timeline speed" }), {
      target: { value: "0" },
    });
    expect(screen.getByRole("spinbutton", { name: "Timeline speed" })).toHaveValue(0.5);
  });
  it("prepares audio in Play and cancels old audio on replay, reset, study changes and unmount", () => {
    const view = render(
      <MemoryRouter>
        <AnimationPlayground />
      </MemoryRouter>,
    );
    expect(audio.prepare).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(audio.prepare).toHaveBeenCalledOnce();
    expect(audio.stop).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Play / replay" }));
    expect(audio.stop).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "Reset scene" }));
    expect(audio.stop).toHaveBeenCalledTimes(3);
    fireEvent.click(screen.getByRole("tab", { name: /^Table\s*\d/ }));
    expect(audio.stop).toHaveBeenCalledTimes(4);
    view.unmount();
    expect(audio.dispose).toHaveBeenCalledOnce();
  });
});
