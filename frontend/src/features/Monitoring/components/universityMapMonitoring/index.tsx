import { useMemo, useEffect, useRef } from "react";

import { Popup, useMap } from "react-leaflet";

import {
  Layers3,
  LayoutGrid,
  MapPin,
  Minimize2,
  Navigation,
  RefreshCw,
  Search,
  Sparkles,
  Eye,
  Zap,
  Link2,
} from "lucide-react";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import "./monitoring-map.css";

import { PowerMap, PowerMapMarker, PowerMapLink, useLinkPositionsMemo } from "@/core/components/PowerMap";

import { TABRIZ_UNIVERSITY_GEOJSON } from "@/features/posts/components/createPost/steps/map/tabrizUniversity.js";

import {
  MetricKey,
  RawRecord,
} from "../../hooks/useUniversityMonitoringMap/interface";

import { useUniversityMonitoringMap } from "../../hooks/useUniversityMonitoringMap";

import {
  firstValue,
} from "../../hooks/useUniversityMonitoringMap/utils";

import { useNavigate } from "react-router";
import PageLoader from "@/core/components/common/PageLoader";

const asRecord = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === "object" ? (value as Record<string, unknown>) : {};

function CenteredPopup({
  children,
  ...props
}: React.ComponentProps<typeof Popup> & { children: React.ReactNode }) {
  const map = useMap();
  const popupRef = useRef<L.Popup | null>(null);

  useEffect(() => {
    const popup = popupRef.current;
    if (!popup) return;

    const onPopupOpen = (e: L.PopupEvent) => {
      if (e.popup === popup) {
        requestAnimationFrame(() => {
          const p = popup as unknown as { _latlng?: L.LatLng };
          if (p._latlng) {
            map.panTo(p._latlng, { animate: true, duration: 0.3 });
          }
        });
      }
    };

    map.on("popupopen", onPopupOpen);

    return () => {
      map.off("popupopen", onPopupOpen);
    };
  }, [map]);

  return <Popup ref={popupRef} {...props}>{children}</Popup>;
}

function FitUniversity({ bounds }: { bounds: L.LatLngBounds }) {
  const map = useMap();

  return (
    <button
      type="button"
      onClick={() =>
        map.fitBounds(bounds, {
          padding: [28, 28],
          maxZoom: 17,
        })
      }
      aria-label="نمایش کل محوطه"
      className="absolute bottom-6 left-5 z-[1000] flex h-[46px] w-[46px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-[0_12px_32px_rgba(15,23,42,0.14)] backdrop-blur-xl transition hover:bg-slate-50"
    >
      <Navigation size={17} />
    </button>
  );
}

function MetricRow({
  feeder,
  selectedMetrics,
  metrics,
}: {
  feeder: RawRecord;
  selectedMetrics: MetricKey[];
  metrics: ReturnType<typeof useUniversityMonitoringMap>["metrics"];
}) {
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {selectedMetrics.map((key) => {
        const metric = metrics.find((item) => item.key === key);

        if (!metric) {
          return null;
        }

        const registerAliases: Record<MetricKey, string[]> = {
          activePower: ["active_power_register", "activePowerRegister"],
          reactivePower: ["reactive_power_register", "reactivePowerRegister"],
          voltage: ["voltage_register", "voltageRegister"],
          current: ["current_register", "currentRegister"],
          powerFactor: ["power_factor_register", "powerFactorRegister"],
          predictedActivePower: [
            "predicted_active_power_register",
            "predictedActivePowerRegister",
          ],
          predictedReactivePower: [
            "predicted_reactive_power_register",
            "predictedReactivePowerRegister",
          ],
        };

        const registerValue = firstValue(feeder, registerAliases[key]);

        return (
          <div
            key={key}
            className="rounded-lg border border-slate-200 bg-slate-50 p-2"
          >
            <div className="text-[9px] text-slate-500">{metric.label}</div>

            <div className="mt-0.5 font-mono text-[11px] font-medium text-slate-800">
              {registerValue !== undefined && registerValue !== null && registerValue !== ""
                ? `${String(registerValue)} ${metric.unit}`
                : "—"}
            </div>
          </div>
        );
      })}
    </div>
  );
}

