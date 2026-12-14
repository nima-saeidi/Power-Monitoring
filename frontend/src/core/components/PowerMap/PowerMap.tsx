import { useEffect } from "react";
import type { ReactNode } from "react";
import { GeoJSON, MapContainer, Pane, Polygon, TileLayer, useMap } from "react-leaflet";
import type { LatLngBoundsExpression, LatLngExpression } from "leaflet";
import L from "leaflet";
import { ZoomIn, ZoomOut } from "lucide-react";
import "leaflet/dist/leaflet.css";
import { DEFAULT_TILE_URL, POWER_MAP_CONFIG } from "./config";

export type PowerMapProps = {
  center: LatLngExpression;
  bounds?: LatLngBoundsExpression;
  boundaryGeoJson?: GeoJSON.GeoJsonObject;
  maskRings?: [number, number][][];
  zoom?: number;
  minZoom?: number;
  maxZoom?: number;
  heightClassName?: string;
  className?: string;
  children?: ReactNode;
  showZoomControl?: boolean;
  tileUrl?: string;
  tileAttribution?: string;
};

const WORLD_BOUNDS_RING: [number, number][] = [
  [-90, -180],
  [-90, 180],
  [90, 180],
  [90, -180],
];

function MapController({
  bounds,
  initialZoom,
}: {
  bounds?: LatLngBoundsExpression;
  initialZoom: number;
}) {
  const map = useMap();
  useEffect(() => {
    if (!bounds) return;
    const mapBounds =
      bounds instanceof L.LatLngBounds
        ? bounds
        : L.latLngBounds(bounds as LatLngExpression[]);

    const defaultMaxBounds = mapBounds.pad(0.35);
    const expandedMaxBounds = mapBounds.pad(2);

    map.setMaxBounds(defaultMaxBounds);
    map.options.maxBoundsViscosity = 0.85;
    map.fitBounds(mapBounds, {
      padding: [70, 70],
      maxZoom: initialZoom,
      animate: false,
    });

    const onPopupOpen = () => {
      map.setMaxBounds(expandedMaxBounds);
    };

    const onPopupClose = () => {
      map.setMaxBounds(defaultMaxBounds);
    };

    map.on("popupopen", onPopupOpen);
    map.on("popupclose", onPopupClose);

    return () => {
      map.off("popupopen", onPopupOpen);
      map.off("popupclose", onPopupClose);
    };
  }, [bounds, initialZoom, map]);
  return null;
}

function CtrlScrollZoom() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();

    const handleWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;

      event.preventDefault();
      event.stopPropagation();
      map.setZoom(map.getZoom() + (event.deltaY < 0 ? 1 : -1));
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => container.removeEventListener("wheel", handleWheel);
  }, [map]);

  return null;
}

function ZoomControl() {
  const map = useMap();
  return (
    <div className="absolute bottom-6 right-5 z-[1000] flex flex-col rounded-xl border border-slate-200 bg-white/95 p-1 shadow-[0_12px_32px_rgba(15,23,42,0.14)] backdrop-blur-xl">
      <button type="button" onClick={() => map.zoomIn()} aria-label="بزرگ‌نمایی" className="flex h-[38px] w-[38px] items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100"><ZoomIn size={18} strokeWidth={2} /></button>
      <div className="mx-1 h-px bg-slate-200" />
      <button type="button" onClick={() => map.zoomOut()} aria-label="کوچک‌نمایی" className="flex h-[38px] w-[38px] items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100"><ZoomOut size={18} strokeWidth={2} /></button>
    </div>
  );
}

export default function PowerMap({
  center,
  bounds,
  boundaryGeoJson,
  maskRings,
  zoom = POWER_MAP_CONFIG.zoom,
  minZoom = POWER_MAP_CONFIG.minZoom,
  maxZoom = POWER_MAP_CONFIG.maxZoom,
  heightClassName = "h-full min-h-0",
  className = "",
  children,
  showZoomControl = true,
  tileUrl = window.CONFIG?.TILE_URL || DEFAULT_TILE_URL,
  tileAttribution = "&copy; OpenStreetMap contributors",
}: PowerMapProps) {
  return (
    <div dir="rtl" className={`relative w-full overflow-hidden rounded-[18px] border border-white/[0.12] bg-[#07101e] shadow-[0_18px_45px_rgba(3,8,18,0.22)] ${heightClassName} ${className} power-map-wrapper`}>
      <MapContainer center={center} zoom={zoom} minZoom={minZoom} maxZoom={maxZoom} zoomControl={false} scrollWheelZoom={false} className="h-full w-full bg-[#07101e]">
        <TileLayer attribution={tileAttribution} url={tileUrl} />
        <MapController bounds={bounds} initialZoom={zoom} />
        <CtrlScrollZoom />
        {maskRings?.length ? (
          <Pane name="powerMapMaskPane">
            <Polygon positions={[WORLD_BOUNDS_RING, ...maskRings]} pathOptions={{ stroke: false, fillColor: "#050b16", fillOpacity: 0.58 }} interactive={false} />
          </Pane>
        ) : null}
        {boundaryGeoJson ? <GeoJSON data={boundaryGeoJson} style={() => ({ color: "#4f9dff", weight: 2, opacity: 0.85, dashArray: "6 8", fillOpacity: 0 })} /> : null}
        {showZoomControl ? <ZoomControl /> : null}
        {children}
      </MapContainer>
    </div>
  );
}
