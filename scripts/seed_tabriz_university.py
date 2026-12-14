"""Load the Tabriz University grid dataset into the system."""
import argparse
import math
import random
import re
import sys
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "tabriz_university"
LOAD_XLSX = DATA / "TabrizULoad.xlsx"
NETWORK_XLSX = DATA / "network_results_24h.xlsx"
CAMPUS_GEOJSON = (ROOT / "frontend" / "src" / "features" / "posts" / "components" / "createPost"
                  / "steps" / "map" / "tabrizUniversity.js")

CAMPUS_NAME = "دانشگاه تبریز"
CODE_PREFIX = "TBZ-"
DATASET_TAG = "tabriz_university_24h"

POWER_FACTOR = 0.95
LV_VOLTAGE = 400.0
HV_VOLTAGE = 20_000.0
LINE_RATED_CURRENT = 400.0
INCOMER_RATED_CURRENT = 400.0

POSTS: List[Tuple[str, str]] = [
    ("Dakal", "درب اصلی"), ("Shohada", "شهدا"), ("Shimi", "شیمی"), ("SelfJadid", "سلف جدید"),
    ("SazmanMarkazi", "سازمان مرکزی"), ("SakhtTolid", "ساخت و تولید"), ("SStadium", "استادیوم جنوبی"),
    ("Riyazi", "ریاضی"), ("PumpazhKhane", "پمپاژخانه"), ("Ostadan", "استادان"), ("Omur", "امور دانشجویی"),
    ("Omran", "عمران"), ("OlumTabiei", "علوم طبیعی"), ("NStadium", "استادیوم شمالی"),
    ("MotorKhane2", "موتورخانه 2"), ("MotorKhaneMarkazi", "موتورخانه مرکزی"), ("Kharazmi", "خوارزمی"),
    ("Ketabkhane", "کتابخانه مرکزی"), ("Keshvarzi", "کشاورزی"), ("Fazelab", "فاضلاب"),
]
POST_FA = dict(POSTS)
FA_POST = {fa: key for key, fa in POSTS}
PRODUCER_POSTS = {"SakhtTolid"}


def norm(text: str) -> str:
    return re.sub(r"[^a-z0-9]", "", str(text).lower())


_ENGLISH_POST = {norm(k): k for k, _ in POSTS}
_ENGLISH_POST.update({"keshavarzi": "Keshvarzi", "motorkhanemarkazi": "MotorKhaneMarkazi", "sakhtvatolid": "SakhtTolid",
                      "sstadium": "SStadium", "nstadium": "NStadium", "olumtabiei": "OlumTabiei", "pumpazhkhane": "PumpazhKhane"})


@dataclass
class FeederSpec:
    name: str
    post: str
    role: Optional[str]
    max_current: float
    active_power: List[float]
    reactive_power: List[float]
    voltage: List[float]
    current: List[float]
    power_factor: List[float]
    measurement_only: bool = False
    kind: str = "transformer"


@dataclass
class LinkSpec:
    name: str
    from_post: str
    to_post: str
    loading: List[float]
    current: List[float]
    active_power: List[float]
    reactive_power: List[float]
    voltage: List[float]
    allowed_current: float = LINE_RATED_CURRENT


@dataclass
class Dataset:
    feeders: List[FeederSpec] = field(default_factory=list)
    links: List[LinkSpec] = field(default_factory=list)
    warnings: List[str] = field(default_factory=list)


_LV_TERMINAL = {"MotorKhaneMarkazi": "terminaltransformermotorkhanelv", "SakhtTolid": "terminaltransformersakhtsakhtlv",
                "Shimi": "postshimi04kv"}


def _hourly(row) -> Optional[List[float]]:
    values = [float(v) for v in row[1:25] if isinstance(v, (int, float))]
    return values if len(values) == 24 else None


def _sheet(ws) -> Dict[str, List[float]]:
    rows = {}
    for row in ws.iter_rows(min_row=2, values_only=True):
        if row and isinstance(row[0], str):
            values = _hourly(row)
            if values:
                rows[row[0].strip()] = values
    return rows


