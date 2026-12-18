# Changelog

All notable changes to Blip. Versions follow the integration's `manifest.json`.

## Unreleased

### Docs
- **Install:** Blip is in the HACS default store, so the Marketplace and HACS steps no longer need the Custom repositories fallback.

## 0.6.1 (2026-12-14)

### Changed
- **Sensor names show the room:** a sensor named only "Presence" in the Pantry now reads "Pantry Presence", the way Home Assistant's dashboards show it since 2026.11. Names that already start with the room stay as they are. If two sensors would still look the same, each shows its Zigbee2MQTT name as a small gray second line. Thanks, jjeaton (#31).

## 0.6.0 (2026-12-13)

### Added
- **Setup checks (FP300):** a warning when radar is off (Presence detection options set to PIR only), since bands and the aim test need it, and a tip when Motion sensitivity is Low. Checks stay quiet when Home Assistant doesn't show the setting.
- **Reset warning (FP300):** Blip remembers the bands the sensor last confirmed after a Save. If they come back all on, or the power outage count starts over (it counts since pairing), Blip says the sensor looks reset. Saving all bands on never triggers it. Dismiss hides it.
- **Your language and units:** the panel follows Home Assistant's language (English, Dutch, German, French and Spanish; others show English) and its unit system (meters on metric, feet otherwise).
- **Why no sensor was found:** if Blip recognizes a sensor that's on ZHA, Matter or HomeKit, the empty page names it and says Blip needs Zigbee2MQTT; on Zigbee2MQTT it says the entities are missing.
- **FP1 events:** if the FP1's event entity is missing, the Aim test explains how to turn on Zigbee2MQTT's experimental event entities.
- **Diagnostics:** now include the Zigbee2MQTT version, the unit system and language, which integration each sensor uses, and sensors Blip recognizes but can't use.
- **Troubleshooting** section in the README, and a Zigbee2MQTT version field on the bug report form.
- **Send again:** after 30 seconds of waiting for a distance, a button re-sends the tracking request, with a hint to check Target distance on the device page.

### Changed
- **Aim test:** while waiting for a distance, Blip re-sends the tracking request as soon as the sensor shows it's awake (at most every 15 seconds), instead of waiting up to 10 minutes.
- **Renamed entities:** Blip still finds a sensor's entities after you rename their ids, or when Home Assistant numbers a duplicate (`…_2`), by looking within the sensor's device.
- **Clock differences:** readings are timed when they reach the phone, tablet or computer showing Blip, not by Home Assistant's clock, so a clock that's off no longer keeps Blip waiting or saying "lost you".
- **Missing aim-test entities:** the note names the entity Blip can't find (Target distance or Track target distance) and says to turn it on from the device page.
- **Profiles:** new optional roles `detection_mode`, `sensitivity` and `outages`, and a `setup` list of checks.

## 0.5.1 (2026-12-13)

Docs and listing housekeeping ahead of the HACS default store review; the Blip page itself is unchanged.

### Docs
- **README:** the Aqara FP1 and Regions mode are now in Supported sensors, What you can do and the aim test guide.
- **Install:** the Marketplace and HACS steps start with a search for Blip, with Custom repositories as the fallback.
- **Older Home Assistant:** a note that versions before 2026.3 show a generic icon on Blip's integration card. Blip still supports Home Assistant 2025.1 and newer.

### Changed
- **manifest.json:** `iot_class` is now `calculated`, since Blip never talks to a device itself.

## 0.5.0 (2026-12-12)

### Added
- **Aqara FP1 (Zigbee2MQTT) and Regions mode,** thanks to viko-repo: the FP1's 4 × 7 detection grid with its configured regions, and an Aim test that lights each region's cells as you walk through it. Works with more than one FP1. Diagnostics recognize the FP1 too.

## 0.4.2 (2026-11-22)

### Changed
- **Sidebar:** Blip's own mark (the b with a radar dot) replaces the generic radar icon, and the entry reads **blip**, like the logo. It follows your theme's colors like every other sidebar icon.

## 0.4.1 (2026-11-22)

Docs and project housekeeping; the Blip page itself is unchanged.

### Docs
- New developer guide, [docs/development.md](docs/development.md): code map, commands, testing on your own Home Assistant, adding a mode, how changes land, and releasing.
- A **Help wanted** button near the top of the README with a one-line list of the sensors and integration work waiting for someone, generated from the catalog. The full table (what it takes, live status, sign-up) is in SENSORS.md.
- README links work inside HACS and the Home Assistant Marketplace.
- One-tap sign-up: every help-wanted sensor and piece of integration work (ZHA, Thread/Matter) in SENSORS.md has **🙋 I'll build this**, which opens the claim form already filled in, and a live **Status** badge: 🟢 open, or who's building it. The Claim status workflow keeps the badges current from open claim issues.

### Security
- Dependabot checks npm packages and GitHub Actions weekly, one grouped pull request per ecosystem.
- The HACS and hassfest validation actions are pinned to exact commits.

## 0.4.0 (2026-11-22)

### Added
- **Report a problem** link at the bottom of the Blip page: opens a bug report pre-filled with your Blip version, Home Assistant version and sensor model (no names or addresses).
- **Download diagnostics** on Blip's integration page: versions, your sensors' models and integrations, and the state of the entities Blip uses, with names, areas and URLs left out.

### For contributors
- **Profile checker:** `npm run profile:check` shows whether a sensor profile finds your sensor, from a Template export of your Home Assistant (no token) or a live read-only connection.
- **Preview any profile:** add `?profile=<id>` to the preview to see a simulated sensor built from it.
- **Simpler sensor pull requests:** contributors add only `profiles/<id>.json`; `SENSORS.md`, the issue forms and the panel bundle are rebuilt automatically after merge, so sensor pull requests don't conflict.
- **What it takes** column in SENSORS.md, a new **I'm building this** issue form, and a pull request template that asks for the Home Assistant version, the integration and a walk-test recording.
- Contributor guard rules moved into a script with a self-test that runs in CI.

### Changed
- CI runs weekly against the newest Home Assistant, runs once per pull request instead of twice, and uses current GitHub Actions versions.
- README screenshots show the full screen, including the legend.

## 0.3.2 (2026-11-22)

### Added
- Screenshots of the aim test, "lost you" and band editing in the README.

## 0.3.1 (2026-11-22)

### Added
- Blip's own icon and logo in Home Assistant (2026.3+) and the Marketplace, with light and dark versions.

### Changed
- The README header is a single image that reads the same on light and dark backgrounds.

## 0.3.0 (2026-11-22)

First public release.

- Blip sidebar page in Home Assistant, including the phone app. Home Assistant 2025.1 or newer; install from the Marketplace (2026.11+), HACS or manually.
- Aqara FP300 (Zigbee2MQTT): live 24-band detection fan, aim test with "lost you" detection, and band editing. While aiming, Blip re-sends Track every 10 minutes, after a confirmed band save, and when a band edit is cancelled.
- Sensor profiles (one JSON file per model) and a catalog of approved sensors in SENSORS.md, with issue forms, a contributor guide and checks that keep contributions safe.
