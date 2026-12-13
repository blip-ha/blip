// @vitest-environment happy-dom
// Setup warnings, the reset warning and the waiting fixes in the panel (FP300).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/panel";
import type { BlipPanel } from "../src/panel";
import type { HassEntity, HomeAssistant } from "../src/hass";

const P = "den_fp300";
const TRACK = `button.${P}_track_target_distance`;
const RANGE = `number.${P}_detection_range`;
const DIST = `sensor.${P}_target_distance`;
const PRESENCE = `binary_sensor.${P}_presence`;
const MODE = `select.${P}_presence_detection_options`;
const SENS = `select.${P}_motion_sensitivity`;
const OUTAGES = `sensor.${P}_power_outage_count`;
const FULL = 16777215;
const S = 1000;

const ent = (entity_id: string, state: string, at = Date.now(), attributes: Record<string, unknown> = {}): HassEntity => ({
  entity_id,
  state,
  attributes,
  last_changed: new Date(at).toISOString(),
  last_updated: new Date(at).toISOString(),
});

interface Opts {
  mask?: number;
  mode?: string;
  sens?: string;
  outages?: string;
  noTrack?: boolean;
  noDistance?: boolean;
  distAt?: number; // when the distance last updated
  presenceAt?: number;
}

let opts: Opts = {};
function states(o: Opts) {
  const list = [
    ent(RANGE, `${o.mask ?? FULL}.0`, Date.now(), { max: FULL }),
    ent(PRESENCE, "on", o.presenceAt),
    ent(`binary_sensor.${P}_pir_detection`, "off", o.presenceAt),
    ent(`sensor.${P}_battery`, "90", o.presenceAt),
  ];
  if (!o.noDistance) list.push(ent(DIST, "1.3", o.distAt));
  if (!o.noTrack) list.push(ent(TRACK, "unknown"));
  if (o.mode) list.push(ent(MODE, o.mode));
  if (o.sens) list.push(ent(SENS, o.sens));
  if (o.outages) list.push(ent(OUTAGES, o.outages));
  return Object.fromEntries(list.map((e) => [e.entity_id, e]));
}

let el: BlipPanel;
let callService: ReturnType<typeof vi.fn<HomeAssistant["callService"]>>;
const q = <T extends Element>(sel: string, i = 0) => el.shadowRoot!.querySelectorAll<T & HTMLElement>(sel)[i];
const text = (sel: string) => q(sel)?.textContent?.replace(/\s+/g, " ").trim();
const click = async (sel: string, i = 0) => {
  q(sel, i).click();
  await el.updateComplete;
};
const presses = () => callService.mock.calls.filter(([d, s, data]) => d === "button" && s === "press" && data?.entity_id === TRACK).length;
const set = async (o: Opts) => {
  opts = { ...opts, ...o };
  el.hass = { states: states(opts), callService };
  await el.updateComplete;
};
const tick = async (ms: number) => {
  vi.advanceTimersByTime(ms);
  await el.updateComplete;
};

async function mount(o: Opts) {
  opts = o;
  el = document.createElement("blip-panel");
  el.hass = { states: states(opts), callService };
  document.body.append(el);
  await el.updateComplete;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout", "Date"] });
  callService = vi.fn<HomeAssistant["callService"]>().mockResolvedValue(undefined);
  localStorage.clear();
});

afterEach(() => {
  el?.remove();
  vi.useRealTimers();
});

describe("Sensor setup card", () => {
  it("warns when radar is off and hints at low sensitivity", async () => {
    await mount({ mode: "pir", sens: "low" });
    expect(text(".notice.setup")).toContain("Radar is off");
    expect(text(".notice.setup")).toContain("Motion sensitivity is Low");
    expect(q(".notice.setup p.warn")).toBeDefined();
    expect(q(".notice.setup p.hint")).toBeDefined();
  });

  it("doesn't show when the settings suit Blip or Blip can't see them", async () => {
    await mount({ mode: "both", sens: "high" });
    expect(q(".notice.setup")).toBeUndefined();
    await set({ mode: undefined, sens: undefined });
    expect(q(".notice.setup")).toBeUndefined();
  });
});

