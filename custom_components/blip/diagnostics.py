"""Diagnostics for Blip: Settings → Devices & services → Blip → ⋮ → Download diagnostics.

Lists what Blip needs to debug a sensor problem without anything personal: versions, and for
each sensor Blip recognizes its profile, model and integration plus the state of each entity
Blip uses, keyed by role ("range", "presence", ...). Device names, entity ids (which contain
names), areas and URLs are left out.
"""

from __future__ import annotations

import json
import re
from typing import Any

from homeassistant.components import frontend
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import __version__ as HA_VERSION
from homeassistant.core import HomeAssistant, State
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.loader import async_get_integration
from homeassistant.util.unit_system import METRIC_SYSTEM

from .const import DOMAIN, FRONTEND_DIR, PANEL_URL_PATH

PROFILES_FILE = FRONTEND_DIR / "profiles.json"
# State attributes worth seeing; everything else (friendly_name, icons, ...) is left out.
KEEP_ATTRIBUTES = ("min", "max", "step", "unit_of_measurement", "device_class")


def _load_profiles() -> list[dict[str, Any]]:
    try:
        return json.loads(PROFILES_FILE.read_text(encoding="utf-8"))["profiles"]
    except (OSError, ValueError, KeyError):
        return []


def _same(a: str | None, b: str | None) -> bool:
    return bool(a) and bool(b) and a.strip().lower() == b.strip().lower()


def _device_matches(device: dr.DeviceEntry, rule: dict[str, str]) -> bool:
    return all(_same(getattr(device, key, None), value) for key, value in rule.items())


def _entity_matches(entity_id: str, state: State | None, rule: dict[str, Any]) -> bool:
    if not entity_id.startswith(rule["domain"] + ".") or not entity_id.endswith(rule["suffix"]):
        return False
    if "max" in rule:
        try:
            return state is not None and float(state.attributes.get("max")) == float(rule["max"])
        except (TypeError, ValueError):
            return False
    return True


def _words(text: str) -> str:
    return re.sub(r"[_\s]+", " ", text.lower()).strip()


def _entity_matches_loosely(entity_id: str, state: State | None, rule: dict[str, Any]) -> bool:
    """Like the panel: a numbered duplicate (…_2), or a renamed id whose name ends in the suffix's words."""
    if not entity_id.startswith(rule["domain"] + "."):
        return False
    if "max" in rule:
        try:
            if state is None or float(state.attributes.get("max")) != float(rule["max"]):
                return False
        except (TypeError, ValueError):
            return False
    if re.sub(r"_\d+$", "", entity_id).endswith(rule["suffix"]):
        return True
    want = _words(rule["suffix"])
    label = _words(str(state.attributes.get("friendly_name", ""))) if state else ""
    return bool(label) and (label == want or label.endswith(" " + want))


def _resolve(hass: HomeAssistant, ids: list[str], entities: dict[str, Any]) -> dict[str, str | None]:
    """Each role's entity id: exact suffix first, then the loose match, never reusing an entity."""
    out: dict[str, str | None] = {}
    for role, rule in entities.items():
        out[role] = next((i for i in ids if _entity_matches(i, hass.states.get(i), rule)), None)
    taken = {i for i in out.values() if i}
    for role, rule in entities.items():
        if out[role]:
            continue
        hit = next((i for i in ids if i not in taken and _entity_matches_loosely(i, hass.states.get(i), rule)), None)
        if hit:
            out[role] = hit
            taken.add(hit)
    return out


def _looks_like(device: dr.DeviceEntry, profile: dict[str, Any]) -> bool:
    """A device whose model or name contains the profile's model name, e.g. FP300 (not FP300X)."""
    text = " ".join(filter(None, [device.model, device.model_id, device.name, device.name_by_user]))
    tokens = [w for w in profile["name"].split() if re.search(r"\d", w)]
    return any(re.search(rf"(^|[^a-z0-9]){re.escape(t)}([^a-z0-9]|$)", text, re.IGNORECASE) for t in tokens)


def _integrations(hass: HomeAssistant, device: dr.DeviceEntry) -> list[str]:
    return sorted(e.domain for e in (hass.config_entries.async_get_entry(i) for i in device.config_entries) if e)


def _state_summary(state: State | None) -> dict[str, Any]:
    if state is None:
        return {"state": None}
    return {
        "state": state.state,
        "attributes": {k: state.attributes[k] for k in KEEP_ATTRIBUTES if k in state.attributes},
        "last_updated": state.last_updated.isoformat(),
    }


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, Any]:
    """Return Blip's diagnostics."""
    integration = await async_get_integration(hass, DOMAIN)
    profiles = await hass.async_add_executor_job(_load_profiles)
    devices = dr.async_get(hass)
    entities = er.async_get(hass)

    sensors: list[dict[str, Any]] = []
    found_ids: set[str] = set()
    for device in devices.devices.values():
        ids = [e.entity_id for e in er.async_entries_for_device(entities, device.id)]
        model_profiles = [
            profile for profile in profiles
            if any(_device_matches(device, rule) for rule in profile["match"]["devices"])
        ]
        candidates = model_profiles or [
            profile for profile in profiles
            if "range" in profile["required"]
        ]
        for profile in candidates:
            by_model = any(_device_matches(device, rule) for rule in profile["match"]["devices"])
            roles: dict[str, Any] = {}
            for role, hit in _resolve(hass, ids, profile["entities"]).items():
                roles[role] = _state_summary(hass.states.get(hit)) if hit else "not found"
            has_required = all(roles.get(r) != "not found" for r in profile["required"])
            if not by_model and not has_required:
                continue
            integrations = _integrations(hass, device)
            sensors.append(
                {
                    "profile": profile["id"],
                    "manufacturer": device.manufacturer,
                    "model": device.model,
                    "model_id": device.model_id,
                    "sw_version": device.sw_version,
                    "integrations": integrations,
                    "identifier_domains": sorted({d for d, _ in device.identifiers}),
                    "matched_by": "model" if by_model else "entities",
                    "usable": has_required,
                    "entities": roles,
                }
            )
            found_ids.add(device.id)
            break

    # Sensors Blip knows by model but couldn't use, e.g. an FP300 paired with ZHA or Matter.
    unsupported: list[dict[str, Any]] = []
    for device in devices.devices.values():
        if device.id in found_ids:
            continue
        profile = next(
            (
                p for p in profiles
                if any(_device_matches(device, rule) for rule in p["match"]["devices"]) or _looks_like(device, p)
            ),
            None,
        )
        if profile:
            unsupported.append(
                {
                    "profile": profile["id"],
                    "manufacturer": device.manufacturer,
                    "model": device.model,
                    "model_id": device.model_id,
                    "sw_version": device.sw_version,
                    "integrations": _integrations(hass, device),
                    "identifier_domains": sorted({d for d, _ in device.identifiers}),
                }
            )

    # Zigbee2MQTT registers itself as a "Bridge" device whose software version is its own.
    bridge = next(
        (d for d in devices.devices.values() if _same(d.manufacturer, "Zigbee2MQTT") and _same(d.model, "Bridge")),
        None,
    )

    return {
        "blip_version": str(integration.version),
        "home_assistant_version": HA_VERSION,
        "panel_registered": PANEL_URL_PATH in hass.data.get(frontend.DATA_PANELS, {}),
        "profiles_bundled": [p["id"] for p in profiles],
        "zigbee2mqtt_version": bridge.sw_version if bridge else None,
        "language": hass.config.language,
        "unit_system": "metric" if hass.config.units is METRIC_SYSTEM else "us_customary",
        "sensors": sensors,
        "unsupported_sensors": unsupported,
    }
