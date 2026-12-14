import { useMemo } from "react";
import { Loader2 } from "lucide-react";
import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

import { toPoint } from "./series";

export default function MetricChart({
  title,
  unit,
  values,
  timestamps,
  isLoading,
}: {
  title: string;
  unit: string;
  values: unknown[] | null;
  timestamps: unknown[];
  isLoading?: boolean;
}) {
  const series =
    values
      ?.map((v, i) => toPoint(v, i, timestamps))
      .filter((p) => Number.isFinite(p.y)) ?? [];
  const options: ApexOptions = useMemo(
    () => ({
      chart: {
        toolbar: { show: false },
        zoom: { enabled: false },
        fontFamily: "IRANSans, sans-serif",
      },
      stroke: { curve: "smooth", width: 2 },
      dataLabels: { enabled: false },
      xaxis: { type: "datetime" },
      yaxis: {
        labels: { formatter: (v) => Number(v).toLocaleString("fa-IR") },
      },
      tooltip: {
        x: { format: "yyyy/MM/dd HH:mm" },
        y: { formatter: (v) => `${v.toLocaleString("fa-IR")} ${unit}` },
      },
      grid: { borderColor: "#eef2f7" },
    }),
    [unit],
  );
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-bold text-slate-700">{title}</h3>
        <span className="rounded-full bg-primary-50 px-2 py-1 text-[10px] text-primary">
          {unit}
        </span>
      </div>
      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="relative flex h-[250px] flex-col items-center justify-center gap-3 overflow-hidden rounded-xl bg-slate-50"
        >
          <div className="absolute inset-x-6 bottom-8 flex h-24 items-end gap-2 opacity-60" aria-hidden>
            {[40, 65, 50, 80, 55, 70, 45, 85, 60, 75].map((h, i) => (
              <div
                key={i}
                className="flex-1 animate-pulse rounded-t-md bg-slate-200"
                style={{ height: `${h}%`, animationDelay: `${i * 90}ms` }}
              />
            ))}
          </div>
          <Loader2 size={28} className="relative animate-spin text-primary" />
          <span className="relative text-xs text-slate-500">
            در حال دریافت داده‌های نمودار...
          </span>
        </div>
      ) : series.length ? (
        <Chart
          options={options}
          series={[{ name: title, data: series }]}
          type="line"
          height={250}
        />
      ) : (
        <div className="flex h-[250px] items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-400">
          داده‌ای برای این نمودار دریافت نشد.
        </div>
      )}
    </div>
  );
}
