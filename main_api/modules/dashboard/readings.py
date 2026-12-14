import logging
import time
from typing import Dict, Iterable

from main_api.core.config import settings
from main_api.modules.feeders.models import Feeder
from main_api.modules.telemetry.live import evaluate_load, live_monitor
from main_api.modules.telemetry.service import TelemetryService

logger = logging.getLogger(__name__)

STORED_CACHE_SECONDS = 30
_stored: Dict[int, dict] = {}
_stored_at = 0.0


async def _stored_readings() -> Dict[int, dict]:
    global _stored, _stored_at
    if time.monotonic() - _stored_at < STORED_CACHE_SECONDS:
        return _stored
    try:
        rows = await TelemetryService.get_latest_all()
        _stored = {int(r["feeder_id"]): r for r in rows or []}
    except Exception as exc:
        logger.warning(f"Stored readings unavailable: {exc}")
    _stored_at = time.monotonic()
    return _stored


async def current_readings(feeders: Iterable[Feeder]) -> Dict[int, dict]:
    """Latest reading per feeder: the live one when fresh, otherwise the last stored one."""
    live = live_monitor.snapshot()
    stored = await _stored_readings()
    readings: Dict[int, dict] = {}
    for feeder in feeders:
        data = live.get(feeder.id)
        if data and not data["stale"]:
            readings[feeder.id] = {**data, "source": "live"}
            continue
        row = stored.get(feeder.id)
        if not row:
            if data:
                readings[feeder.id] = {**data, "source": "live"}
            continue
        status, percent = evaluate_load(row.get("current"), feeder.max_current,
                                        live_monitor.warning_pct, live_monitor.critical_pct)
        readings[feeder.id] = {**row, "load_status": status, "load_percent": percent,
                               "received_at": row.get("timestamp"), "source": "stored",
                               "stale": not settings.STORED_READINGS_ARE_CURRENT}
    return readings
