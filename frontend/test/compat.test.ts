// @vitest-environment happy-dom
// Compatibility: translations, metric units, sensors Blip can't use, renamed entities,
// FP1 without event entities, and clocks that disagree.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/panel";
import type { BlipPanel } from "../src/panel";
import type { HassEntity, HomeAssistant } from "../src/hass";
import { discover, findUnsupported } from "../src/discovery";
import { PROFILES } from "../src/profile";
import { EN, LANGS, STRINGS, pickLang, translator, unitsFor } from "../src/i18n";

const FULL = 16777215;
const ent = (entity_id: string, state: string, at = Date.now(), attributes: Record<string, unknown> = {}): HassEntity => ({
  entity_id,
  state,
  attributes,
  last_changed: new Date(at).toISOString(),
  last_updated: new Date(at).toISOString(),
});
const fp300 = (p: string, at = Date.now()) => [
  ent(`number.${p}_detection_range`, `${FULL}`, at, { max: FULL }),
  ent(`binary_sensor.${p}_presence`, "on", at),
  ent(`sensor.${p}_target_distance`, "1.3", at),
  ent(`button.${p}_track_target_distance`, "unknown", at),
];
const byId = (list: HassEntity[]) => Object.fromEntries(list.map((e) => [e.entity_id, e]));

let el: BlipPanel | undefined;
let callService: ReturnType<typeof vi.fn<HomeAssistant["callService"]>>;
const q = <T extends Element>(sel: string, i = 0) => el!.shadowRoot!.querySelectorAll<T & HTMLElement>(sel)[i];
const text = (sel: string) => q(sel)?.textContent?.replace(/\s+/g, " ").trim();
async function mount(hass: Partial<HomeAssistant>) {
  el = document.createElement("blip-panel");
  el.hass = { states: {}, callService, ...hass } as HomeAssistant;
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
  el = undefined;
  vi.useRealTimers();
});

describe("translations", () => {
  it("every language has every English key, with the same placeholders", () => {
    const en = STRINGS.en as Record<string, string>;
    const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const lang of LANGS) {
      const dict = STRINGS[lang] as Record<string, string>;
      for (const key of Object.keys(en)) {
        if (key === "seconds") continue; // "{s}s" is the same in most languages
        expect(dict[key], `${lang}.${key}`).toBeDefined();
        expect(vars(dict[key]), `${lang}.${key} placeholders`).toEqual(vars(en[key]));
      }
    }
  });

  it("picks Home Assistant's language, falling back to English", () => {
    expect(pickLang("nl-BE")).toBe("nl");
    expect(pickLang("de")).toBe("de");
    expect(pickLang("ja")).toBe("en");
    expect(pickLang(undefined)).toBe("en");
    expect(translator("fr")("pillBand", { n: 2, from: "0.25", to: "0.50", unit: "m" })).toBe("Bande 2 · 0.25–0.50 m");
    expect(EN("activeRegions", { list: "1, 3" })).toBe("Active regions: 1, 3");
  });

  it("shows the panel in Dutch for a Dutch Home Assistant", async () => {
    await mount({ states: byId(fp300("den_fp300")), language: "nl", locale: { language: "nl" } });
    expect(text(".aim h2")).toBe("Richttest");
    expect(text(".editbtn")).toBe("Zones bewerken");
  });
});

describe("units", () => {
  it("follows Home Assistant's unit system", () => {
    expect(unitsFor("km").fmt(1.25)).toBe("1.25");
    expect(unitsFor("mi").fmt(1.25)).toBe("4.1");
    expect(unitsFor(undefined).unit).toBe("ft");
  });

  it("shows meters on a metric Home Assistant", async () => {
    await mount({ states: byId(fp300("den_fp300")), config: { unit_system: { length: "km" } } });
    expect(text(".pill")).toBe("24/24 bands · 6.00 m");
    expect(q(".fan text.lbl")?.textContent).toBe("1 m");
  });

  it("keeps feet on an imperial Home Assistant", async () => {
    await mount({ states: byId(fp300("den_fp300")), config: { unit_system: { length: "mi" } } });
    expect(text(".pill")).toBe("24/24 bands · 19.7 ft");
  });
});

