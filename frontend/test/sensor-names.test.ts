// @vitest-environment happy-dom
// Issue 31: sensors named only "Presence" (Home Assistant 2026.11 naming) show their room,
// and two that would still look the same get their Zigbee2MQTT name as a second line.
import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/panel";
import type { BlipPanel } from "../src/panel";
import type { HassEntity, HomeAssistant } from "../src/hass";
import { discover, withArea } from "../src/discovery";
import { PROFILES } from "../src/profile";

const FULL = 16777215;
const ent = (entity_id: string, state: string, attributes: Record<string, unknown> = {}): HassEntity => ({
  entity_id,
  state,
  attributes,
  last_changed: new Date().toISOString(),
  last_updated: new Date().toISOString(),
});
const fp300 = (p: string) => [
  ent(`number.${p}_detection_range`, `${FULL}`, { max: FULL }),
  ent(`binary_sensor.${p}_presence`, "on"),
  ent(`sensor.${p}_target_distance`, "1.3"),
  ent(`button.${p}_track_target_distance`, "unknown"),
];
type Dev = { z2m: string; prefix: string; renamed?: string; area?: string };
function hassFor(devs: Dev[]) {
  const states: Record<string, HassEntity> = {};
  const entities: NonNullable<HomeAssistant["entities"]> = {};
  const devices: NonNullable<HomeAssistant["devices"]> = {};
  devs.forEach((d, i) => {
    const id = `dev${i}`;
    for (const e of fp300(d.prefix)) {
      states[e.entity_id] = e;
      entities[e.entity_id] = { entity_id: e.entity_id, device_id: id };
    }
    devices[id] = { id, name: d.z2m, name_by_user: d.renamed ?? null, manufacturer: "Aqara", model: "Presence sensor FP300", area_id: d.area ?? null };
  });
  const areas = { pantry: { area_id: "pantry", name: "Pantry" }, closet: { area_id: "closet", name: "Master Closet" } };
  return { states, entities, devices, areas };
}

describe("sensor names with rooms", () => {
  it("puts the room in front of a short name", () => {
    const list = discover(
      hassFor([
        { z2m: "pantry_fp300", prefix: "pantry_fp300", renamed: "Presence", area: "pantry" },
        { z2m: "closet_fp300", prefix: "closet_fp300", renamed: "Presence", area: "closet" },
      ]),
      PROFILES,
    );
    expect(list.map((s) => s.name)).toEqual(["Master Closet Presence", "Pantry Presence"]);
    expect(list.every((s) => s.detail === undefined)).toBe(true);
  });

  it("doesn't repeat a room the name already starts with", () => {
    expect(withArea("Pantry Presence", "Pantry")).toBe("Pantry Presence");
    expect(withArea("pantry presence", "Pantry")).toBe("pantry presence");
    expect(withArea("Presence", undefined)).toBe("Presence");
  });

  it("uses an entity's room when the device has none", () => {
    const h = hassFor([{ z2m: "pantry_fp300", prefix: "pantry_fp300", renamed: "Presence" }]);
    h.entities["binary_sensor.pantry_fp300_presence"].area_id = "pantry";
    expect(discover(h, PROFILES)[0].name).toBe("Pantry Presence");
  });

  it("adds the Zigbee2MQTT name only when two still look the same", () => {
    const list = discover(
      hassFor([
        { z2m: "pantry_fp300", prefix: "pantry_fp300", renamed: "Presence" },
        { z2m: "closet_fp300", prefix: "closet_fp300", renamed: "Presence" },
        { z2m: "office_fp300", prefix: "office_fp300", renamed: "Office" },
      ]),
      PROFILES,
    );
    expect(list.map((s) => [s.name, s.detail])).toEqual([
      ["Office", undefined],
      ["Presence", "closet_fp300"],
      ["Presence", "pantry_fp300"],
    ]);
  });

  it("falls back to the entity ids when the devices weren't renamed", () => {
    const list = discover(
      hassFor([
        { z2m: "Presence", prefix: "pantry_fp300" },
        { z2m: "Presence", prefix: "closet_fp300" },
      ]),
      PROFILES,
    );
    expect(list.map((s) => s.detail)).toEqual(["closet_fp300", "pantry_fp300"]);
  });
});

describe("the picker", () => {
  let el: BlipPanel;
  afterEach(() => el.remove());

  it("shows the second line under the name and after it in the list, never a number", async () => {
    el = document.createElement("blip-panel");
    el.hass = {
      ...hassFor([
        { z2m: "pantry_fp300", prefix: "pantry_fp300", renamed: "Presence" },
        { z2m: "closet_fp300", prefix: "closet_fp300", renamed: "Presence" },
      ]),
      callService: vi.fn().mockResolvedValue(undefined),
    } as HomeAssistant;
    document.body.append(el);
    await el.updateComplete;
    const root = el.shadowRoot!;
    const options = [...root.querySelectorAll("option")].map((o) => o.textContent);
    expect(options).toEqual(["Presence · closet_fp300", "Presence · pantry_fp300"]);
    expect(root.querySelector(".picker-detail")?.textContent).toBe("closet_fp300");
    expect(root.textContent).not.toMatch(/\(2\)/);
  });

  it("shows the room for a single sensor, with no second line", async () => {
    el = document.createElement("blip-panel");
    el.hass = {
      ...hassFor([{ z2m: "pantry_fp300", prefix: "pantry_fp300", renamed: "Presence", area: "pantry" }]),
      callService: vi.fn().mockResolvedValue(undefined),
    } as HomeAssistant;
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".picker.single")?.textContent).toBe("Pantry Presence");
    expect(el.shadowRoot!.querySelector(".picker-detail")).toBeNull();
  });
});