def _post_of_transformer(label: str) -> str:
    base = re.sub(r"\s*\(.*?\)\s*", "", label.removeprefix("Transformer ")).strip()
    return _ENGLISH_POST[norm(base)]


def _amps(p_kw: List[float], voltage: List[float]) -> List[float]:
    return [abs(p) / POWER_FACTOR * 1000.0 / (math.sqrt(3) * v) for p, v in zip(p_kw, voltage)]


def _reactive(p_kw: List[float]) -> List[float]:
    tan = math.tan(math.acos(POWER_FACTOR))
    return [abs(p) * tan for p in p_kw]


def _fallback_loads() -> Tuple[Dict[str, List[float]], Dict[str, float]]:
    """Hourly kW and rated kVA per post from TabrizULoad.xlsx, for posts the load-flow has no result for."""
    totals: Dict[str, List[float]] = {}
    rated: Dict[str, float] = {}
    ws = openpyxl.load_workbook(LOAD_XLSX, data_only=True).worksheets[0]
    for row in ws.iter_rows(min_row=2, values_only=True):
        if not row[1]:
            continue
        host = re.sub(r"^(ev charger )?load ", "", str(row[5]).strip(), flags=re.I)
        post = FA_POST.get(str(row[4]).strip()) or _ENGLISH_POST.get(norm(host))
        if post:
            hours = [float(v) * 1000.0 for v in row[13:37]]
            totals[post] = [a + b for a, b in zip(totals.get(post, [0.0] * 24), hours)]
            rated[post] = rated.get(post, 0.0) + float(row[11]) * 1000.0
    return totals, rated


