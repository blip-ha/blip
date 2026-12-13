import { LitElement, html, nothing, type PropertyValues } from "lit";
import { decodeMask, encodeMask, renderFan } from "./fan";
import { EN, FEET, hasKey, pickLang, translator, unitsFor, type T, type Units } from "./i18n";
import { mark, wordmark } from "./brand";
import { discover, findUnsupported, type Sensor } from "./discovery";
import { DEFAULT_LOST_S, DEFAULT_REARM_MIN, PROFILES } from "./profile";
import { aimView, pillText } from "./aim";
import type { HomeAssistant } from "./hass";
import { styles } from "./styles";
import { parseConfiguredRegions, type RegionDefinition } from "./regions";
import { renderRegionGrid } from "./regions-view";
import { updateRegionOccupancy, type RegionOccupancy } from "./region-occupancy";
import { bandsLookReset, entityLabel, missingAimEntities, outageCheck, setupNotices } from "./setup-checks";

declare const __BLIP_VERSION__: string;

const SENSOR_KEY = "blip.sensor";
/** Per sensor: the band mask the sensor last confirmed after a Save in Blip. */
const SAVED_KEY = (key: string) => `blip.saved_bands.${key}`;
/** Per sensor: the last power outage count Blip saw, and a flag once it dropped. */
const OUTAGES_KEY = (key: string) => `blip.outages.${key}`;
const RESET_KEY = (key: string) => `blip.reset_seen.${key}`;
/** Show "Send again" after this long without a reading. */
const SEND_AGAIN_S = 30;
/** While waiting, re-send Track when the sensor shows it's awake, at most this often. */
const WAKE_RESEND_MS = 15 * 1000;
const INTEGRATIONS = { zigbee2mqtt: "Zigbee2MQTT", zha: "ZHA", matter: "Matter" } as const;
/** Integration domains from a device's identifiers, as people know them. */
const DOMAIN_NAMES: Record<string, string> = {
  zha: "ZHA",
  matter: "Matter",
  homekit_controller: "HomeKit",
  deconz: "deCONZ",
  mqtt: "Zigbee2MQTT",
};
const ISSUES = "https://github.com/blip-ha/blip/issues/new";

/**
 * "Report a problem": opens the bug report form pre-filled with versions and the sensor's model.
 * Deliberately no device names, entity ids or Home Assistant addresses.
 */
export function reportUrl(blipVersion: string, haVersion: string | undefined, sensor?: Sensor, model?: string | null): string {
  const q = new URLSearchParams({ template: "bug_report.yml", blip: `v${blipVersion}` });
  if (haVersion) q.set("ha", haVersion);
  if (sensor) {
    const name = sensor.profile.name;
    const what = model && !name.toLowerCase().includes(model.toLowerCase()) ? `${name} (${model})` : name;
    q.set("sensor", `${what} via ${INTEGRATIONS[sensor.profile.integration]}`);
  }
  return `${ISSUES}?${q}`;
}
const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* storage unavailable */
    }
  },
  remove: (k: string) => {
    try {
      localStorage.removeItem(k);
    } catch {
      /* storage unavailable */
    }
  },
  num: (k: string): number | null => {
    const v = store.get(k);
    const n = v === null ? NaN : Number(v);
    return Number.isFinite(n) ? n : null;
  },
};

