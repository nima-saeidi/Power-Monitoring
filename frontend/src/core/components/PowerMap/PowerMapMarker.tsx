import L from "leaflet";
import { Marker } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import type { ReactNode } from "react";

export const createPowerMapMarkerIcon = () =>
  L.divIcon({
    className: "power-map-marker-icon",
    html: `<div style="position:relative;width:46px;height:46px;display:flex;align-items:center;justify-content:center">
  <span style="position:absolute;width:30px;height:30px;border-radius:50%;border:2px solid rgba(59,130,246,.55);animation:power-map-marker-ring 2.2s ease-in-out infinite"></span>
  <span style="position:relative;z-index:2;width:30px;height:30px;display:flex;align-items:center;justify-content:center;border-radius:50%;color:#eaf3ff;background:linear-gradient(160deg,rgba(59,130,246,.95),rgba(29,78,216,.9));border:1px solid rgba(255,255,255,.45);box-shadow:0 0 0 5px rgba(59,130,246,.18),0 6px 16px rgba(3,8,18,.55),inset 0 1px 1px rgba(255,255,255,.55)">
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
  </span>
  <style>@keyframes power-map-marker-ring{0%,100%{transform:scale(1);opacity:.8}50%{transform:scale(1.35);opacity:.25}}</style>
</div>`,
    iconSize: [46, 46],
    iconAnchor: [23, 23],
  });

type PowerMapMarkerProps = {
  position: LatLngExpression;
  popup?: ReactNode;
  children?: ReactNode;
  icon?: L.Icon | L.DivIcon;
};

export function PowerMapMarker({
  position,
  popup,
  children,
  icon = createPowerMapMarkerIcon(),
}: PowerMapMarkerProps) {
  return (
    <Marker position={position} icon={icon}>
      {popup}
      {children}
    </Marker>
  );
}
