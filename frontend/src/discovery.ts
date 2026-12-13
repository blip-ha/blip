// No build-tool features here: the profile checker (plain Node) runs this same code.
import type { HassEntity, HomeAssistant } from "./hass.ts";
import { MODES } from "./modes.ts";
import type { DeviceMatch, EntityMatch, Profile, Role } from "./profile.ts";

/** A sensor Blip found, the profile it matched, and its entity for each role. */
export interface Sensor {
  key: string; // stable id: device id, or entity-id prefix without a registry
  name: string;
  profile: Profile;
  entities: Partial<Record<Role, string>>;
  matchedBy: "model" | "entities";
}

type Hass = Pick<HomeAssistant, "states" | "entities" | "devices">;

const same = (a?: string | null, b?: string) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();

export function deviceMatches(device: { manufacturer?: string | null; model?: string | null; model_id?: string | null }, m: DeviceMatch) {
  return (Object.keys(m) as (keyof DeviceMatch)[]).every((k) => same(device[k], m[k]));
}

export function entityMatches(id: string, state: HassEntity | undefined, m: EntityMatch) {
  if (!id.startsWith(m.domain + ".") || !id.endsWith(m.suffix)) return false;
  return m.max === undefined || Number(state?.attributes.max) === m.max;
}

const words = (s: string) => s.toLowerCase().replace(/[_\s]+/g, " ").trim();

/**
 * Second chance for an entity of a known device whose id doesn't end in the suffix: a duplicate
 * Home Assistant numbered ("…_target_distance_2"), or an id someone renamed while the entity's
 * name still ends in the suffix's words ("Office Target distance").
 */
export function entityMatchesLoosely(id: string, state: HassEntity | undefined, m: EntityMatch, name?: string | null) {
  if (!id.startsWith(m.domain + ".")) return false;
  if (m.max !== undefined && Number(state?.attributes.max) !== m.max) return false;
  if (id.replace(/_\d+$/, "").endsWith(m.suffix)) return true;
  const want = words(m.suffix);
  const label = words(String(name ?? state?.attributes.friendly_name ?? ""));
  return !!label && (label === want || label.endsWith(" " + want));
}

/** Pick each role's entity from a device's entities; undefined if a required role is missing. */
function resolve(profile: Profile, ids: string[], states: Hass["states"], prefix?: string, names?: Hass["entities"]) {
  const out: Partial<Record<Role, string>> = {};
  const taken = new Set<string>();
  for (const [role, m] of Object.entries(profile.entities) as [Role, EntityMatch][]) {
    const hits = ids.filter((id) => entityMatches(id, states[id], m));
    // Prefer `<domain>.<prefix><suffix>` when grouping by prefix (den vs den_2).
    out[role] = (prefix && hits.find((id) => id === `${m.domain}.${prefix}${m.suffix}`)) || hits[0];
    if (out[role]) taken.add(out[role]!);
  }
  // Within one device, renamed or numbered entities still belong to it.
  if (names) {
    for (const [role, m] of Object.entries(profile.entities) as [Role, EntityMatch][]) {
      if (out[role]) continue;
      const hit = ids.find((id) => !taken.has(id) && entityMatchesLoosely(id, states[id], m, names[id]?.name));
      if (hit) {
        out[role] = hit;
        taken.add(hit);
      }
    }
  }
  const required = MODES[profile.mode]?.required ?? [];
  return required.every((r) => out[r]) ? out : undefined;
}

/**
 * Find supported sensors.
 * 1. Devices whose registry manufacturer/model/model_id match a profile.
 * 2. Otherwise, devices (or entity-id prefixes, without a registry) whose entities match a
 *    profile's required roles, including the range entity's `max`.
 */