def build_dataset() -> Dataset:
    ds = Dataset()
    network = openpyxl.load_workbook(NETWORK_XLSX, data_only=True)
    terminals = {norm(k): [v * 1000.0 for v in vals] for k, vals in _sheet(network["Terminals"]).items()}
    trans_mw = _sheet(network["Trans Loads"])
    trafo_pct = _sheet(network["Trafos"])

    def volts(key: Optional[str], default: float) -> List[float]:
        if key and key in terminals:
            return terminals[key]
        ds.warnings.append(f"no terminal voltage {key!r}; using {default:g} V")
        return [default] * 24

    net_kw: Dict[str, List[float]] = {}
    rated_kva: Dict[str, float] = {}
    for label, mw in trans_mw.items():
        post = _post_of_transformer(label)
        kw = [v * 1000.0 for v in mw]
        net_kw[post] = [a + b for a, b in zip(net_kw.get(post, [0.0] * 24), kw)]
        pct = trafo_pct.get(label)
        if pct:
            hour = max(range(24), key=lambda h: pct[h])
            rated_kva[post] = rated_kva.get(post, 0.0) + abs(kw[hour]) / POWER_FACTOR / (pct[hour] / 100.0)

    fallback, fallback_kva = _fallback_loads()
    for key, fa in POSTS:
        if key == "Dakal":
            continue
        p_kw = net_kw.get(key)
        if p_kw is None:
            p_kw = fallback.get(key)
            rated_kva[key] = fallback_kva.get(key, 0.0)
            ds.warnings.append(f"{fa}: no transformer result in the load-flow; using TabrizULoad.xlsx")
        if p_kw is None:
            raise SystemExit(f"no data for post {fa}")
        producer = sum(p_kw) < 0
        p_kw = [-p for p in p_kw] if producer else p_kw
        voltage = volts(_LV_TERMINAL.get(key) or f"terminaltransformer{norm(POST_FA_EN[key])}lv", LV_VOLTAGE)
        current = _amps(p_kw, voltage)
        rated = rated_kva.get(key)
        max_current = round(rated * 1000.0 / (math.sqrt(3) * LV_VOLTAGE), 1) if rated else round(max(current) * 2, 1)
        ds.feeders.append(FeederSpec(
            name=f"ترانس {fa}", post=key, role="producer" if producer else "consumer", max_current=max_current,
            active_power=p_kw, reactive_power=_reactive(p_kw), voltage=voltage, current=current,
            power_factor=[POWER_FACTOR] * 24))

    total = next((r for r in network["TotalTrans load"].iter_rows(values_only=True) if isinstance(r[0], float)), None)
    if total is not None:
        p_kw = [float(v) * 1000.0 for v in total[:24]]
        voltage = volts("postdakalhydraulic", HV_VOLTAGE)
        ds.feeders.append(FeederSpec(
            name="ورودی شبکه درب اصلی", post="Dakal", role=None, kind="incomer", measurement_only=True,
            max_current=INCOMER_RATED_CURRENT, active_power=p_kw, reactive_power=_reactive(p_kw),
            voltage=voltage, current=_amps(p_kw, voltage), power_factor=[POWER_FACTOR] * 24))

    for row in list(network["Lines"].iter_rows(values_only=True))[1:]:
        if not row or not isinstance(row[0], str):
            continue
        percent = [float(v) for v in row[3:27] if isinstance(v, (int, float))]
        if len(percent) != 24:
            ds.warnings.append(f"line {row[0]!r} skipped: {len(percent)} hourly values")
            continue
        a, b = (norm(x) for x in row[0].removeprefix("Line ").split(" - "))
        ends = {_ENGLISH_POST[a], _ENGLISH_POST[b]}
        sent = (FA_POST.get(str(row[1]).strip()), FA_POST.get(str(row[2]).strip()))
        if None in sent or set(sent) != ends:
            sent = (_ENGLISH_POST[a], _ENGLISH_POST[b])
            ds.warnings.append(f"{row[0]}: From/To columns ({row[1]} -> {row[2]}) do not match the line name; "
                               f"using {POST_FA[sent[0]]} -> {POST_FA[sent[1]]}")
        src, dst = sent
        amps = [p / 100.0 * LINE_RATED_CURRENT for p in percent]
        voltage = volts(f"post{norm(POST_FA_EN[src])}", HV_VOLTAGE) if f"post{norm(POST_FA_EN[src])}" in terminals \
            else next((v for k, v in terminals.items() if k.startswith(f"post{norm(POST_FA_EN[src])}")), [HV_VOLTAGE] * 24)
        p_kw = [math.sqrt(3) * v * i * POWER_FACTOR / 1000.0 for v, i in zip(voltage, amps)]
        ds.links.append(LinkSpec(name=f"{POST_FA[src]} → {POST_FA[dst]}", from_post=src, to_post=dst,
                                 loading=percent, current=amps, active_power=p_kw,
                                 reactive_power=_reactive(p_kw), voltage=voltage))
    return ds


POST_FA_EN = {"Dakal": "Dakal", "Shohada": "Shohada", "Shimi": "Shimi", "SelfJadid": "SelfJadid",
              "SazmanMarkazi": "SazmanMarkazi", "SakhtTolid": "SakhtvaTolid", "SStadium": "SStadium",
              "Riyazi": "Riyazi", "PumpazhKhane": "PumpazhKhane", "Ostadan": "Ostadan", "Omur": "Omur",
              "Omran": "Omran", "OlumTabiei": "Olumtabiei", "NStadium": "NStadium", "MotorKhane2": "MotorKhane2",
              "MotorKhaneMarkazi": "MotorKhaneMarkazi", "Kharazmi": "Kharazmi", "Ketabkhane": "Ketabkhane",
              "Keshvarzi": "Keshvarzi", "Fazelab": "Fazelab"}


def _campus_polygon() -> List[Tuple[float, float]]:
    text = CAMPUS_GEOJSON.read_text(encoding="utf-8")
    pairs = re.findall(r"\[\s*(4\d\.\d+)\s*,\s*(3\d\.\d+)\s*\]", text)
    return [(float(lon), float(lat)) for lon, lat in pairs]


