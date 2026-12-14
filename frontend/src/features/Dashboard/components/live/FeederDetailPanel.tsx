import type { ReactNode } from "react";
import { Clock, MapPin } from "lucide-react";
import type { IDashboardSummary, ILiveFeeder } from "../../hooks/interface";
import { formatDateTime, formatNumber, isNum, percentOf } from "../../utils/format";
import { getLoadStatus } from "../../utils/live";
import { LOAD_STATUS_COLOR, LOAD_STATUS_TONE } from "../../utils/status";
import { ProgressBar } from "../ui/ProgressBar";
import { NoDataTag, OnlineBadge, StaleTag } from "../ui/StatusBadges";

function Measure({ label, value, unit, hint }: { label: string; value: string; unit?: string; hint?: ReactNode }) {
  return (
    <div className="rounded-xl border border-secondary-200/70 bg-white px-3.5 py-3">
      <p className="text-[11px] text-secondary-600">{label}</p>
      <p className="mt-1 flex items-baseline gap-1">
        <span className="text-lg font-bold tabular-nums text-secondary-900" dir="ltr">
          {value}
        </span>
        {unit && value !== "—" && <span className="text-[11px] text-secondary-500">{unit}</span>}
      </p>
      {hint && <div className="mt-2">{hint}</div>}
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-xs">
      <dt className="text-secondary-600">{label}</dt>
      <dd className="text-left font-medium text-secondary-900">{children}</dd>
    </div>
  );
}

interface Props {
  feeder: ILiveFeeder;
  thresholds?: IDashboardSummary["thresholds"];
}

export default function FeederDetailPanel({ feeder, thresholds }: Props) {
  const latest = feeder.latest;
  const status = latest?.load_status ?? getLoadStatus(feeder);
  const loadPercent = latest?.load_percent;
  const currentOfMax = percentOf(latest?.current, feeder.max_current);

  return (
    <div className="grid gap-4 bg-secondary-100/40 p-4 lg:grid-cols-[1fr_280px]">
      <div className="space-y-3">
        {latest?.stale && (
          <p className="rounded-lg bg-orange-50 px-3 py-2 text-xs font-medium text-orange-700">
            این اندازه‌گیری قدیمی است و ممکن است وضعیت فعلی فیدر را نشان ندهد.
          </p>
        )}

        {!latest ? (
          <div className="flex items-center gap-2 rounded-xl border border-dashed border-secondary-300 bg-white px-4 py-6 text-sm text-secondary-600">
            <NoDataTag /> هیچ اندازه‌گیری‌ای برای این فیدر ثبت نشده است.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            <Measure label="توان اکتیو" value={formatNumber(latest.active_power)} unit="kW" />
            <Measure label="توان ری راکتیو" value={formatNumber(latest.reactive_power)} unit="kW" />
            <Measure label="ولتاژ" value={formatNumber(latest.voltage)} unit="V" />
            <Measure
              label="جریان"
              value={formatNumber(latest.current)}
              unit="A"
              hint={
                currentOfMax !== null ? (
                  <ProgressBar
                    value={currentOfMax}
                    tone={LOAD_STATUS_TONE[status]}
                    label="جریان نسبت به حداکثر مجاز"
                    muted={latest.stale}
                    className="h-1"
                  />
                ) : undefined
              }
            />
            <Measure label="حداکثر جریان مجاز" value={formatNumber(feeder.max_current)} unit="A" />
            <Measure label="ضریب توان" value={formatNumber(latest.power_factor, 3)} />
          </div>
        )}

        <div className="rounded-xl border border-secondary-200/70 bg-white px-4 py-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-secondary-800">درصد بار</span>
            <span className="font-bold tabular-nums text-secondary-900" dir="ltr">
              {isNum(loadPercent) ? `${formatNumber(loadPercent, 1)}%` : "—"}
            </span>
          </div>
          <div className="relative mt-2.5">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary-100" dir="ltr">
              {isNum(loadPercent) && (
                <div
                  className="h-full rounded-full transition-[width] duration-500"
                  style={{
                    width: `${Math.min(Math.max(loadPercent, 0), 100)}%`,
                    backgroundColor: LOAD_STATUS_COLOR[status],
                    opacity: latest?.stale ? 0.4 : 1,
                  }}
                />
              )}
            </div>
            {thresholds &&
              [thresholds.warning_percent, thresholds.critical_percent].map((t) => (
                <span
                  key={t}
                  aria-hidden
                  className="absolute -top-0.5 h-3.5 w-px bg-secondary-700"
                  style={{ left: `${Math.min(Math.max(t, 0), 100)}%` }}
                />
              ))}
          </div>
          {thresholds && (
            <p className="mt-2 text-[11px] text-secondary-500">
              نشانگرها: هشدار {thresholds.warning_percent}٪ و بحرانی {thresholds.critical_percent}٪
            </p>
          )}
        </div>
      </div>

      <dl className="divide-y divide-secondary-200/70 rounded-xl border border-secondary-200/70 bg-white px-4 py-1">
        <InfoRow label="وضعیت اتصال">
          <OnlineBadge isOnline={feeder.is_online} />
        </InfoRow>
        <InfoRow label="فعال در سامانه">{feeder.is_active ? "بله" : "خیر"}</InfoRow>
        <InfoRow label="پست">{feeder.post_name ?? "—"}</InfoRow>
        <InfoRow label="شناسه فیدر / پست">
          <span dir="ltr" className="tabular-nums">
            #{feeder.feeder_id} / #{feeder.post_id}
          </span>
        </InfoRow>
        <InfoRow label="موقعیت">
          {isNum(feeder.latitude) && isNum(feeder.longitude) ? (
            <span className="inline-flex items-center gap-1 tabular-nums" dir="ltr">
              <MapPin size={12} />
              {formatNumber(feeder.latitude, 5)}, {formatNumber(feeder.longitude, 5)}
            </span>
          ) : (
            "—"
          )}
        </InfoRow>
        <InfoRow label="زمان اندازه‌گیری">
          <span className="inline-flex items-center gap-1.5">
            <Clock size={12} className="text-secondary-500" />
            <span className="tabular-nums">{formatDateTime(latest?.timestamp)}</span>
            {latest?.stale && <StaleTag />}
          </span>
        </InfoRow>
      </dl>
    </div>
  );
}
