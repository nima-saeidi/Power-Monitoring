import { useMemo } from "react";

import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

import type { ReportChartSeries } from "../services/interface";

const toRows = (raw: unknown): unknown => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return raw;
  const doc = raw as Record<string, unknown>;

  if (Array.isArray(doc.points)) return doc.points;

  if (doc.series && typeof doc.series === "object") {
    const rows = new Map<string, Record<string, unknown>>();
    for (const [field, points] of Object.entries(doc.series as Record<string, unknown>)) {
      if (!Array.isArray(points)) continue;
      for (const point of points as { timestamp?: string; value?: number }[]) {
        if (!point?.timestamp) continue;
        const row = rows.get(point.timestamp) ?? { timestamp: point.timestamp };
        row[field] = point.value;
        rows.set(point.timestamp, row);
      }
    }
    return [...rows.values()].sort((a, b) => String(a.timestamp).localeCompare(String(b.timestamp)));
  }
  return raw;
};

const NON_VALUE_KEYS = new Set(["feeder_id", "post_id", "samples", "history_days"]);

const formatX = (value: unknown): string | number => {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleString("fa-IR", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
    }
  }
  return typeof value === "string" || typeof value === "number" ? value : String(value ?? "");
};

const normalizeSeries = (input: unknown): ReportChartSeries[] => {
  const raw = toRows(input);
  let arr: unknown[];

  if (typeof raw === "string") {
    try {
      arr = JSON.parse(raw);
    } catch {
      return [];
    }
  } else if (Array.isArray(raw)) {
    arr = raw;
  } else if (raw && typeof raw === "object") {
    arr = [raw];
  } else {
    return [];
  }

  if (!arr.length || typeof arr[0] !== "object" || arr[0] === null) {
    return [];
  }

  const first = arr[0] as Record<string, unknown>;
  const keys = Object.keys(first);

  const xKey =
    ["time", "timestamp", "dt", "label", "name", "x", "feeder_id"].find((k) => k in first) ??
    keys[0];

  const numericKeys = keys.filter(
    (k) => k !== xKey && !NON_VALUE_KEYS.has(k) && typeof first[k] === "number",
  );

  if (!numericKeys.length) {
    return [];
  }

  return numericKeys.map((key) => ({
    name: String(key),
    data: arr.map((item) => {
      const row = item as Record<string, unknown>;
      return {
        x: formatX(row[xKey]),
        y: typeof row[key] === "number" ? row[key] : 0,
      };
    }),
  }));
};

interface ReportChartProps {
  data: unknown;
  title: string;
  height?: number;
  className?: string;
}

export default function ReportChart({
  data,
  title,
  height = 320,
  className = "",
}: ReportChartProps) {
  const series = useMemo(() => normalizeSeries(data), [data]);
  const hasData = series.length > 0 && series[0].data.length > 0;

  const options: ApexOptions = useMemo(
    () => ({
      chart: {
        type: "line",
        height,
        toolbar: { show: false },
        fontFamily: "inherit",
      },
      colors: ["#465FFF", "#9CB9FF", "#22C55E", "#F59E0B", "#EF4444"],
      stroke: { curve: "straight", width: 2 },
      markers: { size: 4, hover: { size: 7 } },
      grid: {
        borderColor: "#e5e7eb",
        xaxis: { lines: { show: true } },
        yaxis: { lines: { show: true } },
      },
      dataLabels: { enabled: false },
      tooltip: {
        enabled: true,
        x: { format: "dd MMM yyyy, HH:mm" },
      },
      xaxis: {
        type: "category",
        labels: { show: true, rotate: -45 },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        labels: { style: { colors: "#6B7280", fontSize: "12px" } },
        title: { text: "" },
        min: 0,
      },
      legend: { show: series.length > 1, position: "top" },
      fill: { opacity: 0.9 },
    }),
    [series.length, height],
  );

  return (
    <div className={`overflow-x-auto border border-gray-200 rounded-xl bg-white p-4 ${className}`}>
      <h3 className="mb-3 text-sm font-semibold text-gray-900">{title}</h3>
      {!hasData ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
          نمایش داده‌ای برای بازه‌ی انتخاب‌شده وجود ندارد
        </div>
      ) : (
        <div id="reportChart" className="min-w-[600px]">
          <Chart options={options} series={series} type="line" height={height} />
        </div>
      )}
    </div>
  );
}
