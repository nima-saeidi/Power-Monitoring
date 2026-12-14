import { Cable, Gauge, Network } from "lucide-react";
import type { IDashboardSummary, ILoadStatusCount } from "../../hooks/interface";
import { formatNumber, percentOf } from "../../utils/format";
import { COLORS, LOAD_STATUS_COLOR, LOAD_STATUS_LABEL, LOAD_STATUSES } from "../../utils/status";
import Panel from "../ui/Panel";
import { ProgressBar } from "../ui/ProgressBar";
import { Skeleton } from "../ui/States";
import { StatusPill } from "../ui/StatusBadges";
import StatusDonut from "../ui/StatusDonut";

const toSegments = (counts: ILoadStatusCount) =>
  LOAD_STATUSES.map((status) => ({
    key: status,
    label: LOAD_STATUS_LABEL[status],
    value: counts[status] ?? 0,
    color: LOAD_STATUS_COLOR[status],
  }));

const verdict = (counts: ILoadStatusCount) => {
  if (counts.critical > 0) return <StatusPill tone="critical">وضعیت بحرانی</StatusPill>;
  if (counts.warning > 0) return <StatusPill tone="warning">نیازمند توجه</StatusPill>;
  if (counts.normal > 0 && counts.unknown === 0) return <StatusPill tone="normal">پایدار</StatusPill>;
  return <StatusPill tone="neutral">نامشخص</StatusPill>;
};

function ThresholdScale({ warning, critical }: { warning: number; critical: number }) {
  const w = Math.min(Math.max(warning, 0), 100);
  const c = Math.min(Math.max(critical, w), 100);
  const zones = [
    { key: "normal", width: w, color: COLORS.normal, label: `عادی < ${w}%` },
    { key: "warning", width: c - w, color: COLORS.warning, label: `هشدار ${w}–${c}%` },
    { key: "critical", width: 100 - c, color: COLORS.critical, label: `بحرانی ≥ ${c}%` },
  ];

  return (
    <div>
      <div className="flex h-2.5 w-full overflow-hidden rounded-full" dir="ltr">
        {zones.map((z) => (
          <div key={z.key} style={{ width: `${z.width}%`, backgroundColor: z.color }} />
        ))}
      </div>
      <div className="relative mt-1.5 h-4 text-[10px] tabular-nums text-secondary-500" dir="ltr">
        <span className="absolute left-0">0%</span>
        <span className="absolute -translate-x-1/2" style={{ left: `${w}%` }}>
          {w}%
        </span>
        <span className="absolute -translate-x-1/2" style={{ left: `${c}%` }}>
          {c}%
        </span>
        <span className="absolute right-0">100%</span>
      </div>
      <ul className="mt-3 space-y-1.5">
        {zones.map((z) => (
          <li key={z.key} className="flex items-center gap-2 text-[11px] text-secondary-700">
            <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: z.color }} />
            <span dir="rtl">{z.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function NetworkHealth({ summary }: { summary?: IDashboardSummary }) {
  if (!summary) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Panel key={i}>
            <Skeleton className="h-44" />
          </Panel>
        ))}
      </div>
    );
  }

  const { feeders, links, thresholds } = summary;
  const onlinePct = percentOf(feeders.online, feeders.total);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Panel
        title="توزیع وضعیت بار فیدرها"
        subtitle={`${formatNumber(feeders.total, 0)} فیدر`}
        icon={<Cable size={18} />}
        actions={verdict(feeders.load_status)}
      >
        <StatusDonut
          segments={toSegments(feeders.load_status)}
          centerValue={formatNumber(feeders.total, 0)}
          centerLabel="فیدر"
        />
      </Panel>

      <Panel
        title="توزیع وضعیت بار لینک‌ها"
        subtitle={`${formatNumber(links.total, 0)} لینک`}
        icon={<Network size={18} />}
        actions={verdict(links.load_status)}
      >
        <StatusDonut
          segments={toSegments(links.load_status)}
          centerValue={formatNumber(links.total, 0)}
          centerLabel="لینک"
        />
      </Panel>

      <Panel
        title="اتصال و آستانه‌های بار"
        subtitle="آستانه‌ها از تنظیمات سامانه دریافت می‌شوند"
        icon={<Gauge size={18} />}
        className="md:col-span-2 xl:col-span-1"
      >
        <div className="space-y-5">
          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-secondary-800">اتصال فیدرها</span>
              <span className="tabular-nums text-secondary-600">
                <span className="font-bold text-secondary-900">{formatNumber(feeders.online, 0)}</span> آنلاین ·{" "}
                <span className="font-bold text-secondary-900">{formatNumber(feeders.offline, 0)}</span> آفلاین
              </span>
            </div>
            <ProgressBar value={onlinePct} tone="normal" label="درصد فیدرهای آنلاین" className="h-2.5" />
            <p className="mt-1.5 text-[11px] text-secondary-500">
              {formatNumber(onlinePct, 0)}٪ فیدرها آنلاین هستند
            </p>
          </div>

          <div className="border-t border-secondary-200/70 pt-4">
            <p className="mb-3 text-xs font-semibold text-secondary-800">مقیاس بار</p>
            <ThresholdScale warning={thresholds.warning_percent} critical={thresholds.critical_percent} />
          </div>
        </div>
      </Panel>
    </div>
  );
}
