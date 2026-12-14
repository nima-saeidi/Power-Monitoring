import { useState } from "react";
import { BarChart3 } from "lucide-react";
import type { IDashboardSummary, ILiveFeeder } from "../../hooks/interface";
import { COLORS, LOAD_STATUS_COLOR, LOAD_STATUS_LABEL } from "../../utils/status";
import Panel from "../ui/Panel";
import ActivePowerChart from "./charts/ActivePowerChart";
import LoadPercentChart from "./charts/LoadPercentChart";
import VoltageCurrentChart from "./charts/VoltageCurrentChart";
import { hasMeasurement } from "../../utils/live";

type TabKey = "power" | "load" | "vi";

const TABS: { key: TabKey; label: string }[] = [
  { key: "power", label: "توان اکتیو" },
  { key: "load", label: "درصد بار" },
  { key: "vi", label: "ولتاژ و جریان" },
];

function Legend({ items }: { items: { color: string; label: string }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-4 text-[11px] text-secondary-700">
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
          {item.label}
        </span>
      ))}
      <span className="flex items-center gap-1.5 text-secondary-500">
        <span className="h-2.5 w-2.5 rounded-sm bg-secondary-400 opacity-40" />
        کم‌رنگ: اندازه‌گیری قدیمی
      </span>
    </div>
  );
}

interface Props {
  feeders: ILiveFeeder[];
  thresholds?: IDashboardSummary["thresholds"];
}

export default function FeederChartsCard({ feeders, thresholds }: Props) {
  const [tab, setTab] = useState<TabKey>("power");

  const hasData =
    tab === "power"
      ? hasMeasurement(feeders, "active_power")
      : tab === "load"
        ? hasMeasurement(feeders, "load_percent")
        : hasMeasurement(feeders, "voltage", "current");

  const legend =
    tab === "power" ? (
      <Legend
        items={[
          { color: COLORS.consumer, label: "مصرفی" },
          { color: COLORS.producer, label: "تولیدی" },
        ]}
      />
    ) : tab === "load" ? (
      <Legend
        items={(["normal", "warning", "critical"] as const).map((s) => ({
          color: LOAD_STATUS_COLOR[s],
          label: LOAD_STATUS_LABEL[s],
        }))}
      />
    ) : (
      <Legend
        items={[
          { color: COLORS.voltage, label: "ولتاژ (V)" },
          { color: COLORS.current, label: "جریان (A)" },
        ]}
      />
    );

  return (
    <Panel
      title="مقایسه لحظه‌ای فیدرها"
      subtitle={
        tab === "load" && thresholds
          ? `خطوط مرجع: هشدار ${thresholds.warning_percent}٪ · بحرانی ${thresholds.critical_percent}٪`
          : "آخرین اندازه‌گیری هر فیدر"
      }
      icon={<BarChart3 size={18} />}
      actions={
        <div role="tablist" aria-label="نوع نمودار" className="flex rounded-xl bg-secondary-100 p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                tab === t.key ? "bg-white text-primary shadow-sm" : "text-secondary-600 hover:text-secondary-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="mb-3">{legend}</div>
      <div className="h-[300px] w-full" role="tabpanel">
        {!hasData ? (
          <div className="flex h-full items-center justify-center rounded-xl bg-secondary-100/60 text-sm text-secondary-600">
            داده‌ای برای این نمودار گزارش نشده است.
          </div>
        ) : tab === "power" ? (
          <ActivePowerChart feeders={feeders} />
        ) : tab === "load" ? (
          <LoadPercentChart feeders={feeders} thresholds={thresholds} />
        ) : (
          <VoltageCurrentChart feeders={feeders} />
        )}
      </div>
    </Panel>
  );
}
