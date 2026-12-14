import { Activity, Radio } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import type { IDashboardSummary } from "../../hooks/interface";
import { formatNumber, percentOf } from "../../utils/format";
import { COLORS } from "../../utils/status";
import Panel from "../ui/Panel";
import { ProgressBar } from "../ui/ProgressBar";
import { Skeleton } from "../ui/States";

interface ComparisonRow {
  label: string;
  value: number;
  color: string;
}

function ComparisonGroup({ title, unit, rows }: { title: string; unit: string; rows: ComparisonRow[] }) {
  const max = Math.max(...rows.map((r) => Math.abs(r.value)), 0);
  return (
    <div>
      <div className="mb-2.5 flex items-baseline justify-between">
        <p className="text-xs font-semibold text-secondary-800">{title}</p>
        <p className="text-[11px] text-secondary-500" dir="ltr">
          {unit}
        </p>
      </div>
      <div className="space-y-2.5">
        {rows.map((row) => {
          const width = max > 0 ? (Math.abs(row.value) / max) * 100 : 0;
          return (
            <div key={row.label} className="grid grid-cols-[64px_1fr_72px] items-center gap-3 text-xs">
              <span className="text-secondary-600">{row.label}</span>
              <div className="h-6 overflow-hidden rounded-md bg-secondary-100/70">
                <div
                  className="h-full rounded-md transition-[width] duration-500"
                  style={{ width: `${width}%`, backgroundColor: row.color }}
                />
              </div>
              <span className="text-left font-bold tabular-nums text-secondary-900" dir="ltr">
                {formatNumber(row.value, 1)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CoverageGauge({ coverage, netKw }: { coverage: number | null; netKw: number }) {
  const filled = coverage === null ? 0 : Math.min(coverage, 100);
  const data = [
    { key: "covered", value: filled, color: COLORS.producer },
    { key: "rest", value: 100 - filled, color: COLORS.track },
  ];

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[120px] w-full max-w-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              cy="100%"
              startAngle={180}
              endAngle={0}
              innerRadius="140%"
              outerRadius="190%"
              stroke="none"
              isAnimationActive={false}
            >
              {data.map((d) => (
                <Cell key={d.key} fill={d.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <span className="text-[11px] text-secondary-600">توان خالص</span>
          <span className="text-2xl font-bold tabular-nums text-secondary-900" dir="ltr">
            {formatNumber(netKw, 1)} <span className="text-xs font-medium text-secondary-500">kW</span>
          </span>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-secondary-600">
        تولید محلی{" "}
        <span className="font-bold text-teal-700" dir="ltr">
          {formatNumber(coverage, 0)}%
        </span>{" "}
        از مصرف را پوشش می‌دهد
      </p>
      <p className="mt-1 text-center text-[11px] text-secondary-500">
        {netKw > 0 ? "مازاد مصرف از شبکه بالادست تأمین می‌شود" : netKw < 0 ? "تولید بیش از مصرف است" : "مصرف و تولید برابرند"}
      </p>
    </div>
  );
}

function MiniStat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="rounded-xl bg-secondary-100/60 px-3.5 py-3">
      <p className="text-[11px] text-secondary-600">{label}</p>
      <p className="mt-1 flex items-baseline gap-1">
        <span className="text-base font-bold tabular-nums text-secondary-900" dir="ltr">
          {value}
        </span>
        <span className="text-[11px] text-secondary-500">{unit}</span>
      </p>
    </div>
  );
}

export default function PowerAnalytics({ summary }: { summary?: IDashboardSummary }) {
  if (!summary) {
    return (
      <Panel title="تراز توان شبکه" icon={<Activity size={18} />}>
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
          <Skeleton className="h-48" />
        </div>
      </Panel>
    );
  }

  const { power, feeders } = summary;
  const coverage = percentOf(power.production_kw, power.consumption_kw);
  const reportingPct = percentOf(power.feeders_reporting, feeders.total);

  return (
    <Panel
      title="تراز توان شبکه"
      subtitle="مقادیر تجمیعی سامانه بر اساس فیدرهای گزارش‌دهنده"
      icon={<Activity size={18} />}
      className="h-full"
    >
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <ComparisonGroup
            title="توان اکتیو"
            unit="kW"
            rows={[
              { label: "مصرف", value: power.consumption_kw, color: COLORS.consumer },
              { label: "تولید", value: power.production_kw, color: COLORS.producer },
              { label: "خالص", value: power.net_kw, color: COLORS.voltage },
            ]}
          />
          <ComparisonGroup
            title="توان ری راکتیو"
            unit="kW"
            rows={[
              { label: "مصرف", value: power.consumption_kW, color: COLORS.consumer },
              { label: "تولید", value: power.production_kW, color: COLORS.producer },
            ]}
          />
        </div>

        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-secondary-200/70 p-4">
          <CoverageGauge coverage={coverage} netKw={power.net_kw} />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MiniStat label="توان ری راکتیو مصرفی" value={formatNumber(power.consumption_kW, 1)} unit="kW" />
        <MiniStat label="توان ری راکتیو تولیدی" value={formatNumber(power.production_kW, 1)} unit="kW" />
        <div className="rounded-xl bg-secondary-100/60 px-3.5 py-3">
          <p className="flex items-center gap-1.5 text-[11px] text-secondary-600">
            <Radio size={12} /> فیدرهای گزارش‌دهنده
          </p>
          <p className="mt-1 flex items-baseline gap-1">
            <span className="text-base font-bold tabular-nums text-secondary-900">
              {formatNumber(power.feeders_reporting, 0)}
            </span>
            <span className="text-[11px] text-secondary-500">از {formatNumber(feeders.total, 0)}</span>
          </p>
          <ProgressBar value={reportingPct} tone="primary" label="پوشش گزارش‌دهی" className="mt-2 h-1" />
        </div>
      </div>
    </Panel>
  );
}
