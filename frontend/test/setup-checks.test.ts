import { describe, expect, it } from "vitest";
import { bandsLookReset, entityLabel, missingAimEntities, outageCheck, setupNotices } from "../src/setup-checks";
import { PROFILES, type Profile } from "../src/profile";
import type { HassEntity } from "../src/hass";

const fp300 = PROFILES.find((p) => p.id === "aqara_fp300")!;
const FULL = 16777215;
const st = (entity_id: string, state: string): HassEntity => ({ entity_id, state, attributes: {}, last_changed: "", last_updated: "" });
const ids = { detection_mode: "select.x_presence_detection_options", sensitivity: "select.x_motion_sensitivity" };
const states = (mode: string, sens: string) =>
  Object.fromEntries([st(ids.detection_mode, mode), st(ids.sensitivity, sens)].map((e) => [e.entity_id, e]));

describe("setupNotices (FP300)", () => {
  it("warns when radar is off (PIR only)", () => {
    const n = setupNotices(fp300, ids, states("pir", "high"));
    expect(n).toHaveLength(1);
    expect(n[0]).toMatchObject({ role: "detection_mode", level: "warn" });
    expect(n[0].message).toMatch(/Radar is off/);
  });

  it("is quiet for Both and mmWave, in any case", () => {
    expect(setupNotices(fp300, ids, states("both", "high"))).toEqual([]);
    expect(setupNotices(fp300, ids, states("mmWave", "Medium"))).toEqual([]);
  });

  it("hints when sensitivity is low, after any warning", () => {
    const n = setupNotices(fp300, ids, states("pir", "low"));
    expect(n.map((x) => x.level)).toEqual(["warn", "hint"]);
    expect(n[1].message).toMatch(/sensitivity is Low/i);
  });

  it("stays quiet when the entity is missing, unknown or unavailable", () => {
    expect(setupNotices(fp300, {}, states("pir", "low"))).toEqual([]);
    expect(setupNotices(fp300, ids, states("unknown", "unavailable"))).toEqual([]);
  });

  it("ignores a profile without setup checks", () => {
    const bare: Profile = { ...fp300, setup: undefined };
    expect(setupNotices(bare, ids, states("pir", "low"))).toEqual([]);
  });
});

describe("missingAimEntities", () => {
  it("names the aim-test entities Blip couldn't find", () => {
    expect(missingAimEntities(fp300, { track: "button.x_track_target_distance" })).toEqual(["Target distance"]);
    expect(missingAimEntities(fp300, {})).toEqual(["Track target distance", "Target distance"]);
    expect(missingAimEntities(fp300, { track: "b", distance: "d" })).toEqual([]);
  });

  it("labels an entity by its suffix", () => {
    expect(entityLabel({ domain: "sensor", suffix: "_power_outage_count" })).toBe("Power outage count");
  });
});

describe("bandsLookReset", () => {
  it("warns when bands are all on again after a different save", () => {
    expect(bandsLookReset(8388607, FULL, FULL, false)).toBe(true);
  });

  it("stays quiet if the saved bands were all on: a reset loses nothing", () => {
    expect(bandsLookReset(FULL, FULL, FULL, false)).toBe(false);
  });

  it("stays quiet with no save, a save still pending, unknown bands, or bands not all on", () => {
    expect(bandsLookReset(null, FULL, FULL, false)).toBe(false);
    expect(bandsLookReset(8388607, FULL, FULL, true)).toBe(false);
    expect(bandsLookReset(8388607, undefined, FULL, false)).toBe(false);
    expect(bandsLookReset(8388607, 8388607, FULL, false)).toBe(false);
    expect(bandsLookReset(8388607, 4194303, FULL, false)).toBe(false);
  });
});

describe("outageCheck", () => {
  it("flags a drop in the power outage count (re-paired)", () => {
    expect(outageCheck(5, "0")).toEqual({ store: 0, dropped: true });
  });

  it("doesn't flag the first reading, a rise or the same count", () => {
    expect(outageCheck(null, "4")).toEqual({ store: 4, dropped: false });
    expect(outageCheck(4, "5")).toEqual({ store: 5, dropped: false });
    expect(outageCheck(5, "5")).toEqual({ store: 5, dropped: false });
  });

  it("keeps the last count when the entity has no number", () => {
    expect(outageCheck(5, "unavailable")).toEqual({ store: 5, dropped: false });
    expect(outageCheck(5, undefined)).toEqual({ store: 5, dropped: false });
    expect(outageCheck(null, "unknown")).toEqual({ store: null, dropped: false });
  });
});
