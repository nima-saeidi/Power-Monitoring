import type { ReactNode } from "react";
import {
  ArrowDownUp,
  BatteryCharging,
  Building2,
  Cable,
  Network,
  Wifi,
  WifiOff,
  Zap,
} from "lucide-react";
import type { IDashboardSummary } from "../../hooks/interface";
import { formatNumber, percentOf } from "../../utils/format";
import { TONE_CLASS, type Tone } from "../../utils/status";
import { ProgressBar, SegmentedBar } from "../ui/ProgressBar";
import { Skeleton } from "../ui/States";

interface KpiCardProps {
  label: string;
  value: string;
  unit?: string;
  icon: ReactNode;
  tone: Tone;
  indicator: ReactNode;
  caption: ReactNode;
}

function KpiCard({ label, value, unit, icon, tone, indicator, caption }: KpiCardProps) {
  const t = TONE_CLASS[tone];
  return (
    <div className="flex min-w-0 flex-col rounded-2xl border border-secondary-200/70 bg-white p-4 shadow-[0_1px_2px_rgba(29,41,92,0.04)]">
      <div className="flex items-center gap-2.5">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${t.soft} ${t.text}`}>
          {icon}
        </span>
        <p className="truncate text-xs font-medium text-secondary-700">{label}</p>
      </div>
      <p className="mt-3 flex items-baseline gap-1.5">
        <span className="text-2xl font-bold tabular-nums tracking-tight text-secondary-900" dir="ltr">
          {value}
        </span>
        {unit && <span className="text-xs font-medium text-secondary-500">{unit}</span>}
      </p>
      <div className="mt-3">{indicator}</div>
      <p className="mt-2 truncate text-[11px] text-secondary-600">{caption}</p>
    </div>
  );
}

function KpiSkeleton() {
  return (
    <div className="rounded-2xl border border-secondary-200/70 bg-white p-4">
      <div className="flex items-center gap-2.5">
        <Skeleton className="h-9 w-9 rounded-xl" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="mt-4 h-7 w-20" />
      <Skeleton className="mt-4 h-1.5 w-full" />
      <Skeleton className="mt-2.5 h-3 w-28" />
    </div>
  );
}

const GRID = "grid grid-cols-2 gap-3 md:grid-cols-4 2xl:grid-cols-8";

export default function KpiGrid({ summary }: { summary?: IDashboardSummary }) {
  if (!summary) {
    return (
      <div className={GRID}>
        {Array.from({ length: 8 }, (_, i) => (
          <KpiSkeleton key={i} />
        ))}
      </div>
    );
  }

  const { posts, feeders, links, power } = summary;
  const onlinePct = percentOf(feeders.online, feeders.total);
  const offlinePct = percentOf(feeders.offline, feeders.total);
  const linksNormalPct = percentOf(links.load_status.normal, links.total);
  const productionShare = percentOf(power.production_kw, power.consumption_kw);
  const net = power.net_kw;

  return (
    <div className={GRID}>
      <KpiCard
        label="پست‌ها"
        value={formatNumber(posts.total, 0)}
        unit="پست"
        icon={<Building2 size={18} />}
        tone="neutral"
        indicator={
          <SegmentedBar
            label="ترکیب پست‌ها"
            segments={[
              { label: "مصرفی", value: posts.consumer, tone: "primary" },
              { label: "تولیدی", value: posts.producer, tone: "teal" },
            ]}
          />
        }
        caption={`${formatNumber(posts.consumer, 0)} مصرفی · ${formatNumber(posts.producer, 0)} تولیدی`}
      />
      <KpiCard
        label="فیدرها"
        value={formatNumber(feeders.total, 0)}
        unit="فیدر"
        icon={<Cable size={18} />}
        tone="primary"
        indicator={<ProgressBar value={percentOf(feeders.active, feeders.total)} tone="primary" label="فیدرهای فعال" />}
        caption={`${formatNumber(feeders.active, 0)} فیدر فعال در سامانه`}
      />
      <KpiCard
        label="فیدرهای آنلاین"
        value={formatNumber(feeders.online, 0)}
        unit={`از ${formatNumber(feeders.total, 0)}`}
        icon={<Wifi size={18} />}
        tone="normal"
        indicator={<ProgressBar value={onlinePct} tone="normal" label="درصد فیدرهای آنلاین" />}
        caption={`${formatNumber(onlinePct, 0)}٪ فیدرها متصل هستند`}
      />
      <KpiCard
        label="فیدرهای آفلاین"
        value={formatNumber(feeders.offline, 0)}
        unit={`از ${formatNumber(feeders.total, 0)}`}
        icon={<WifiOff size={18} />}
        tone="neutral"
        indicator={<ProgressBar value={offlinePct} tone="neutral" label="درصد فیدرهای آفلاین" />}
        caption={feeders.offline > 0 ? `${formatNumber(offlinePct, 0)}٪ بدون ارتباط` : "همه فیدرها متصل هستند"}
      />
      <KpiCard
        label="لینک‌ها"
        value={formatNumber(links.total, 0)}
        unit="لینک"
        icon={<Network size={18} />}
        tone="primary"
        indicator={<ProgressBar value={linksNormalPct} tone="normal" label="لینک‌های با بار عادی" />}
        caption={`${formatNumber(links.load_status.normal, 0)} لینک با بار عادی`}
      />
      <KpiCard
        label="توان اکتیو مصرفی"
        value={formatNumber(power.consumption_kw, 1)}
        unit="kW"
        icon={<Zap size={18} />}
        tone="primary"
        indicator={
          <ProgressBar
            value={percentOf(power.feeders_reporting, feeders.total)}
            tone="primary"
            label="پوشش فیدرهای گزارش‌دهنده"
          />
        }
        caption={`راکتیو: ${formatNumber(power.consumption_kW, 1)} kW`}
      />
      <KpiCard
        label="توان اکتیو تولیدی"
        value={formatNumber(power.production_kw, 1)}
        unit="kW"
        icon={<BatteryCharging size={18} />}
        tone="teal"
        indicator={<ProgressBar value={productionShare} tone="teal" label="نسبت تولید به مصرف" />}
        caption={`${formatNumber(productionShare, 0)}٪ مصرف را پوشش می‌دهد`}
      />
      <KpiCard
        label="توان خالص"
        value={formatNumber(net, 1)}
        unit="kW"
        icon={<ArrowDownUp size={18} />}
        tone="violet"
        indicator={
          <SegmentedBar
            label="تراز توان"
            segments={[
              { label: "تولید", value: power.production_kw, tone: "teal" },
              { label: "برداشت خالص", value: Math.max(net, 0), tone: "violet" },
            ]}
          />
        }
        caption={net > 0 ? "برداشت خالص از شبکه بالادست" : net < 0 ? "تولید مازاد بر مصرف" : "تراز صفر"}
      />
    </div>
  );
}
