<p align="center"><img src="https://raw.githubusercontent.com/blip-ha/blip/main/brand/readme-banner.png" width="480" alt="blip"></p>

**Aim your presence sensors by walking the room.** Blip adds a page to your Home Assistant sidebar that shows a sensor's detection area live while you move, so you can place sensors that cover every room and barely overlap. It works in the Home Assistant phone app too.

<table>
  <tr>
    <td align="center"><img src="https://raw.githubusercontent.com/blip-ha/blip/main/docs/screenshots/aim-test.png" width="240" alt="Aim test: the band you're standing in glows"></td>
    <td align="center"><img src="https://raw.githubusercontent.com/blip-ha/blip/main/docs/screenshots/lost-you.png" width="240" alt="Lost you: the band turns orange when the sensor stops seeing you"></td>
    <td align="center"><img src="https://raw.githubusercontent.com/blip-ha/blip/main/docs/screenshots/edit-bands.png" width="240" alt="Edit bands: switch distance bands on or off"></td>
  </tr>
  <tr>
    <td align="center"><b>Aim test</b><br>The band you're in glows as you walk.</td>
    <td align="center"><b>Lost you</b><br>Orange when the sensor stops seeing you.</td>
    <td align="center"><b>Edit bands</b><br>Switch distance bands on or off.</td>
  </tr>
</table>

<p align="center"><a href="https://github.com/blip-ha/blip/blob/main/SENSORS.md#help-wanted"><img src="https://raw.githubusercontent.com/blip-ha/blip/main/brand/help-wanted-button.png" width="460" alt="Help wanted: own an unsupported sensor or integration? Add it to Blip"></a></p>

<!-- help-wanted:start -->
<p align="center">FP1E, FP310, P1, High Precision, P2, FP400, plus ZHA and Thread/Matter support.</p>
<!-- help-wanted:end -->

## Supported sensors

| Sensor | Mode | Status |
|---|---|---|
| Aqara FP300 (Zigbee2MQTT) | Band: 24 distance bands, each 0.25 m | ✅ Supported |
| Aqara FP1 (Zigbee2MQTT) | Regions: up to 10 regions on a 4 × 7 grid | ✅ Supported |

