// Setup warnings: sensor settings that keep Blip from working well, and signs the sensor was reset.
// Plain functions so they're easy to test; the panel owns storage and rendering.
import type { HassEntity } from "./hass";
import type { EntityMatch, Profile, Role } from "./profile";
export type { SetupCheck } from "./profile";

export interface SetupNotice {
  role: Role;
  level: "warn" | "hint";
  message: string;
}

const UNKNOWN = new Set(["", "unknown", "unavailable"]);

/** The profile's setup checks that fail right now. A check whose entity Blip can't see stays quiet. */
export function setupNotices(
  profile: Profile,
  entities: Partial<Record<Role, string>>,
  states: Record<string, HassEntity>,
): SetupNotice[] {
  const out: SetupNotice[] = [];
  for (const c of profile.setup ?? []) {
    if (!c || !Array.isArray(c.ok) || typeof c.message !== "string") continue;
    const id = entities[c.role];
    const raw = id ? states[id]?.state : undefined;
    if (raw === undefined || UNKNOWN.has(raw.trim().toLowerCase())) continue;
    const ok = c.ok.some((v) => String(v).toLowerCase() === raw.trim().toLowerCase());
    if (!ok) out.push({ role: c.role, level: c.level === "hint" ? "hint" : "warn", message: c.message });
  }
  // Warnings before hints.
  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === "warn" ? -1 : 1));
}

/** "_target_distance" -> "Target distance": the name Home Assistant shows for the entity. */
export function entityLabel(m: EntityMatch): string {
  const words = m.suffix.replace(/^_/, "").replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Aim-test entities the profile defines but Blip couldn't find on this sensor. */
export function missingAimEntities(profile: Profile, entities: Partial<Record<Role, string>>): string[] {
  return (["track", "distance"] as const)
    .filter((r) => profile.entities[r] && !entities[r])
    .map((r) => entityLabel(profile.entities[r]!));
}

/**
 * A sensor reset puts every band back on. Warn only when the bands Blip last saw confirmed were
 * different (saving all bands on loses nothing on a reset) and no save is waiting to land.
 */
export function bandsLookReset(saved: number | null, current: number | undefined, full: number, pending: boolean): boolean {
  if (pending || saved === null || current === undefined) return false;
  return saved !== full && current === full;
}

/**
 * Zigbee2MQTT's power outage count runs "since last pairing": if it goes down, the sensor was
 * paired again, which usually means it was reset. Returns the count to remember and whether it dropped.
 */
export function outageCheck(previous: number | null, raw: string | undefined): { store: number | null; dropped: boolean } {
  const n = raw === undefined || UNKNOWN.has(raw.trim().toLowerCase()) ? NaN : Number(raw);
  if (!Number.isFinite(n)) return { store: previous, dropped: false };
  return { store: n, dropped: previous !== null && n < previous };
}