describe("Missing aim-test entities", () => {
  it("names the entity to turn on", async () => {
    await mount({ noDistance: true });
    expect(text(".aim-note")).toBe(
      "Blip can't find the Target distance entity. If it's disabled, turn it on from the sensor's device page in Home Assistant.",
    );
  });

  it("names both when both are missing", async () => {
    await mount({ noDistance: true, noTrack: true });
    expect(text(".aim-note")).toContain("Track target distance and Target distance entities");
  });
});

describe("Reset warning", () => {
  /** Save band 24 off and let the sensor confirm it. */
  async function saveAndConfirm(mask: number) {
    await click("button.editbtn");
    await click("button.chip", 23);
    await click(".edit-actions .primary");
    await set({ mask });
  }

  it("warns when the bands come back all on after a confirmed save, and Dismiss clears it", async () => {
    await mount({});
    await saveAndConfirm(8388607);
    expect(q(".notice.reset")).toBeUndefined();
    await set({ mask: FULL }); // sensor reset
    expect(text(".notice.reset")).toContain("All 24 bands are back on, but you last saved 23 of 24 in Blip");
    await click(".notice.reset .dismiss");
    expect(q(".notice.reset")).toBeUndefined();
  });

  it("stays quiet when the saved bands were all on (a reset loses nothing)", async () => {
    await mount({ mask: 8388607 });
    await click("button.editbtn");
    await click(".edit-actions .ghost", 0); // All on
    await click(".edit-actions .primary");
    await set({ mask: FULL }); // confirmed: all on
    expect(localStorage.getItem(`blip.saved_bands.${P}`)).toBe(String(FULL));
    await set({ mask: FULL });
    expect(q(".notice.reset")).toBeUndefined();
  });

  it("stays quiet while a save is still waiting for the sensor", async () => {
    await mount({});
    await saveAndConfirm(8388607);
    await click("button.editbtn");
    await click("button.chip", 22);
    await click(".edit-actions .primary"); // pending
    await set({ mask: FULL });
    expect(q(".notice.reset")).toBeUndefined();
  });

  it("warns when the power outage count starts over", async () => {
    await mount({ outages: "4" });
    expect(q(".notice.reset")).toBeUndefined();
    await set({ outages: "0" });
    expect(text(".notice.reset")).toContain("power outage count started over");
    await set({ outages: "1" }); // still shown until dismissed
    expect(q(".notice.reset")).toBeDefined();
    await click(".notice.reset .dismiss");
    expect(q(".notice.reset")).toBeUndefined();
  });
});

describe("Waiting for the sensor", () => {
  it("re-sends Track when the sensor shows it's awake, not more than every 15 s", async () => {
    const before = Date.now() - 60 * S;
    await mount({ distAt: before, presenceAt: before });
    await click("button.switch");
    expect(presses()).toBe(1);

    await tick(20 * S);
    await set({ presenceAt: Date.now() }); // button tap woke it
    expect(presses()).toBe(2);

    await tick(5 * S);
    await set({ presenceAt: Date.now() }); // too soon: held back
    expect(presses()).toBe(2);
    await tick(11 * S); // the clock re-checks once 15 s have passed
    expect(presses()).toBe(3);
  });

  it("doesn't re-send once a distance has arrived", async () => {
    const before = Date.now() - 60 * S;
    await mount({ distAt: before, presenceAt: before });
    await click("button.switch");
    await tick(20 * S);
    await set({ distAt: Date.now(), presenceAt: Date.now() });
    expect(presses()).toBe(1);
    expect(text(".aim-state")).toContain("Coverage test active");
  });

  it("shows Send again after 30 s, which presses Track and restarts the re-arm", async () => {
    const before = Date.now() - 60 * S;
    await mount({ distAt: before, presenceAt: before });
    await click("button.switch");
    await tick(29 * S);
    expect(q(".send-again")).toBeUndefined();
    await tick(1 * S);
    expect(text(".aim-state .still")).toContain("If Target distance never changes");
    await click(".send-again");
    expect(presses()).toBe(2);
    await tick(10 * 60 * S - 1);
    expect(presses()).toBe(2); // re-arm now counts from the Send again press
    await tick(1);
    expect(presses()).toBe(3);
  });
});