def _inside(point, polygon) -> bool:
    x, y = point
    inside = False
    j = len(polygon) - 1
    for i in range(len(polygon)):
        xi, yi = polygon[i]
        xj, yj = polygon[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            inside = not inside
        j = i
    return inside


def layout_posts(links: List[LinkSpec]) -> Dict[str, Tuple[float, float]]:
    """Spring layout of the network graph scaled into the campus polygon: (lat, lon) per post."""
    keys = [k for k, _ in POSTS]
    polygon = _campus_polygon()
    if not polygon:
        raise SystemExit(f"could not read the campus boundary from {CAMPUS_GEOJSON}")
    rng = random.Random(7)
    pos = {k: [rng.uniform(-1, 1), rng.uniform(-1, 1)] for k in keys}
    edges = [(l.from_post, l.to_post) for l in links]
    side = 1.0
    for step in range(400):
        temperature = 0.1 * (1 - step / 400) + 0.002
        disp = {k: [0.0, 0.0] for k in keys}
        for a in keys:
            for b in keys:
                if a == b:
                    continue
                dx, dy = pos[a][0] - pos[b][0], pos[a][1] - pos[b][1]
                dist = max(math.hypot(dx, dy), 1e-3)
                force = (side * 0.35) ** 2 / dist
                disp[a][0] += dx / dist * force
                disp[a][1] += dy / dist * force
        for a, b in edges:
            dx, dy = pos[a][0] - pos[b][0], pos[a][1] - pos[b][1]
            dist = max(math.hypot(dx, dy), 1e-3)
            force = dist ** 2 / (side * 0.35)
            for k, sign in ((a, -1), (b, 1)):
                disp[k][0] += sign * dx / dist * force
                disp[k][1] += sign * dy / dist * force
        for k in keys:
            length = max(math.hypot(*disp[k]), 1e-9)
            pos[k][0] += disp[k][0] / length * min(length, temperature)
            pos[k][1] += disp[k][1] / length * min(length, temperature)

    lons, lats = [p[0] for p in polygon], [p[1] for p in polygon]
    min_lon, max_lon, min_lat, max_lat = min(lons), max(lons), min(lats), max(lats)
    cx, cy = sum(lons) / len(lons), sum(lats) / len(lats)
    xs, ys = [p[0] for p in pos.values()], [p[1] for p in pos.values()]
    span_x, span_y = (max(xs) - min(xs)) or 1.0, (max(ys) - min(ys)) or 1.0
    out = {}
    for k in keys:
        lon = min_lon + (pos[k][0] - min(xs)) / span_x * (max_lon - min_lon)
        lat = min_lat + (pos[k][1] - min(ys)) / span_y * (max_lat - min_lat)
        for _ in range(60):
            if _inside((lon, lat), polygon):
                break
            lon, lat = lon + (cx - lon) * 0.1, lat + (cy - lat) * 0.1
        out[k] = (round(lat, 6), round(lon, 6))
    return out


class Api:
    def __init__(self, base: str, email: str, password: str):
        import requests
        self.base = base.rstrip("/")
        self.http = requests.Session()
        response = self.http.post(f"{self.base}/auth/login", json={"email": email, "password": password}, timeout=30)
        response.raise_for_status()
        self.http.headers["Authorization"] = f"Bearer {response.json()['access_token']}"

    def call(self, method: str, path: str, ok=(200, 201, 204), **kwargs):
        response = self.http.request(method, f"{self.base}{path}", timeout=120, **kwargs)
        if response.status_code not in ok:
            raise SystemExit(f"{method} {path} -> {response.status_code}: {response.text[:300]}")
        return response.json() if response.content else None


def reset_demo(api: Api) -> None:
    """Remove the earlier generated demo network (codes not starting with TBZ-, TEST-NET addresses)."""
    removed_feeders = []
    for post in api.call("GET", "/posts", params={"limit": 1000}):
        if (post.get("ip_address") or "").startswith("192.0.2.") and not (post.get("code") or "").startswith(CODE_PREFIX):
            removed_feeders += [f["id"] for f in post.get("feeders", [])]
            api.call("DELETE", f"/posts/{post['id']}")
            print(f"deleted demo post {post['id']} {post['name']}")
    for location in api.call("GET", "/locations/flat", params={"limit": 1000}):
        if location["location_type"] == "campus" and location["campus_name"] in ("پردیس مرکزی", "پردیس شمالی"):
            api.call("DELETE", f"/locations/{location['id']}")
            print(f"deleted demo campus {location['id']} {location['campus_name']}")
    if removed_feeders:
        print("removed demo feeder ids (their old InfluxDB points are orphaned):", ",".join(map(str, removed_feeders)))


def seed(api: Api, ds: Dataset) -> None:
    coords = layout_posts(ds.links)
    by_name = {l["campus_name"]: l for l in api.call("GET", "/locations/flat", params={"limit": 1000})
               if l["location_type"] == "campus"}
    if CAMPUS_NAME not in by_name:
        api.call("POST", "/locations/campus-with-subsections", json={
            "campus_name": CAMPUS_NAME, "sub_sections": [fa for _, fa in POSTS],
            "description": "شبکه برق دانشگاه تبریز (داده مرجع: بار ترانسفورماتورها و نتایج پخش بار ۲۴ ساعته)",
            "address": "تبریز، بلوار ۲۹ بهمن، دانشگاه تبریز"})
    flat = api.call("GET", "/locations/flat", params={"limit": 1000})
    campus_id = next(l["id"] for l in flat if l["location_type"] == "campus" and l["campus_name"] == CAMPUS_NAME)
    unit_of = {l["campus_name"]: l["id"] for l in flat if l["parent_id"] == campus_id}

    existing = {p.get("code"): p for p in api.call("GET", "/posts", params={"limit": 1000})}
    post_id: Dict[str, int] = {}
    caps = {}
    for f in ds.feeders:
        if f.kind == "transformer":
            caps.setdefault(f.post, []).append(f.max_current)
    for index, (key, fa) in enumerate(POSTS, start=1):
        code = f"{CODE_PREFIX}{key.upper()}"
        lat, lon = coords[key]
        body = {
            "name": f"پست {fa}", "code": code,
            "post_type": "producer" if key in PRODUCER_POSTS else "consumer",
            "supply_source": "شبکه ۲۰ کیلوولت دانشگاه" if key != "Dakal" else "پست زعفرانیه (ورودی شبکه سراسری)",
            "location_id": unit_of[fa], "transformer_specs": "ترانس ۲۰/۰٫۴ کیلوولت" if key in caps else None,
            "ip_address": f"192.0.2.{10 + index}", "port": 502, "latitude": lat, "longitude": lon,
            "metadata_info": {"dataset": DATASET_TAG}, "is_active": True,
        }
        if code in existing:
            current = existing[code]
            post_id[key] = current["id"]
            if current.get("latitude") is not None and current.get("longitude") is not None:
                body.pop("latitude")
                body.pop("longitude")
            api.call("PUT", f"/posts/{post_id[key]}", json=body)
        else:
            post_id[key] = api.call("POST", "/posts", json=body)["id"]
    print(f"posts: {len(post_id)}")

    links = {l["name"]: l for l in api.call("GET", "/links", params={"limit": 1000})}
    link_id: Dict[str, int] = {}
    for l in ds.links:
        body = {"name": l.name, "from_post_id": post_id[l.from_post], "to_post_id": post_id[l.to_post],
                "cable_type": "کابل زمینی ۲۰ کیلوولت (XLPE)", "cross_section": 240.0,
                "allowed_current": l.allowed_current, "feeder_id": None, "is_active": True,
                "metadata_info": {"dataset": DATASET_TAG}}
        if l.name in links:
            link_id[l.name] = links[l.name]["id"]
            api.call("PUT", f"/links/{link_id[l.name]}", json={k: v for k, v in body.items()
                                                               if k not in ("from_post_id", "to_post_id")})
        else:
            link_id[l.name] = api.call("POST", "/links", json=body)["id"]
    print(f"links: {len(link_id)}")

    ours = set(post_id.values())
    have = {(f["post_id"], f["name"]): f for p in api.call("GET", "/posts", params={"limit": 1000})
            if p["id"] in ours for f in p["feeders"]}
    wanted = {(post_id[f.post], f.name) for f in ds.feeders}
    for key, stale in have.items():
        if key not in wanted:
            api.call("DELETE", f"/feeders/{stale['id']}")
    print(f"removed feeders: {len(set(have) - wanted)}")

    feeder_id: Dict[str, int] = {}
    to_create, order = [], []
    for f in ds.feeders:
        body = {
            "post_id": post_id[f.post], "name": f.name, "feeder_type": f.role, "max_current": f.max_current,
            "ip_address": f"192.0.2.{10 + [k for k, _ in POSTS].index(f.post) + 1}", "port": 502,
            "modbus_address": 1, "active_power_register": 100, "reactive_power_register": 101,
            "voltage_register": 102, "current_register": 103, "power_factor_register": 104,
            "metadata_info": {"dataset": DATASET_TAG, "kind": f.kind,
                              **({"measurement_only": True} if f.measurement_only else {})},
            "is_active": True,
        }
        current = have.get((post_id[f.post], f.name))
        if current:
            feeder_id[f.name] = current["id"]
            api.call("PUT", f"/feeders/{current['id']}", json={k: v for k, v in body.items() if k != "post_id"})
        else:
            to_create.append(body)
            order.append(f.name)
    if to_create:
        for name, created in zip(order, api.call("POST", "/feeders", json=to_create)):
            feeder_id[name] = created["id"]
    print(f"feeders: {len(feeder_id)} ({len(to_create)} new)")
    return feeder_id, link_id


def _hour_value(hourly: List[float], minute_of_day: int) -> float:
    return hourly[(minute_of_day // 60) % 24]


def write_influx(ds: Dataset, feeder_id: Dict[str, int], link_id: Dict[str, int], path: Path,
                 day: str, step_minutes: int = 5) -> None:
    """InfluxDB line protocol for one local (Asia/Tehran) day; hour N of the workbooks covers N-1:00 to N:00."""
    start = datetime.fromisoformat(f"{day}T00:00:00+03:30")
    lines = []
    for minute in range(0, 24 * 60, step_minutes):
        ns = int((start + timedelta(minutes=minute)).timestamp()) * 1_000_000_000
        for f in ds.feeders:
            fields = {k: _hour_value(getattr(f, k), minute) for k in
                      ("active_power", "reactive_power", "voltage", "current", "power_factor")}
            values = ",".join(f"{k}={v:.4f}" for k, v in fields.items())
            lines.append(f"feeder_telemetry,feeder_id={feeder_id[f.name]} {values},frequency=50.0 {ns}")
        for l in ds.links:
            fields = {k: _hour_value(getattr(l, k), minute) for k in ("loading", "current", "active_power", "reactive_power", "voltage")}
            values = ",".join(f"{k}={v:.4f}" for k, v in fields.items())
            lines.append(f"link_telemetry,link_id={link_id[l.name]},provider=dataset {values} {ns}")
    path.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print(f"wrote {len(lines)} points for {day} to {path}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="command", required=True)
    seed_cmd = sub.add_parser("seed")
    seed_cmd.add_argument("--api", required=True, help="main_api base URL, e.g. http://176.97.218.142:8080")
    seed_cmd.add_argument("--email", required=True)
    seed_cmd.add_argument("--password", required=True)
    seed_cmd.add_argument("--reset-demo", action="store_true", help="first delete the old generated demo network")
    seed_cmd.add_argument("--day", default="2026-12-08", help="local date the 24 hourly values are written to")
    seed_cmd.add_argument("--influx-out", type=Path, default=Path("tabriz_day.lp"),
                          help="line-protocol file to load with `influx write`")
    args = parser.parse_args()

    dataset = build_dataset()
    for warning in dataset.warnings:
        print("warning:", warning, file=sys.stderr)
    print(f"dataset: {len(dataset.feeders)} feeders, {len(dataset.links)} links")
    api = Api(args.api, args.email, args.password)
    if args.reset_demo:
        reset_demo(api)
    feeder_ids, link_ids = seed(api, dataset)
    write_influx(dataset, feeder_ids, link_ids, args.influx_out, args.day)


if __name__ == "__main__":
    main()
