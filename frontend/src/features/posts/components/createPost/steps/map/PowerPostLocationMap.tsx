import { useEffect, useMemo, useRef, useState } from "react";
import { useMap, useMapEvent } from "react-leaflet";
import L from "leaflet";
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { point } from "@turf/helpers";
import {
  CheckCircle2,
  LayoutGrid,
  MapPin,
  Navigation,
  Sparkles,
  Zap,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import { PowerMap, PowerMapMarker } from "@/core/components/PowerMap";
import { TABRIZ_UNIVERSITY_GEOJSON } from "./tabrizUniversity.js";

const FALLBACK_CENTER: [number, number] = [38.0577, 46.3342];

function getUniversityRings(): [number, number][][] {
  const geometry = TABRIZ_UNIVERSITY_GEOJSON.geometry as any;
  const polygons =
    geometry.type === "MultiPolygon"
      ? geometry.coordinates
      : [geometry.coordinates];

  return polygons.map((rings: any) =>
    rings[0].map(
      ([lng, lat]: [number, number]) => [lat, lng] as [number, number],
    ),
  );
}

const universityRings = getUniversityRings();
const UNIVERSITY_BOUNDS = L.geoJSON(TABRIZ_UNIVERSITY_GEOJSON).getBounds();
const UNIVERSITY_CENTER = UNIVERSITY_BOUNDS.isValid()
  ? UNIVERSITY_BOUNDS.getCenter()
  : L.latLng(FALLBACK_CENTER[0], FALLBACK_CENTER[1]);

function isInsideUniversity(lat: number, lng: number) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  return booleanPointInPolygon(point([lng, lat]), TABRIZ_UNIVERSITY_GEOJSON);
}

function MapClickHandler({
  onSelect,
  onInvalid,
}: {
  onSelect: (lat: number, lng: number) => void;
  onInvalid: () => void;
}) {
  useMapEvent("click", ({ latlng }) => {
    if (!isInsideUniversity(latlng.lat, latlng.lng)) {
      onInvalid();
      return;
    }
    onSelect(latlng.lat, latlng.lng);
  });
  return null;
}

function ResetMapView() {
  const map = useMap();
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        map.fitBounds(UNIVERSITY_BOUNDS, {
          padding: [48, 48],
          maxZoom: 15,
          animate: false,
        });
      }}
      aria-label="بازگشت به نمای پیش‌فرض نقشه"
      className="absolute bottom-6 left-5 z-[1000] flex h-[46px] w-[46px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-[0_12px_32px_rgba(15,23,42,0.14)] transition hover:bg-slate-50"
    >
      <Navigation size={17} />
    </button>
  );
}

interface PowerPostLocationMapProps {
  latitude?: number | string;
  longitude?: number | string;
  onChange: (latitude: string, longitude: string) => void;
}