/** Blip's sidebar panel. Home Assistant sets `hass` and `narrow`. */
export class BlipPanel extends LitElement {
  static properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    selected: { state: true },
    aimOn: { state: true },
    regionTestOn: { state: true },
    draft: { state: true },
    sel: { state: true },
    pendingMask: { state: true },
    saveError: { state: true },
    aimStart: { state: true },
    now: { state: true },
  };

  static styles = styles;

  declare hass?: HomeAssistant;
  declare narrow: boolean;
  declare private selected: string;
  declare private aimOn: boolean;
  declare private regionTestOn: boolean;
  declare private draft: boolean[] | null; // edit mode when set
  declare private sel: number; // band selected in edit mode
  declare private pendingMask: number | null; // saved, waiting for the sensor to confirm
  declare private saveError: string;
  declare private aimStart: number;
  declare private now: number;

  private sensors: Sensor[] = [];
  private fp1Regions = new Map<string, RegionDefinition[]>();
  private fp1Occupancy = new Map<string, RegionOccupancy>();
  private sensorsKey = ""; // what the list was built from
  private registries?: [unknown, unknown];
  private rearm?: number;
  private clock?: number;
  private t: T = EN;
  private units: Units = FEET;
  private langKey = "";
  /**
   * When each of the sensor's entities last changed, by this device's clock. Home Assistant's own
   * timestamps come from its clock, which can be seconds off from the phone, tablet or computer
   * showing Blip; comparing the two kept Blip waiting or saying "lost you". 0 = not seen change yet.
   */
  private arrivals = new Map<string, { stamp: string; at: number }>();
  private lastWake = 0; // newest sensor update seen while waiting for a distance
  private lastPress = 0; // when Blip last pressed Track

  constructor() {
    super();
    this.narrow = false;
    this.selected = "";
    this.aimOn = false;
    this.regionTestOn = false;
    this.draft = null;
    this.sel = 0;
    this.pendingMask = null;
    this.saveError = "";
    this.aimStart = 0;
    this.now = Date.now();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.stopAim();
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("hass") && this.hass) {
      this.refreshLocale();
      this.refreshSensors();
      this.refreshFp1Regions();
      this.refreshFp1Occupancy();
      this.checkSaveConfirmed();
      this.checkOutages();
      this.trackArrivals();
      this.checkWake();
    } else if ((changed as Map<PropertyKey, unknown>).has("now") && this.hass) this.checkWake();
  }

  /**
   * A saved band edit waits in Zigbee2MQTT until the sensor wakes. Once the sensor reports the
   * new mask, the save is confirmed. Writing the mask can end the sensor's distance tracking, so
   * if the aim test is on, press Track again and restart the 10-minute re-arm from now.
   */
  private checkSaveConfirmed() {
    if (this.pendingMask === null) return;
    const s = this.current();
    const raw = s?.entities.range ? this.hass!.states[s.entities.range]?.state : undefined;
    if (raw === undefined || raw === "" || Number(raw) !== this.pendingMask) return;
    store.set(SAVED_KEY(s!.key), String(this.pendingMask));
    this.pendingMask = null;
    if (this.aimOn) this.rearmTrack();
  }

  /** Home Assistant's language and unit system decide the panel's text and distance units. */
  private refreshLocale() {
    const lang = pickLang(this.hass!.locale?.language ?? this.hass!.language);
    if (lang !== this.langKey) {
      this.langKey = lang;
      this.t = translator(lang);
    }
    this.units = unitsFor(this.hass!.config?.unit_system?.length);
  }

  /** Remember the sensor's power outage count; flag a reset if it goes down (it counts since pairing). */
  private checkOutages() {
    const s = this.current();
    const id = s?.entities.outages;
    if (!s || !id) return;
    const { store: next, dropped } = outageCheck(store.num(OUTAGES_KEY(s.key)), this.hass!.states[id]?.state);
    if (next !== null) store.set(OUTAGES_KEY(s.key), String(next));
    if (dropped) store.set(RESET_KEY(s.key), "1");
  }

  /**
   * A sleepy sensor can miss a Track press sent while it was asleep. While the aim test waits for
   * a distance, any new update from the sensor (presence, PIR, battery, ...) means it's awake
   * right now, so press Track again instead of waiting for the next re-arm.
   */
  private checkWake() {
    const s = this.current();
    if (!this.aimOn || !s?.entities.track) return;
    if (s.entities.distance && this.arrivedAt(s.entities.distance) >= this.aimStart) return; // already live
    let newest = 0;
    for (const [role, id] of Object.entries(s.entities)) {
      if (role === "track" || !id) continue;
      newest = Math.max(newest, this.arrivedAt(id));
    }
    if (newest <= Math.max(this.aimStart, this.lastWake)) return;
    // Too soon after the last press: keep the update unhandled; the clock re-checks it.
    if (Date.now() - this.lastPress < WAKE_RESEND_MS) return;
    this.lastWake = newest;
    this.pressTrack();
  }

  /** Note when each of the current sensor's entities changes, by this device's clock. */
  private trackArrivals() {
    const s = this.current();
    if (!s) return;
    for (const id of Object.values(s.entities)) {
      const e = id ? this.hass!.states[id] : undefined;
      if (!id || !e) continue;
      const prev = this.arrivals.get(id);
      if (!prev) this.arrivals.set(id, { stamp: e.last_updated, at: 0 });
      else if (prev.stamp !== e.last_updated) this.arrivals.set(id, { stamp: e.last_updated, at: Date.now() });
    }
  }

  private arrivedAt(id: string) {
    return this.arrivals.get(id)?.at ?? 0;
  }

  /** Re-discover only when the registries or the set of entities change, not on every state update. */
  private refreshSensors() {
    const hass = this.hass!;
    const key = Object.keys(hass.states).length + "";
    if (this.registries?.[0] === hass.entities && this.registries?.[1] === hass.devices && key === this.sensorsKey) return;
    this.registries = [hass.entities, hass.devices];
    this.sensorsKey = key;
    this.sensors = discover(hass, PROFILES);
    if (!this.sensors.some((s) => s.key === this.selected)) {
      const saved = store.get(SENSOR_KEY);
      this.selected = this.sensors.find((s) => s.key === saved)?.key ?? this.sensors[0]?.key ?? "";
    }
  }

  /** Read each Regions sensor's configured regions; keep the last reading if the entity goes missing. */
  private refreshFp1Regions() {
    for (const sensor of this.sensors) {
      const spec = sensor.profile.regions;
      const id = sensor.entities.configured_regions;
      if (sensor.profile.mode !== "regions" || !spec || !id) continue;
      const raw = this.hass!.states[id]?.state;
      if (raw !== undefined) this.fp1Regions.set(sensor.key, parseConfiguredRegions(raw, spec));
    }
  }

  /** Track live region events independently for every FP1 sensor. */
  private refreshFp1Occupancy() {
    if (!this.hass) return;

    for (const sensor of this.sensors) {
      if (sensor.profile.mode !== "regions" || !sensor.profile.regions) continue;

      const presenceId = sensor.entities.presence;
      const presenceState = presenceId
        ? this.hass.states[presenceId]?.state
        : undefined;

      const entityId = sensor.entities.action;
      const event = entityId ? this.hass.states[entityId] : undefined;

      if (presenceState !== "on" && presenceState !== "off") {
        this.fp1Occupancy.delete(sensor.key);
        continue;
      }

      if (!event) {
        this.fp1Occupancy.delete(sensor.key);
        continue;
      }

      const previous = this.fp1Occupancy.get(sensor.key);
      const next = updateRegionOccupancy(
        previous,
        event,
        sensor.profile.regions.max_regions
      );

      this.fp1Occupancy.set(sensor.key, next);
    }
  }

  private toggleRegionTest() {
    const sensor = this.current();
    if (!sensor || sensor.profile.mode !== "regions") return;

    this.regionTestOn = !this.regionTestOn;

    if (this.regionTestOn) {
      const eventId = sensor.entities.action;
      const event = eventId ? this.hass?.states[eventId] : undefined;

      this.fp1Occupancy.set(sensor.key, {
        lastEvent: event?.state ?? "",
        occupied: new Set<number>(),
      });
    }
  }

  private current() {
    return this.sensors.find((x) => x.key === this.selected);
  }

  private call(domain: string, service: string, data: Record<string, unknown>) {
    return this.hass!.callService(domain, service, data);
  }

  /** Ask the sensor to stream distance. It queues in Zigbee2MQTT until the sensor next wakes. */
  private pressTrack() {
    const s = this.current();
    if (!this.hass || !s?.entities.track) return;
    this.lastPress = Date.now();
    this.call("button", "press", { entity_id: s.entities.track }).catch(() => {
      /* shown as "waiting"; the next re-arm retries */
    });
  }

  /** Press Track now and restart the re-arm interval from this moment. */
  private rearmTrack() {
    window.clearInterval(this.rearm);
    this.pressTrack();
    const min = this.current()?.profile.behavior.track_rearm_min ?? DEFAULT_REARM_MIN;
    this.rearm = window.setInterval(() => this.pressTrack(), min * 60 * 1000);
  }

  private startAim() {
    this.aimOn = true;
    this.aimStart = Date.now();
    this.now = this.aimStart;
    this.lastWake = 0;
    this.rearmTrack();
    this.clock = window.setInterval(() => (this.now = Date.now()), 250);
  }

  private stopAim() {
    this.aimOn = false;
    window.clearInterval(this.rearm);
    window.clearInterval(this.clock);
  }

  private toggleAim() {
    this.aimOn ? this.stopAim() : this.startAim();
  }

  private startEdit(current: boolean[]) {
    this.draft = [...current];
    this.sel = 0;
    this.saveError = "";
  }

  private cancelEdit() {
    this.draft = null;
    this.saveError = "";
  }

  /** Cancel button: leave edit mode and, if the aim test is on, re-send Track. */
  private onCancel() {
    this.cancelEdit();
    if (this.aimOn) this.pressTrack();
  }

  private toggleBand(i: number) {
    if (!this.draft) return;
    const next = [...this.draft];
    next[i] = !next[i];
    this.draft = next;
  }

  private async saveBands() {
    const s = this.current();
    if (!this.hass || !s || !this.draft) return;
    if (!this.draft.some(Boolean)) {
      this.saveError = this.t("oneBand");
      return;
    }
    const mask = encodeMask(this.draft);
    try {
      await this.call("number", "set_value", { entity_id: s.entities.range, value: mask });
      this.pendingMask = mask;
      this.draft = null;
      this.saveError = "";
    } catch {
      this.saveError = this.t("saveFailed");
    }
  }

  /** "Send again" while waiting: press Track now and restart the re-arm from here. */
  private sendAgain() {
    this.rearmTrack();
  }

  /** Hide the reset warning: forget the saved bands and the outage flag for this sensor. */
  private dismissReset() {
    const s = this.current();
    if (!s) return;
    store.remove(SAVED_KEY(s.key));
    store.remove(RESET_KEY(s.key));
    this.requestUpdate();
  }

  private pick(e: Event) {
    this.stopAim();
    this.regionTestOn = false;
    this.cancelEdit();
    this.pendingMask = null;
    this.selected = (e.target as HTMLSelectElement).value;
    store.set(SENSOR_KEY, this.selected);
  }

  private toggleMenu() {
    // Same event HA's own menu button fires: opens the sidebar on phones.
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
  }

  // ---------- views ----------

  private renderHeader() {
    return html`<header>
      ${this.narrow
        ? html`<button class="menu" aria-label=${this.t("openSidebar")} @click=${this.toggleMenu}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z" fill="currentColor" /></svg>
          </button>`
        : nothing}
      <h1 class="title">${wordmark()}</h1>
    </header>`;
  }

  /** Why Blip found nothing: sensors it recognizes but can't use, and where they're connected. */
  private renderUnsupported() {
    const list = findUnsupported(this.hass!, PROFILES, this.sensors);
    if (!list.length) return nothing;
    return html`<ul class="unsupported">
      ${list.map((u) => {
        const via = u.integration ? DOMAIN_NAMES[u.integration] ?? u.integration : undefined;
        const text =
          via && u.integration !== "mqtt"
            ? this.t("foundOn", { name: u.name, model: u.profile.name, integration: via })
            : this.t("foundNoEntities", { name: u.name, model: u.profile.name });
        return html`<li>${text}</li>`;
      })}
    </ul>`;
  }

  private renderFooter() {
    const s = this.current();
    const model = s ? this.hass?.devices?.[s.key]?.model : undefined;
    return html`<div class="footmark">${mark(44, "blip")}</div>
      <p class="ver">v${__BLIP_VERSION__}</p>
      <p class="report"><a href=${reportUrl(__BLIP_VERSION__, this.hass?.config?.version, s, model)} target="_blank" rel="noopener noreferrer">${this.t("reportProblem")}</a></p>`;
  }

  render() {
    if (!this.hass)
      return html`<main>${this.renderHeader()}<div class="card"><p class="muted">${this.t("connecting")}</p></div></main>`;
    const s = this.current();
    if (!s)
      return html`<main>
        ${this.renderHeader()}
        <div class="card">
          <h2>${this.t("noSensor")}</h2>
          ${this.renderUnsupported()}
          <p class="muted">${this.t("worksWith")}</p>
          <ul class="supported">
            ${PROFILES.map((p) => html`<li>${p.name} <span class="muted">(${INTEGRATIONS[p.integration]})</span></li>`)}
          </ul>
        </div>
        ${this.renderFooter()}
      </main>`;
    if (s.profile.mode === "regions") return this.renderRegions(s);
    return this.renderSensor(s);
  }

  private renderRegions(s: Sensor) {
    const spec = s.profile.regions!;
    const state = s.entities.presence ? this.hass!.states[s.entities.presence]?.state : undefined;
    const presence = state === "on";
    const offline = state !== "on" && state !== "off";
    const occupied = offline ? new Set<number>() : (this.fp1Occupancy.get(s.key)?.occupied ?? new Set<number>());

    return html`<main>
      ${this.renderHeader()}
      <label class="sensor">
        <span class="sensor-label">${this.t("sensor")}</span>
        ${this.sensors.length > 1
          ? html`<span class="select-wrap">
              <select class="picker" .value=${s.key} @change=${this.pick}>
                ${this.sensors.map((x) => html`<option value=${x.key} ?selected=${x.key === s.key}>${x.name}</option>`)}
              </select>
              <svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </span>`
          : html`<span class="picker single">${s.name}</span>`}
      </label>
      <section class="card">
        <p class="muted">${s.profile.name} · Regions</p>
      </section>
      <section class="card aim">
        <div class="aim-row">
          <div>
            <h2>${this.t("aimTest")}</h2>
            <p class="muted">${this.t("aimRegions")}</p>
          </div>
          <button
            class="switch ${this.regionTestOn ? "on" : ""}"
            role="switch"
            aria-checked=${this.regionTestOn ? "true" : "false"}
            aria-label=${this.t("aimTest")}
            ?disabled=${offline}
            @click=${this.toggleRegionTest}
          ><i></i></button>
        </div>
        ${s.profile.entities.action && !s.entities.action ? html`<p class="muted aim-note">${this.t("noEvents")}</p>` : nothing}
        ${this.regionTestOn
          ? html`<div class="aim-state live">
              <strong>${this.t("coverageActive")}</strong>
              <span>${this.t("activeRegions", { list: [...occupied].sort((a, b) => a - b).join(", ") || this.t("none") })}</span>
            </div>`
          : nothing}
      </section>
      <section class="card">
        <h2>${this.t("detectionGrid")}</h2>
        <p class="muted">${this.t("sensorPosition")}</p>
        ${renderRegionGrid({ spec, regions: this.fp1Regions.get(s.key) ?? [], occupied, live: this.regionTestOn, t: this.t })}
        <p class="muted">${this.t("gridInfo", { cols: spec.columns, rows: spec.rows, max: spec.max_regions })}</p>
        <p class="muted">${this.t("gridLit")}</p>
      </section>
      <section class="card status ${offline ? "" : presence ? "present" : ""}">
        <div class="icon" aria-hidden="true">${presence ? "●" : "○"}</div>
        <div>
          <h2>${offline ? this.t("offline") : presence ? this.t("presenceDetected") : this.t("noPresence")}</h2>
          <p class="muted">${this.t("mmwave", { state: offline ? this.t("unavailable") : presence ? this.t("on") : this.t("off") })}</p>
        </div>
      </section>
      ${this.renderFooter()}
    </main>`;
  }

  private renderSensor(s: Sensor) {
    const { profile } = s;
    const band = profile.band!;
    const e = s.entities;
    const st = (id?: string) => (id ? this.hass!.states[id] : undefined);
    const maskState = st(e.range)?.state;
    const mask = Number(maskState);
    const known = maskState !== undefined && maskState !== "" && !Number.isNaN(mask);
    const enabled = known ? decodeMask(mask, band.count) : Array<boolean>(band.count).fill(true);
    const editing = this.draft !== null;
    const shown = editing ? this.draft! : this.pendingMask !== null ? decodeMask(this.pendingMask, band.count) : enabled;
    const draftOn = editing ? this.draft!.filter(Boolean).length : 0;
    const changed = editing && encodeMask(this.draft!) !== encodeMask(enabled);
    const onCount = enabled.filter(Boolean).length;
    const presence = st(e.presence)?.state === "on";
    const pir = st(e.pir)?.state === "on";
    const battery = st(e.battery)?.state;
    const offline = st(e.presence)?.state === "unavailable";
    const maxM = (enabled.lastIndexOf(true) + 1) * band.size_m;
    const t = this.t;
    const u = this.units;
    const notices = setupNotices(profile, e, this.hass!.states).map((n) => {
      const key = `setup.${profile.id}.${n.role}`;
      return hasKey(key) ? { ...n, message: t(key) } : n;
    });
    const full = encodeMask(Array<boolean>(band.count).fill(true));
    const savedMask = store.num(SAVED_KEY(s.key));
    const bandsReset = bandsLookReset(savedMask, known ? mask : undefined, full, this.pendingMask !== null);
    const outagesReset = store.get(RESET_KEY(s.key)) === "1";
    const missing = missingAimEntities(profile, e);
    const distLabel = profile.entities.distance ? entityLabel(profile.entities.distance) : "distance";

    const dist = st(e.distance);
    const meters = Number(dist?.state);
    const view = aimView({
      band,
      lostMs: (profile.behavior.lost_after_s ?? DEFAULT_LOST_S) * 1000,
      aimOn: this.aimOn,
      aimStart: this.aimStart,
      now: this.now,
      presence,
      enabled,
      distance: dist && !Number.isNaN(meters) ? { meters, seenAt: this.arrivedAt(e.distance!) } : undefined,
    });
    const { live, active, lost, waitedS } = view;
    const pill = pillText({
      band,
      editing,
      draftOn,
      pending: this.pendingMask !== null,
      aimOn: this.aimOn,
      known,
      onCount,
      maxM,
      t,
      units: u,
      view,
    });

    return html`<main>
      ${this.renderHeader()}

      <label class="sensor">
        <span class="sensor-label">${this.t("sensor")}</span>
        ${this.sensors.length > 1
          ? html`<span class="select-wrap">
              <select class="picker" .value=${s.key} @change=${this.pick}>
                ${this.sensors.map((x) => html`<option value=${x.key} ?selected=${x.key === s.key}>${x.name}</option>`)}
              </select>
              <svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </span>`
          : html`<span class="picker single">${s.name}</span>`}
      </label>

      <section class="card status ${offline ? "" : presence ? "present" : ""}">
        <div class="icon" aria-hidden="true">${presence ? "●" : "○"}</div>
        <div>
          <h2>${offline ? t("offline") : presence ? t("someoneHere") : t("noOne")}</h2>
          <p class="muted">${t("mmwavePir", { mm: presence ? t("on") : t("off"), pir: pir ? t("on") : t("off") })}</p>
          ${battery !== undefined ? html`<p class="muted batt">${t("battery", { pct: battery })}</p>` : nothing}
        </div>
      </section>

      ${bandsReset || outagesReset
        ? html`<section class="card notice warn reset" role="alert">
            <h2>${t("looksReset")}</h2>
            ${bandsReset
              ? html`<p>${t("resetBands", { count: band.count, saved: decodeMask(savedMask!, band.count).filter(Boolean).length })}</p>`
              : nothing}
            ${outagesReset ? html`<p>${t("resetOutages")}</p>` : nothing}
            <button class="ghost dismiss" @click=${this.dismissReset}>${t("dismiss")}</button>
          </section>`
        : nothing}

      ${notices.length
        ? html`<section class="card notice setup">
            <h2>${t("sensorSetup")}</h2>
            ${notices.map((n) => html`<p class="${n.level}"><strong>${n.level === "warn" ? t("needsChange") : t("tip")}</strong> ${n.message}</p>`)}
          </section>`
        : nothing}

      <section class="card aim">
        <div class="aim-row">
          <div>
            <h2>${this.t("aimTest")}</h2>
            <p class="muted">${t("aimBands")}</p>
          </div>
          <button
            class="switch ${this.aimOn ? "on" : ""}"
            role="switch"
            aria-checked=${this.aimOn ? "true" : "false"}
            aria-label=${this.t("aimTest")}
            ?disabled=${!e.track || !e.distance}
            @click=${this.toggleAim}
          ><i></i></button>
        </div>
        ${!e.track || !e.distance
          ? html`<p class="muted aim-note">${missing.length
              ? t(missing.length > 1 ? "missingMany" : "missingOne", { names: missing.join(` ${t("and")} `) })
              : t("noTracking")}</p>`
          : this.aimOn
            ? live
              ? html`<div class="aim-state live"><strong>${t("coverageActive")}</strong><span>${t("bandLights")}</span></div>`
              : html`<div class="aim-state wait">
                  ${profile.behavior.sleepy
                    ? html`<strong>${t("tapButton")}</strong><span>${t("tapHint", { s: waitedS })}</span>`
                    : html`<strong>${t("waiting")}</strong><span>${t("seconds", { s: waitedS })}</span>`}
                  ${waitedS >= SEND_AGAIN_S
                    ? html`<span class="still">${t("stillNothing", { entity: distLabel })}</span>
                        <button class="ghost send-again" @click=${this.sendAgain}>${t("sendAgain")}</button>`
                    : nothing}
                </div>`
            : nothing}
      </section>

      <div class="pill-row">
        <div class="pill ${lost ? "lost" : active !== undefined ? "hot" : ""}" role="status">${pill}</div>
        ${editing
          ? nothing
          : html`<button class="ghost editbtn" @click=${() => this.startEdit(this.pendingMask !== null ? decodeMask(this.pendingMask, band.count) : enabled)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="7" r="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="17" r="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>
              ${t("editBands")}
            </button>`}
      </div>
      ${this.pendingMask !== null && !editing
        ? html`<p class="muted pending">${t("savedPending")}</p>`
        : nothing}

      <div class="fan">${renderFan({ band, angleDeg: profile.field_of_view.angle_deg, enabled: shown, presence: false, active: editing ? undefined : active, lost: !editing && !!lost, editing, selected: this.sel, metric: u.metric, ariaLabel: t("fanAria", { count: band.count }) })}</div>

      <div class="legend">
        <span><i class="sw here"></i> ${t("legendHere")}</span><span><i class="sw lost"></i> ${t("legendLost")}</span>
        <span><i class="sw on"></i> ${t("legendOn")}</span>
        <span><i class="sw off"></i> ${t("legendOff")}</span>
      </div>
      <p class="note">${t("outline", { deg: profile.field_of_view.angle_deg })}</p>

      ${editing
        ? html`<section class="card edit">
            <h2>${t("editBands")}</h2>
            <p class="muted">${t("editHelp")}</p>
            <div class="chips">
              ${this.draft!.map(
                (on, i) => html`<button
                  class="chip ${on ? "on" : "off"} ${i === this.sel ? "sel" : ""}"
                  aria-pressed=${on ? "true" : "false"}
                  aria-label=${t("bandAria", { n: i + 1, from: u.fmt(i * band.size_m), to: u.fmt((i + 1) * band.size_m), unitLong: t(u.metric ? "meters" : "feet"), state: on ? t("on") : t("off") })}
                  @click=${() => {
                    this.sel = i;
                    this.toggleBand(i);
                  }}
                >
                  <strong>${i + 1}</strong>
                  <span>${u.fmt(i * band.size_m)}–${u.fmt((i + 1) * band.size_m)}</span>
                </button>`,
              )}
            </div>
            <p class="chip-unit">${t("distancesIn", { unitLong: t(u.metric ? "meters" : "feet") })}</p>
            <div class="edit-actions">
              <button class="ghost" @click=${() => (this.draft = Array<boolean>(band.count).fill(true))}>${t("allOn")}</button>
              <button class="ghost" @click=${this.onCancel}>${t("cancel")}</button>
              <button class="primary" ?disabled=${!changed} @click=${this.saveBands}>${t("save")}</button>
            </div>
            ${this.saveError ? html`<p class="err">${this.saveError}</p>` : nothing}
          </section>`
        : nothing}

      ${this.renderFooter()}
    </main>`;
  }
}

if (!customElements.get("blip-panel")) customElements.define("blip-panel", BlipPanel);

declare global {
  interface HTMLElementTagNameMap {
    "blip-panel": BlipPanel;
  }
}
