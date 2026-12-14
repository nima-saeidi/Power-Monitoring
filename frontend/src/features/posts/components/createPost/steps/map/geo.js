// src/utils/geo.js
import { point } from "@turf/helpers";
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";

/**
 * بررسی می‌کند که آیا نقطه‌ای (به ترتیب Leaflet: lat, lng) واقعاً داخل
 * یک GeoJSON Feature (Polygon یا MultiPolygon) قرار دارد یا نه.
 *
 * توجه به ترتیب مختصات:
 * - Leaflet: [latitude, longitude]
 * - Turf / GeoJSON: [longitude, latitude]
 *
 * این تابع دقیقاً همین تفاوت را مدیریت می‌کند تا در بقیه پروژه
 * (Leaflet) با ترتیب lat/lng عادی کار شود.
 */
export function isPointInUniversity(lat, lng, geojson) {
  return booleanPointInPolygon(point([lng, lat]), geojson);
}

/**
 * حلقه‌های بیرونی یک GeoJSON Polygon/MultiPolygon را استخراج و به فرمت
 * [lat, lng] که Leaflet (Polygon component) انتظار دارد تبدیل می‌کند.
 *
 * از این تابع برای ساخت Hole داخل Mask استفاده می‌شود: هر حلقه بیرونی
 * (هر بخش از دانشگاه، در صورت وجود چند بخش جدا) یک Hole در Mask ایجاد می‌کند.
 */
export function geojsonOuterRingsToLatLng(geojson) {
  const geometry = geojson.geometry;

  const polygonsCoordinates =
    geometry.type === "MultiPolygon" ? geometry.coordinates : [geometry.coordinates];

  return polygonsCoordinates.map((rings) => {
    const outerRing = rings[0]; // index 0 = حلقه بیرونی؛ حلقه‌های بعدی Hole داخلی خودِ Polygon هستند
    return outerRing.map(([lng, lat]) => [lat, lng]);
  });
}