const PowerPostLocationMap = ({
  latitude,
  longitude,
  onChange,
}: PowerPostLocationMapProps) => {
  const [error, setError] = useState("");
  const errorTimer = useRef<number | null>(null);

  const selectedLocation = useMemo(() => {
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      !isInsideUniversity(lat, lng)
    )
      return null;
    return [lat, lng] as [number, number];
  }, [latitude, longitude]);

  const handleInvalid = () => {
    setError("لطفاً یک نقطه داخل محدوده دانشگاه تبریز انتخاب کنید.");
    if (errorTimer.current) window.clearTimeout(errorTimer.current);
    errorTimer.current = window.setTimeout(() => setError(""), 3000);
  };

  useEffect(
    () => () => {
      if (errorTimer.current) window.clearTimeout(errorTimer.current);
    },
    [],
  );

  return (
    <div dir="rtl" className="w-full text-slate-800">
      <div className="relative h-[clamp(480px,calc(100vh-330px),680px)] min-h-[480px] w-full">
        <PowerMap
          center={[UNIVERSITY_CENTER.lat, UNIVERSITY_CENTER.lng]}
          bounds={UNIVERSITY_BOUNDS}
          boundaryGeoJson={TABRIZ_UNIVERSITY_GEOJSON as any}
          maskRings={universityRings}
          heightClassName="h-full min-h-[480px]"
          className="h-full"
        >
          <MapClickHandler
            onSelect={(lat, lng) => {
              setError("");
              onChange(lat.toFixed(7), lng.toFixed(7));
            }}
            onInvalid={handleInvalid}
          />

          <ResetMapView />

          {selectedLocation ? (
            <PowerMapMarker position={selectedLocation} />
          ) : null}
        </PowerMap>

        <div className="absolute right-5 top-5 z-[1000] flex w-[245px] flex-col gap-3 max-[700px]:left-3 max-[700px]:right-3 max-[700px]:top-3 max-[700px]:w-auto">
          <div className="flex w-full flex-col gap-[11px] rounded-[14px] border border-slate-200 bg-white/90 p-4 px-[18px] shadow-[0_12px_32px_rgba(15,23,42,0.12)] backdrop-blur-xl max-[700px]:p-[11px]">
            <div className="flex items-center gap-2 text-[13px] font-bold text-slate-800 max-[700px]:text-xs">
              <LayoutGrid size={16} />
              <span>منطقه فعال</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-xs max-[700px]:text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-500">
                <MapPin size={13} />
                محدوده تحت پوشش
              </span>
              <strong className="whitespace-nowrap font-medium">
                دانشگاه تبریز
              </strong>
            </div>
            <div className="flex items-center justify-between gap-3 text-xs max-[700px]:text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Zap size={13} />
                وضعیت انتخاب
              </span>
              <strong
                className={`flex items-center gap-1 whitespace-nowrap font-medium ${selectedLocation ? "text-emerald-600" : "text-slate-800"}`}
              >
                <span
                  className={`inline-block h-1.5 w-1.5 rounded-full ${selectedLocation ? "bg-emerald-500" : "bg-slate-400"}`}
                />
                {selectedLocation ? "موقعیت انتخاب شد" : "در انتظار انتخاب"}
              </strong>
            </div>
          </div>

          <div className="w-full rounded-[14px] border border-slate-200 bg-white/90 p-4 px-[18px] shadow-[0_12px_32px_rgba(15,23,42,0.12)] backdrop-blur-xl max-[700px]:p-[11px]">
            <div
              className={`flex items-center gap-2 text-[13px] font-bold ${selectedLocation ? "text-emerald-600" : "text-blue-600"}`}
            >
              {selectedLocation ? (
                <CheckCircle2 size={16} />
              ) : (
                <Sparkles size={16} />
              )}
              <span>
                {selectedLocation ? "موقعیت انتخاب شد" : "انتخاب موقعیت"}
              </span>
            </div>
            {!selectedLocation ? (
              <p className="mt-2 text-[10px] leading-[1.7] text-slate-500">
                روی نقشه کلیک کنید تا محل پست برق مشخص شود.
              </p>
            ) : (
              <div className="mt-2.5 flex gap-5 max-[520px]:gap-3">
                <div className="flex flex-col gap-[3px]">
                  <span className="text-[10px] uppercase tracking-[0.04em] text-slate-400">
                    عرض جغرافیایی
                  </span>
                  <strong className="font-mono text-[13px] font-medium max-[520px]:text-[11px]">
                    {Number(latitude).toFixed(7)}
                  </strong>
                </div>
                <div className="flex flex-col gap-[3px]">
                  <span className="text-[10px] uppercase tracking-[0.04em] text-slate-400">
                    طول جغرافیایی
                  </span>
                  <strong className="font-mono text-[13px] font-medium max-[520px]:text-[11px]">
                    {Number(longitude).toFixed(7)}
                  </strong>
                </div>
              </div>
            )}
          </div>
        </div>

        {error ? (
          <div className="absolute bottom-[106px] left-1/2 z-[1001] -translate-x-1/2 whitespace-nowrap rounded-[11px] border border-red-200 bg-white/95 px-[18px] py-2.5 text-[13px] text-red-600 shadow-[0_12px_32px_rgba(15,23,42,0.14)] backdrop-blur-xl max-[700px]:bottom-[100px] max-[700px]:w-[calc(100%-24px)] max-[700px]:whitespace-normal max-[700px]:text-center">
            {error}
          </div>
        ) : null}
      </div>
      <p className="mt-2 text-center text-xs text-slate-500">
        برای زوم کردن، کلید Ctrl را نگه دارید و اسکرول کنید.
      </p>
    </div>
  );
};

export default PowerPostLocationMap;