describe("sensors Blip can't use", () => {
  const zhaFp300 = { id: "z1", name: "lumi.sensor", name_by_user: "Kitchen FP300", manufacturer: "Aqara", model: "PS-S04D", identifiers: [["zha", "00:11"]] as [string, string][] };

  it("names the sensor and its integration", () => {
    const list = findUnsupported({ devices: { z1: zhaFp300 } }, PROFILES, []);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ name: "Kitchen FP300", integration: "zha" });
    expect(list[0].profile.id).toBe("aqara_fp300");
  });

  it("matches the model name as a whole word (FP1 isn't FP1E)", () => {
    const fp1e = { id: "e", name: "Aqara FP1E", name_by_user: null, model: "Presence sensor FP1E" };
    expect(findUnsupported({ devices: { e: fp1e } }, PROFILES, [])).toEqual([]);
  });

  it("explains it on the empty page", async () => {
    await mount({ devices: { z1: zhaFp300 } });
    expect(text(".unsupported")).toBe("Blip found Kitchen FP300 (Aqara FP300) on ZHA. Blip needs Zigbee2MQTT for now.");
  });

  it("says the entities are missing when it's on Zigbee2MQTT", async () => {
    const z2m = { ...zhaFp300, model: "Presence sensor FP300", identifiers: [["mqtt", "zigbee2mqtt_0x1"]] as [string, string][] };
    await mount({ devices: { z1: z2m } });
    expect(text(".unsupported")).toContain("but not the entities it needs");
  });
});

describe("renamed and numbered entities", () => {
  const dev = { d1: { id: "d1", name: "Office FP300", name_by_user: null, manufacturer: "Aqara", model: "Presence sensor FP300" } };
  const reg = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, { entity_id: id, device_id: "d1" }]));

  it("finds a duplicate Home Assistant numbered _2", () => {
    const list = [...fp300("office_fp300")];
    list[2] = ent("sensor.office_fp300_target_distance_2", "1.3");
    const states = byId(list);
    const [s] = discover({ states, devices: dev, entities: reg(Object.keys(states)) }, PROFILES);
    expect(s.entities.distance).toBe("sensor.office_fp300_target_distance_2");
  });

  it("finds a renamed entity by its name", () => {
    const list = [...fp300("office_fp300")];
    list[3] = ent("button.office_radar_ping", "unknown", Date.now(), { friendly_name: "Office FP300 Track target distance" });
    const states = byId(list);
    const [s] = discover({ states, devices: dev, entities: reg(Object.keys(states)) }, PROFILES);
    expect(s.entities.track).toBe("button.office_radar_ping");
  });

  it("stays strict when asked (the profile checker)", () => {
    const list = [...fp300("office_fp300")];
    list[2] = ent("sensor.office_fp300_target_distance_2", "1.3");
    const states = byId(list);
    const [s] = discover({ states, devices: dev, entities: reg(Object.keys(states)) }, PROFILES, { loose: false });
    expect(s.entities.distance).toBeUndefined();
  });
});

describe("FP1 without event entities", () => {
  it("explains how to turn them on", async () => {
    const id = "binary_sensor.living_fp1_presence";
    await mount({
      states: { [id]: ent(id, "on") },
      devices: { f: { id: "f", name: "FP1", name_by_user: null, manufacturer: "Aqara", model: "Presence sensor FP1" } },
      entities: { [id]: { entity_id: id, device_id: "f" } },
    });
    expect(text(".aim-note")).toContain("experimental event entities");
  });
});

describe("clocks that disagree", () => {
  // Home Assistant's clock is 2 minutes behind (or ahead of) this device.
  for (const skew of [-120_000, 120_000]) {
    it(`goes live on a new reading with Home Assistant ${skew < 0 ? "behind" : "ahead"}`, async () => {
      const P = "den_fp300";
      const ha = (offset: number) => Date.now() + skew + offset;
      await mount({ states: byId(fp300(P, ha(-60_000))) });
      q<HTMLButtonElement>("button.switch").click();
      await el!.updateComplete;
      expect(text(".aim-state")).toContain("Waiting");

      vi.advanceTimersByTime(2000);
      const next = byId(fp300(P, ha(-60_000)));
      next[`sensor.${P}_target_distance`] = ent(`sensor.${P}_target_distance`, "1.6", ha(0));
      el!.hass = { states: next, callService } as HomeAssistant;
      await el!.updateComplete;
      expect(text(".aim-state")).toContain("Coverage test active");
      expect(text(".pill")).toBe("Band 7 · 4.9–5.7 ft");

      vi.advanceTimersByTime(2000); // under 3 s since it arrived here: still not "lost you"
      await el!.updateComplete;
      expect(text(".pill")).toBe("Band 7 · 4.9–5.7 ft");
    });
  }
});
