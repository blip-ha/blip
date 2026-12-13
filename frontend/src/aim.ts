import { EN, FEET, type T, type Units } from "./i18n";
import type { BandSpec } from "./profile";

export type LostReason = "out" | "off" | "quiet";

export interface AimInput {
  band: BandSpec;
  lostMs: number; // silence longer than this while aiming = "lost you"
  aimOn: boolean;
  aimStart: number; // ms epoch when the aim test started
  now: number;
  presence: boolean;
  enabled: boolean[];
  distance?: { meters: number; seenAt: number }; // latest target_distance reading
}

export interface AimView {
  live: boolean; // a fresh distance arrived since the test started
  active?: number; // band index you're in
  lost?: LostReason;
  waitedS: number;
}

export function aimView({ band, lostMs, aimOn, aimStart, now, presence, enabled, distance }: AimInput): AimView {
  const waitedS = Math.max(0, Math.round((now - aimStart) / 1000));
  const live = aimOn && !!distance && distance.seenAt >= aimStart;
  if (!live) return { live: false, waitedS };
  const m = distance!.meters;
  const active = m > 0 ? Math.min(band.count - 1, Math.floor(m / band.size_m)) : undefined;
  // The sensor never says "you left": infer it from presence dropping, standing in an
  // off band, or silence.
  const lost: LostReason | undefined = !presence
    ? "out"
    : active !== undefined && !enabled[active]
      ? "off"
      : now - distance!.seenAt > lostMs
        ? "quiet"
        : undefined;
  return { live, active, lost, waitedS };
}

export interface PillInput {
  band: BandSpec;
  editing: boolean;
  draftOn: number;
  pending: boolean;
  aimOn: boolean;
  known: boolean;
  onCount: number;
  /** Reach of the farthest band that's on, in meters. */
  maxM: number;
  view: AimView;
  t?: T;
  units?: Units;
}

export function pillText({ band, editing, draftOn, pending, aimOn, known, onCount, maxM, view, t = EN, units = FEET }: PillInput): string {
  if (editing) return t("pillEditing", { on: draftOn, count: band.count });
  if (pending) return t("pillPending");
  if (!aimOn) return known ? t("pillBands", { on: onCount, count: band.count, max: units.fmt(maxM), unit: units.unit }) : t("pillReading");
  if (!view.live) return t("pillWaiting");
  if (view.lost === "out") return t("pillOut");
  if (view.lost === "off") return t("pillOff", { n: view.active! + 1 });
  if (view.lost === "quiet") return t("pillQuiet");
  if (view.active === undefined) return t("pillNoOne");
  const a = view.active;
  return t("pillBand", { n: a + 1, from: units.fmt(a * band.size_m), to: units.fmt((a + 1) * band.size_m), unit: units.unit });
}