export function discover(hass: Hass, allProfiles: Profile[], { loose = true }: { loose?: boolean } = {}): Sensor[] {
  // Only profiles whose mode this version can draw; never crash on one that isn't.
  const profiles = allProfiles.filter((p) => !!MODES[p.mode]);
  const { states } = hass;
  const entities = hass.entities ?? {};
  const devices = hass.devices ?? {};

  const byDevice = new Map<string, string[]>();
  for (const e of Object.values(entities)) {
    if (!e.device_id) continue;
    const list = byDevice.get(e.device_id) ?? [];
    list.push(e.entity_id);
    byDevice.set(e.device_id, list);
  }
  // Only entities that currently have a state are usable.
  for (const [id, list] of byDevice) byDevice.set(id, list.filter((e) => states[e]));

  const found: Sensor[] = [];
  const claimed = new Set<string>();
  const deviceName = (id: string) => devices[id]?.name_by_user || devices[id]?.name || "";

  // 1. By device model.
  for (const [devId, dev] of Object.entries(devices)) {
    const profile = profiles.find((p) => p.match.devices.some((m) => deviceMatches(dev, m)));
    if (!profile) continue;
    const roles = resolve(profile, byDevice.get(devId) ?? [], states, undefined, loose ? entities : undefined);
    if (!roles) continue;
    found.push({ key: devId, name: deviceName(devId) || profile.name, profile, entities: roles, matchedBy: "model" });
    claimed.add(devId);
  }

  // 2. By entity pattern, for anything the registry didn't identify.
  for (const profile of profiles) {
    // Presence-only profiles require a verified device-model match.
    // A generic _presence suffix is not enough to identify a sensor model.
    if (!profile.entities.range) continue;
    const anchorRole = MODES[profile.mode]!.required[0];
    const anchor = profile.entities[anchorRole]!;
    const anchors = Object.keys(states)
      .filter((id) => entityMatches(id, states[id], anchor))
      .sort();
    const prefixes = anchors.map((id) => id.slice(anchor.domain.length + 1, -anchor.suffix.length));

    anchors.forEach((anchorId, i) => {
      const devId = entities[anchorId]?.device_id ?? null;
      if (devId && claimed.has(devId)) return;
      const prefix = prefixes[i];
      let ids: string[];
      if (devId) ids = byDevice.get(devId) ?? [];
      else {
        // Never claim entities belonging to a sensor with a longer prefix ("den" vs "den_2").
        const longer = prefixes.filter((p) => p !== prefix && p.startsWith(prefix + "_"));
        ids = Object.keys(states).filter((id) => {
          const obj = id.split(".")[1] ?? "";
          return obj.startsWith(prefix + "_") && !longer.some((p) => obj.startsWith(p + "_"));
        });
      }
      const roles = resolve(profile, ids, states, devId ? undefined : prefix, devId && loose ? entities : undefined);
      if (!roles) return;
      const key = devId ?? prefix;
      if (found.some((s) => s.key === key)) return;
      const friendly = String(states[anchorId].attributes.friendly_name ?? "").replace(/\s*Detection range$/i, "");
      found.push({
        key,
        name: (devId && deviceName(devId)) || friendly || prefix,
        profile,
        entities: roles,
        matchedBy: "entities",
      });
      if (devId) claimed.add(devId);
    });
  }

  return found.sort((a, b) => a.name.localeCompare(b.name) || a.key.localeCompare(b.key));
}

/** A device that looks like a supported sensor but that Blip couldn't use. */
export interface Unsupported {
  key: string;
  name: string;
  profile: Profile;
  /** Integration domain from the device's identifiers, e.g. "zha", "matter", "mqtt". */
  integration?: string;
}

/**
 * Devices that look like a sensor Blip knows (the profile's model, or its model name such as
 * "FP300" in the device's model or name) but weren't found, usually because they're on ZHA,
 * Matter or a hub rather than Zigbee2MQTT. Used to say why Blip found nothing.
 */
export function findUnsupported(hass: Pick<HomeAssistant, "devices">, allProfiles: Profile[], found: Sensor[]): Unsupported[] {
  const devices = hass.devices ?? {};
  const seen = new Set(found.map((s) => s.key));
  const out: Unsupported[] = [];
  for (const [id, dev] of Object.entries(devices)) {
    if (seen.has(id)) continue;
    const profile = allProfiles.find((p) => {
      if (p.match.devices.some((m) => deviceMatches(dev, m))) return true;
      const tokens = p.name.split(/\s+/).filter((w) => /\d/.test(w));
      const text = [dev.model, dev.model_id, dev.name, dev.name_by_user].filter(Boolean).join(" ");
      return tokens.some((tk) => new RegExp(`(^|[^a-z0-9])${tk}([^a-z0-9]|$)`, "i").test(text));
    });
    if (!profile) continue;
    out.push({ key: id, name: dev.name_by_user || dev.name || profile.name, profile, integration: dev.identifiers?.[0]?.[0] });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