Blip is built for **Zigbee2MQTT**. [SENSORS.md](https://github.com/blip-ha/blip/blob/main/SENSORS.md) lists every sensor: supported, **help wanted** (with live status and one-tap sign-up), and not eligible.

## Install

Requires **Home Assistant 2025.1 or newer**. Pick the path that matches your Home Assistant version (**Settings → About** shows it).

On Home Assistant older than 2026.3, Blip's card under **Settings → Devices & services** shows a generic icon, because those versions can't load an integration's own icon. The sidebar icon and everything else work the same.

| Your Home Assistant | How to install |
|---|---|
| 2026.11 or newer | [Marketplace](#marketplace-ha-202611-and-newer) (built in) |
| 2025.1 to 2026.10 | [HACS](#hacs-ha-20251-to-202610) |
| Any supported version | [Manual](#manual-any-version) |

### Marketplace (HA 2026.11 and newer)

1. Go to **Settings → Marketplace** and search for **Blip**.
2. Open **Blip** and select **Install**.
3. Select **Restart Home Assistant** when asked.
4. Select **Set up** (or go to **Settings → Devices & services → Add integration** and search **Blip**), then **Submit**.

If Blip doesn't show up in the search yet, add it first: open the **⋮** menu (top right), then **Custom repositories**. **GitHub link:** `https://github.com/blip-ha/blip` · **Type:** Integration · select **Add**. The first time, you're asked to connect GitHub. It only reads public information, and you never enter your GitHub password in Home Assistant.

### HACS (HA 2025.1 to 2026.10)

[![Open your Home Assistant instance and open Blip in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=blip-ha&repository=blip&category=integration)

The button opens Blip in HACS on your own Home Assistant. Or find it by hand:

1. Open **HACS** and search for **Blip**.
2. Open **Blip** and tap **Download**.
3. Restart Home Assistant.
4. Go to **Settings → Devices & services → Add integration**, search **Blip**, and tap **Submit**.

If Blip doesn't show up in the search yet, add it first: open the **⋮** menu (top right), then **Custom repositories**. **Repository:** `https://github.com/blip-ha/blip` · **Type:** Integration · tap **Add**.

### Manual (any version)

1. Download the [latest release](https://github.com/blip-ha/blip/releases/latest) (**Source code (zip)** under Assets) and unzip it.
2. Copy the `custom_components/blip` folder into your Home Assistant `config/custom_components/` folder, so you end up with `config/custom_components/blip/manifest.json`. The Samba or File editor add-on works for this.
3. Restart Home Assistant.
4. Go to **Settings → Devices & services → Add integration**, search **Blip**, and tap **Submit**.

To update a manual install, replace the folder with the new version and restart.

**Blip** now appears in your sidebar, including in the Home Assistant phone app.

### Remove

Go to **Settings → Devices & services → Blip → ⋮ → Delete**. The sidebar page disappears right away. Then uninstall it from the Marketplace or HACS, or delete the `custom_components/blip` folder.

## What you can do

- **See the detection fan (FP300).** All 24 bands of the FP300's range, with switched-off bands shown dashed.
- **See the region grid (FP1).** The FP1's 4 × 7 detection grid with the regions you set up in Zigbee2MQTT. Works with more than one FP1.
- **Aim test.** Turn it on, then walk. On the FP300, the band you're standing in lights up, and it turns orange if the sensor loses you. On the FP1, each region's cells light up while you're in that region.
- **Edit bands (FP300).** Switch individual bands on or off and save them to the sensor. Distances follow your Home Assistant unit system: meters when it's metric, feet otherwise.
- **Status (FP300).** Presence (mmWave), PIR, and battery level.
- **Your language.** Blip follows your Home Assistant language. It's translated into English, Dutch, German, French and Spanish; other languages show English.
- **Setup checks (FP300).** Blip warns when a sensor setting keeps it from working, such as radar switched off (Presence detection options set to PIR only), and gives a tip when Motion sensitivity is Low. It also warns when the sensor looks reset: the bands you saved in Blip are all back on, or its power outage count started over after being paired again.

## Using the aim test

1. Open **Blip** and pick your sensor.
2. Turn on **Aim test**.
3. **Tap the sensor's button once** to wake it. Don't hold it: holding for about 5 seconds resets the sensor. The FP300 sleeps to save battery, so commands wait until it wakes.
4. Walk the room. The band you're in glows. If it turns **orange** ("lost you"), the sensor can't see you there: either that band is off, presence dropped, or the readings stopped.

While the test is on, Blip re-sends the tracking request every 10 minutes, right after the sensor confirms a band change you saved, when you cancel a band edit, and as soon as the sensor shows it's awake while Blip is still waiting. After 30 seconds with no reading, **Send again** sends it right away. If the sensor's **Target distance** never changes on its device page while you walk in front of it, the sensor isn't seeing you, so check where it's mounted and its settings. The FP300 reports distance only, not direction, and follows the nearest person.

On the **FP1**, there's nothing to wake: turn on **Aim test** and walk. Each region's cells light up when the sensor reports you entering it and go dark when you leave. Regions are set up in Zigbee2MQTT; Blip shows them but doesn't change them.

## Troubleshooting

**Blip says "No supported sensor found".** Blip needs the sensor paired with Zigbee2MQTT. If Blip lists your sensor with ZHA, Matter or HomeKit next to it, that connection isn't supported yet. If it says Blip found the sensor but not the entities it needs, open the sensor's device page in Home Assistant and turn on any disabled entities.

**The aim test keeps waiting for the sensor.**
- Tap the sensor's button once, quickly. The FP300 sleeps to save battery and only takes commands while awake. Blip re-sends the request as soon as the sensor wakes, and **Send again** appears after 30 seconds.
- Walk in front of the sensor. It only sends a distance while its radar sees someone.
- Check **Sensor setup** in Blip. If radar is off (Presence detection options set to PIR only), switch it to Both or mmWave.
- Open the sensor's device page and watch **Target distance** while you walk. If it never changes, the sensor isn't seeing you: check where it's mounted and which way it faces.

**Blip says the sensor looks reset.** Holding the button for about 5 seconds re-pairs the FP300 and turns every band back on. Set your bands again with Edit bands, then tap Dismiss.

**FP1: the aim test never lights a region.** Blip needs the FP1's event entity. In Zigbee2MQTT, open Settings → Home Assistant integration, turn on **Home Assistant experimental event entities**, then restart Zigbee2MQTT. Regions are set up in Zigbee2MQTT; with none set up, nothing lights.

**Distances are in the wrong unit.** Blip uses Home Assistant's unit system: Settings → System → General → Unit system.

**Your phone and Home Assistant show different times.** That's fine. Blip times each reading when it reaches your phone, tablet or computer, so a clock that's off doesn't matter.

**Reporting a problem.** Use **Report a problem** at the bottom of the Blip page, and attach diagnostics: Settings → Devices & services → **Blip** → ⋮ → **Download diagnostics**. The file lists versions (Blip, Home Assistant, Zigbee2MQTT), your sensors' models and firmware, and the state of the entities Blip uses, with device names, areas and addresses left out.

## Development

Blip is a small Home Assistant integration (`custom_components/blip/`) plus a sidebar panel written in TypeScript and Lit (`frontend/`). Each supported sensor model is one JSON file in [`profiles/`](https://github.com/blip-ha/blip/blob/main/profiles/README.md).

```bash
cd frontend
npm install
npm run dev     # preview with a simulated FP300 (no Home Assistant needed)
npm test
```

**[docs/development.md](https://github.com/blip-ha/blip/blob/main/docs/development.md)** covers the rest: the code map, every command, testing on your own Home Assistant, adding a new mode, how changes land, and releasing. CI runs everything on each pull request and weekly, on Home Assistant 2025.1 and the latest. See [CHANGELOG.md](https://github.com/blip-ha/blip/blob/main/CHANGELOG.md) for what changed in each release.

## Credits

Built with Claude; reviewed and tested on real hardware by the maintainer.

- Aqara FP1 support and Regions mode: [viko-repo](https://github.com/viko-repo)

## License

[Apache 2.0](https://github.com/blip-ha/blip/blob/main/LICENSE)