const UniversityMonitoringMap = () => {
  const navigate = useNavigate();

  const {
    filteredPosts,
    links,
    metrics,
    selectedMetrics,

    search,
    setSearch,

    status,
    setStatus,

    showAll,
    toggleShowAll,
    closeShowAll,

    isPostsLoading,
    isPostsFetching,
    isPostsError,
    isLinksLoading,
    isLinksFetching,
    isLinksError,

    lastRefresh,
    refresh,

    toggleMetric,
  } = useUniversityMonitoringMap();

  const universityBounds = useMemo(
    () => L.geoJSON(TABRIZ_UNIVERSITY_GEOJSON as any).getBounds(),
    [],
  );

  const universityCenter = useMemo(() => {
    return universityBounds.isValid()
      ? universityBounds.getCenter()
      : L.latLng(38.0577, 46.3342);
  }, [universityBounds]);

  const universityRings = useMemo(() => {
    const geometry: any = (TABRIZ_UNIVERSITY_GEOJSON as any).geometry;

    const polygons =
      geometry.type === "MultiPolygon"
        ? geometry.coordinates
        : [geometry.coordinates];

    return polygons.map((rings: any[]) =>
      rings[0].map(([lng, lat]: [number, number]) => [lat, lng]),
    );
  }, []);

  const linksWithPositions = useLinkPositionsMemo(links, filteredPosts);

  return (
    <div dir="rtl" className="w-full text-slate-800">
      <div className="flex w-full flex-col gap-3 p-3 sm:p-4">
        <div className="relative z-10 w-full rounded-[14px] border border-slate-200 bg-white/95 p-4 px-[18px] shadow-[0_12px_32px_rgba(15,23,42,0.12)] backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[13px] font-bold text-blue-600">
              <Sparkles size={16} />

              <span>فیلتر و کنترل مانیتورینگ</span>
            </div>

            <button
              type="button"
              onClick={toggleShowAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[10px] text-slate-600 transition hover:bg-slate-100"
            >
              {showAll ? <Minimize2 size={13} /> : <Layers3 size={13} />}

              {showAll ? "بستن همه" : "باز کردن همه"}
            </button>
          </div>

          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <label className="relative flex-1">
              <Search
                size={14}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="جستجوی نام پست یا IP..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-9 pl-3 text-[11px] text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-300 focus:bg-white"
              />
            </label>

            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as "all" | "online" | "offline")
              }
              aria-label="فیلتر وضعیت"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-700 outline-none focus:border-blue-300"
            >
              <option value="all">همه وضعیت‌ها</option>

              <option value="online">فعال</option>

              <option value="offline">غیرفعال</option>
            </select>
          </div>

          <div className="mt-2.5 flex max-h-[92px] flex-wrap gap-1.5 overflow-y-auto">
            {metrics.map((metric) => {
              const active = selectedMetrics.includes(metric.key);

              const MetricIcon = metric.icon;

              const metricClass = active
                ? "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] transition border-blue-200 bg-blue-50 text-blue-700"
                : "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] transition border-slate-200 bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600";

              return (
                <button
                  key={metric.key}
                  type="button"
                  onClick={() => toggleMetric(metric.key)}
                  className={metricClass}
                >
                  <MetricIcon size={11} />

                  {metric.label}
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between text-[9px] text-slate-400">

            <span>
              {selectedMetrics.length.toLocaleString("fa-IR")} پارامتر فعال
            </span>
          </div>
        </div>

        <div className="relative h-[clamp(480px,calc(100vh-330px),680px)] min-h-[480px] w-full overflow-hidden rounded-[18px] border border-slate-200 bg-slate-100 shadow-[0_18px_45px_rgba(15,23,42,0.12)] map-outer-wrapper">
        {isPostsLoading && (
          <div className="absolute inset-0 z-[2000] flex items-center justify-center bg-white/90 backdrop-blur-sm">
            <PageLoader
              title="در حال بارگذاری نقشه"
              message="در حال دریافت اطلاعات پست‌ها و فیدرها..."
              compact
            />
          </div>
        )}

        <PowerMap
          center={[universityCenter.lat, universityCenter.lng]}
          bounds={universityBounds}
          boundaryGeoJson={TABRIZ_UNIVERSITY_GEOJSON as any}
          maskRings={universityRings}
        >
          <FitUniversity bounds={universityBounds} />

          {linksWithPositions.map((link) => (
            <PowerMapLink
              key={link.id}
              from={link.from}
              to={link.to}
              link={link}
            />
          ))}

          {filteredPosts.map((post) => (
            <PowerMapMarker
              key={post.id}
              position={[post.latitude, post.longitude]}
            >
              <CenteredPopup
                maxWidth={420}
                minWidth={320}
                maxHeight={430}
                autoPan
                autoPanPaddingTopLeft={[24, 140]}
                autoPanPaddingBottomRight={[24, 140]}
                autoPanPadding={[24, 140]}
                keepInView
                className="monitoring-popup"
              >
                <div
                  dir="rtl"
                  className="rounded-[12px] bg-white p-1 text-slate-800"
                >
                  <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
                    <div>
                      <div className="font-bold text-slate-900">
                        {post.name}
                      </div>

                      <div className="mt-1 text-[10px] text-slate-500">
                        {post.feeders.length.toLocaleString("fa-IR")} فیدر ·{" "}
                        {post.ip ?? "بدون IP"}
                      </div>
                    </div>

                    <span
                      className={`rounded-full border px-2 py-1 text-[10px] ${
                        post.status === "online"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : post.status === "offline"
                            ? "border-rose-200 bg-rose-50 text-rose-700"
                            : "border-slate-200 bg-slate-100 text-slate-500"
                      }`}
                    >
                      {post.status === "online"
                        ? "فعال"
                        : post.status === "offline"
                          ? "غیرفعال"
                          : "نامشخص"}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-[10px]">
                    {post.supplySource && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                        <span className="text-slate-500">محل تغذیه</span>

                        <div className="mt-0.5 font-medium text-slate-800">
                          {post.supplySource}
                        </div>
                      </div>
                    )}

                    {post.transformer && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                        <span className="text-slate-500">ترانس</span>

                        <div className="mt-0.5 font-medium text-slate-800">
                          {post.transformer}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => navigate(`/posts/${post.id}`)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-medium text-slate-700 transition hover:bg-slate-100"
                    >
                      <Eye size={13} />
                      مشاهده جزئیات پست
                    </button>
                  </div>

                  <div className="mt-3 space-y-2">
                    {post.feeders.length ? (
                      post.feeders.map((feeder, index) => (
                        <div
                          key={String(feeder.id ?? feeder.feederId ?? index)}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-2.5"
                        >
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Navigation size={13} className="text-blue-500" />

                              <span className="text-[11px] font-semibold text-slate-800">
                                {String(
                                  firstValue(feeder, ["name", "title"]) ??
                                    `فیدر ${index + 1}`,
                                )}
                              </span>
                            </div>

                            <span
                              className={`rounded-full px-2 py-0.5 text-[9px] ${
                                firstValue(feeder, ["is_active", "isActive", "active"]) === false ||
                                firstValue(feeder, ["is_active", "isActive", "active"]) === "false"
                                  ? "bg-rose-50 text-rose-600"
                                  : "bg-emerald-50 text-emerald-600"
                              }`}
                            >
                              {firstValue(feeder, ["is_active", "isActive", "active"]) === false ||
                                firstValue(feeder, ["is_active", "isActive", "active"]) === "false"
                                ? "غیرفعال"
                                : "فعال"}
                            </span>
                          </div>

                          <div className="mb-2 grid grid-cols-2 gap-1.5 text-[9px]">
                            {[
                              ["نوع فیدر", firstValue(feeder, ["feeder_type", "feederType", "type"])],
                              ["حداکثر جریان", firstValue(feeder, ["max_current", "maxCurrent"])],
                              ["IP", firstValue(feeder, ["ip_address", "ipAddress", "ip"])],
                              ["Port", firstValue(feeder, ["port"])],
                              ["آدرس Modbus", firstValue(feeder, ["modbus_address", "modbusAddress", "slave_id", "slaveId"])],
                              ["خطای متوالی", firstValue(feeder, ["consecutive_failures", "consecutiveFailures"])],
                            ].map(([label, value]) => (
                              <div key={label} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5">
                                <span className="text-slate-400">{label}</span>
                                <div className="mt-0.5 truncate font-medium text-slate-700">
                                  {value === undefined || value === null || value === "" ? "—" : String(value)}
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="mb-2 grid grid-cols-2 gap-1.5 text-[9px]">
                            {[
                              ["رجیستر توان اکتیو", firstValue(feeder, ["active_power_register", "activePowerRegister"])],
                              ["رجیستر توان ری راکتیو", firstValue(feeder, ["reactive_power_register", "reactivePowerRegister"])],
                              ["رجیستر ولتاژ", firstValue(feeder, ["voltage_register", "voltageRegister"])],
                              ["رجیستر جریان", firstValue(feeder, ["current_register", "currentRegister"])],
                              ["رجیستر ضریب توان", firstValue(feeder, ["power_factor_register", "powerFactorRegister"])],
                              ["شناسه پست", firstValue(feeder, ["post_id", "postId"])],
                            ].map(([label, value]) => (
                              <div key={label} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5">
                                <span className="text-slate-400">{label}</span>
                                <div className="mt-0.5 font-medium text-slate-700">
                                  {value === undefined || value === null || value === "" ? "—" : String(value)}
                                </div>
                              </div>
                            ))}
                          </div>

                          {(() => {
                            const metadata = firstValue(feeder, ["metadata_info", "metadataInfo"]);
                            const entries = metadata && typeof metadata === "object" ? Object.entries(metadata as Record<string, any>) : [];
                            return entries.length ? (
                              <div className="mb-2 rounded-lg border border-slate-200 bg-white p-2">
                                <div className="mb-1 text-[9px] text-slate-400">اطلاعات تکمیلی</div>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {entries.map(([label, item]) => (
                                    <div key={label} className="rounded-md bg-slate-50 px-2 py-1.5">
                                      <span className="text-slate-400">{label}</span>
                                      <div className="mt-0.5 font-medium text-slate-700">
                                        {String(firstValue(asRecord(item), ["value"]) ?? item ?? "—")}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : null;
                          })()}

                          <MetricRow
                            feeder={feeder}
                            selectedMetrics={selectedMetrics}
                            metrics={metrics}
                          />
                        </div>
                      ))
                    ) : (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center text-[10px] text-slate-500">
                        اطلاعات فیدر موجود نیست.
                      </div>
                    )}
                  </div>
                </div>
              </CenteredPopup>
            </PowerMapMarker>
          ))}
        </PowerMap>

        <div className="absolute right-5 top-5 z-[1000] flex w-[270px] flex-col gap-[11px] rounded-[14px] border border-slate-200 bg-white/90 p-4 px-[18px] shadow-[0_12px_32px_rgba(15,23,42,0.12)] backdrop-blur-xl max-[700px]:left-3 max-[700px]:right-3 max-[700px]:top-3 max-[700px]:w-auto">
          <div className="flex items-center gap-2 text-[13px] font-bold text-slate-800">
            <LayoutGrid size={16} />

            <span>منطقه فعال</span>
          </div>

          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-slate-500">
              <MapPin size={13} />
              محدوده تحت پوشش
            </span>

            <strong className="font-medium text-slate-800">
              دانشگاه تبریز
            </strong>
          </div>

          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Zap size={13} />
              پست‌های نمایش داده‌شده
            </span>

            <strong className="font-medium text-emerald-600">
              {filteredPosts.length.toLocaleString("fa-IR")} مکان
            </strong>
          </div>

          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Link2 size={13} />
              لینک‌های فعال
            </span>

            <strong className="font-medium text-blue-600">
              {linksWithPositions.length.toLocaleString("fa-IR")} اتصال
            </strong>
          </div>

          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-slate-500">
              <RefreshCw size={13} />
              وضعیت داده
            </span>

            <strong
              className={`flex items-center gap-1 font-medium ${
                isPostsError || isLinksError ? "text-rose-600" : "text-emerald-600"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isPostsError || isLinksError ? "bg-rose-500" : "bg-emerald-500"
                }`}
              />

              {isPostsError || isLinksError
                ? "خطا در دریافت داده"
                : isPostsLoading || isLinksLoading
                  ? "در حال دریافت..."
                  : isPostsFetching || isLinksFetching
                    ? "در حال بروزرسانی..."
                    : "داده زنده"}
            </strong>
          </div>
        </div>

        {showAll && (
          <aside className="absolute bottom-6 left-5 top-5 z-[1001] w-[360px] max-w-[calc(100%-40px)] overflow-y-auto rounded-[14px] border border-slate-200 bg-white/95 p-3 shadow-[0_12px_32px_rgba(15,23,42,0.14)] backdrop-blur-xl max-[700px]:bottom-[190px] max-[700px]:left-3 max-[700px]:top-3 max-[700px]:w-[calc(100%-24px)]">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <div className="font-bold text-[13px] text-slate-800">
                  اطلاعات همه مکان‌ها
                </div>

                <div className="mt-1 text-[10px] text-slate-400">
                  {filteredPosts.length.toLocaleString("fa-IR")} پست بر اساس
                  فیلتر فعلی
                </div>
              </div>

              <button
                type="button"
                onClick={closeShowAll}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                ×
              </button>
            </div>

            <div className="space-y-2">
              {filteredPosts.map((post) => (
                <div
                  key={post.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-800">
                      {post.name}
                    </span>

                    <span
                      className={`h-2 w-2 rounded-full ${
                        post.status === "online"
                          ? "bg-emerald-500"
                          : post.status === "offline"
                            ? "bg-rose-500"
                            : "bg-slate-400"
                      }`}
                    />
                  </div>

                  {post.feeders.map((feeder, index) => (
                    <div key={`${post.id}-${index}`} className="mt-2">
                      <div className="mb-1 text-[9px] text-slate-400">
                        {String(
                          firstValue(feeder, ["name", "title"]) ??
                            `فیدر ${index + 1}`,
                        )}
                      </div>

                      <MetricRow
                        feeder={feeder}
                        selectedMetrics={selectedMetrics}
                        metrics={metrics}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </aside>
        )}

        <button
          type="button"
          onClick={refresh}
          title={`آخرین بروزرسانی: ${new Date(lastRefresh).toLocaleTimeString(
            "fa-IR",
          )}`}
          className="absolute left-[78px] bottom-6 z-[1000] flex h-[46px] w-[46px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-[0_12px_32px_rgba(15,23,42,0.14)] backdrop-blur-xl transition hover:bg-slate-50"
          aria-label="بروزرسانی داده"
        >
          <RefreshCw size={16} />
        </button>
        </div>
      </div>
    </div>
  );
};

export default UniversityMonitoringMap;
