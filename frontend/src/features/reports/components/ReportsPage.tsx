import { useMemo, useRef, useState } from "react";
import type { MultiValue, SingleValue } from "react-select";

import { HiOutlineChartBar } from "react-icons/hi2";
import { Download, RefreshCw } from "lucide-react";

import { AddToast, Button, Select } from "@/core/components/ui";
import PageHeader from "@/core/components/common/PageHeader";
import PageLoader from "@/core/components/common/PageLoader";
import NoData from "@/core/components/common/NoData";

import {
  useActiveFeedersQuery,
  useEnergyQuery,
  useFeederChartQuery,
  useFeederForecastQuery,
} from "../services/query";
import { DATA_WINDOW } from "@/core/config/dataWindow";
import { exportTelemetryReport } from "../services/api";
import type { EnergyRecord } from "../services/interface";
import ReportChart from "./ReportChart";
import FeederRow from "./FeederRow";
import { formatValue } from "../utils/format";

type FeederOption = {
  label: string;
  value: number;
};

const RANGE_PRESETS: { label: string; start: string; stop: string }[] = [
  { label: DATA_WINDOW.label, start: DATA_WINDOW.start, stop: DATA_WINDOW.stop },
];

const WINDOW_OPTIONS: { label: string; value: string }[] = [
  { label: "۱ دقیقه", value: "1m" },
  { label: "۵ دقیقه", value: "5m" },
  { label: "۱۵ دقیقه", value: "15m" },
  { label: "۱ ساعت", value: "1h" },
];

const TABS = [
  { key: "feeders", label: "وضعیت فیدرها" },
  { key: "charts", label: "نودار و پیش‌بینی" },
  { key: "energy", label: "انرژ (kWh)" },
  { key: "export", label: "خروجی گزارش" },
] as const;

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]["key"]>("feeders");
  const [focusFeederId, setFocusFeederId] = useState<number | null>(null);
  const [selectedFeederIds, setSelectedFeederIds] = useState<number[]>([]);
  const [range, setRange] = useState({ start: DATA_WINDOW.start, stop: DATA_WINDOW.stop });
  const [windowSize, setWindowSize] = useState("5m");
  const [includeEnergy, setIncludeEnergy] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const {
    data: activeFeeders = [],
    isLoading: isFeedersLoading,
    isError: isFeedersError,
  } = useActiveFeedersQuery();

  const options = useMemo<FeederOption[]>(
    () =>
      activeFeeders.map((f) => ({
        label: f.name,
        value: f.feeder_id,
      })),
    [activeFeeders],
  );

  const focusedFeeder = activeFeeders.find((f) => f.feeder_id === focusFeederId);

  const {
    data: chartData,
    isLoading: isChartLoading,
  } = useFeederChartQuery(focusFeederId ?? 0, {
    start: range.start,
    stop: range.stop,
    window: windowSize,
  });

  const {
    data: forecastData,
    isLoading: isForecastLoading,
  } = useFeederForecastQuery(focusFeederId ?? 0, {
    hours: 24,
    history_days: 7,
  });

  const {
    data: energyRecords = [],
    isLoading: isEnergyLoading,
  } = useEnergyQuery(
    selectedFeederIds.length
      ? {
          feeder_ids: selectedFeederIds,
          start: range.start,
          stop: range.stop,
          window: "1d",
        }
      : undefined,
  );

  const handleSelectFeeder = (value: MultiValue<FeederOption> | SingleValue<FeederOption>) => {
    const arr = Array.isArray(value) ? value : value ? [value] : [];
    setSelectedFeederIds(arr.map((o) => o.value));
  };

  const applyPreset = (start: string, stop: string) => {
    setRange({ start, stop });
  };

  const handleExport = async (fmt: "excel" | "pdf") => {
    if (!selectedFeederIds.length) {
      AddToast({
        title: "انتخاب فیدر",
        description: "کمتر از یک فیدر انتخاب شده است.",
        color: "warning",
      });
      return;
    }

    setIsExporting(true);
    try {
      const blob = await exportTelemetryReport(fmt, {
        fmt,
        feeder_ids: selectedFeederIds,
        start: range.start,
        stop: range.stop,
        window: windowSize,
        include_energy: includeEnergy,
      });

      if (
        blob.type === "application/json" ||
        blob.type === "text/json" ||
        blob.size === 0
      ) {
        const text = await blob.text().catch(() => "");
        AddToast({
          title: "خطا در تولید گزارش",
          description:
            text || "سرور پاسخ فایل معتبری دریافت نشد؛ لاگ‌ها را بررسی کنید.",
          color: "danger",
        });
        return;
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `گزارش-${fmt}-${new Date().toLocaleDateString("fa-IR")}.${fmt}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      AddToast({
        title: "با موفقیت دانلود شد",
        description: `گزارش ${fmt.toUpperCase()} برای ${selectedFeederIds.length} فیدر دریافت شد.`,
        color: "success",
      });
    } catch {
      AddToast({
        title: "خطا در دانلود گزارش",
        description: "ارتباط با سرور برقرار نشد.",
        color: "danger",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const feedersErrorShownRef = useRef(false);

  if (isFeedersLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <PageLoader title="دریافت لیست فیدرها" />
      </div>
    );
  }

  if (isFeedersError && activeFeeders.length === 0) {

    if (feedersErrorShownRef.current === false) {
      feedersErrorShownRef.current = true;
      AddToast({
        title: "خطا در دریافت لیست فیدرها",
        description:
          "ارتباط با سرور برای لیست فیدرها برقرار نشد؛ بقیه بخش‌ها همچنان در دسترس هستند.",
        color: "warning",
      });
    }
  }

  if (!isFeedersError && !activeFeeders.length) {
    return (
      <NoData
        title="هنوز فیدر فعال ثبت نشده است"
        description="برای گزارش‌دهی ابتدا فیدرهایی در بخش پایش تعریف کنید."
        icon={<HiOutlineChartBar size={28} strokeWidth={1.8} />}
      />
    );
  }

  return (
    <div dir="rtl" className="w-full min-h-full p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        <PageHeader
          title="گزارشات Telemetry"
          description="نمودار، پیش‌بینی، انرژ و خروجی اکسل/پدای برای فیدرهای شبکه را در این بخش می‌توانید مشاهده و استخراج کنید."
          icon={<HiOutlineChartBar size={27} strokeWidth={1.8} />}
        />

        <div className="rounded-3xl border border-gray-100 bg-white shadow-sm p-4 sm:p-6">
          <div className="flex flex-wrap gap-4 items-start">
            <div className="min-w-0 flex-1">
              <label className="mb-1.5 block text-[11px] font-semibold text-secondary-600">
                فیدرها
              </label>
              <div className="relative">
                <Select
                  id="reports-feeder-select"
                  isClearable
                  isMultiple
                  isSearchable
                  placeholder="همه‌ی فیدرها"
                  options={options}
                  value={options.filter((o) =>
                    selectedFeederIds.includes(o.value),
                  )}
                  onChange={handleSelectFeeder}
                  containerClassName="w-full"
                />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <label className="mb-1.5 block text-[11px] font-semibold text-secondary-600">
                بازه جمع‌آوری
              </label>
              <select
                id="reports-window-select"
                className="h-10 w-full rounded-xl border border-secondary-200 bg-white px-3 pe-8 text-[13px] text-secondary-900 outline-none transition placeholder:text-secondary-400 focus:border-primary focus:ring-2 focus:ring-primary/15 appearance-none cursor-pointer"
                value={windowSize}
                onChange={(e) => setWindowSize(e.target.value)}
              >
                {WINDOW_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0 flex-1">
              <label className="mb-1.5 block text-[11px] font-semibold text-secondary-600">
                بازه‌ی زمانی
              </label>
              <div className="inline-flex flex-wrap gap-1 rounded-xl bg-secondary-100/70 p-1">
                {RANGE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyPreset(preset.start, preset.stop)}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      range.start === preset.start && range.stop === preset.stop
                        ? "bg-white text-primary shadow-sm"
                        : "text-secondary-600 hover:text-secondary-900"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <label className="mb-1.5 block text-[11px] font-semibold text-secondary-600">
                شروع
              </label>
              <input
                className="h-10 w-full rounded-xl border border-secondary-200 bg-white px-3 text-[13px] text-secondary-900 outline-none transition placeholder:text-secondary-400 focus:border-primary focus:ring-2 focus:ring-primary/15"
                dir="ltr"
                value={range.start}
                onChange={(e) => setRange({ ...range, start: e.target.value })}
                placeholder={DATA_WINDOW.start}
              />
            </div>

            <div className="min-w-0 flex-1">
              <label className="mb-1.5 block text-[11px] font-semibold text-secondary-600">
                انتها
              </label>
              <input
                className="h-10 w-full rounded-xl border border-secondary-200 bg-white px-3 text-[13px] text-secondary-900 outline-none transition placeholder:text-secondary-400 focus:border-primary focus:ring-2 focus:ring-primary/15"
                dir="ltr"
                value={range.stop}
                onChange={(e) => setRange({ ...range, stop: e.target.value })}
                placeholder={DATA_WINDOW.stop}
              />
            </div>

            <div className="min-w-0 flex-1 items-start">
              <div className="flex flex-col gap-1.5">
                <label className="mb-1.5 block text-[11px] font-semibold text-secondary-600">
                  شامل انرژ (kWh)
                </label>
                <button
                  type="button"
                  onClick={() => setIncludeEnergy(!includeEnergy)}
                  aria-pressed={includeEnergy}
                  className={`flex items-center gap-2 min-w-[72px] h-10 rounded-xl border px-3 text-[11px] font-semibold transition-all duration-200 ${
                    includeEnergy
                      ? "border-emerald-500 bg-emerald-500 text-white shadow-sm"
                      : "border-secondary-200 bg-white text-secondary-700 hover:border-primary hover:text-primary"
                  }`}
                >
                  {includeEnergy ? "بله" : "خیر"}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-6 border-b border-gray-200 pb-3 mb-6">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`-mb-[2px] border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? "border-primary text-primary"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "feeders" && (
          <div className="overflow-hidden rounded-2xl border border-gray-100">
            <div className="overflow-x-auto">
              <table className="min-w-[900px] w-full text-right text-sm">
                <thead className="bg-gray-50 text-xs font-semibold text-gray-500">
                  <tr>
                    <th className="px-5 py-4">نام فیدر</th>
                    <th className="px-5 py-4">شناسه</th>
                    <th className="px-5 py-4">پست</th>
                    <th className="px-5 py-4">IP و پورت</th>
                    <th className="px-5 py-4">نوع</th>
                    <th className="px-5 py-4">وضعیت</th>
                    <th className="px-5 py-4">آخرین مقدار</th>
                    <th className="px-5 py-4">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {activeFeeders.map((feeder) => (
                    <FeederRow
                      feeder={feeder}
                      onShowChart={(id) => {
                        setFocusFeederId(id);
                        setActiveTab("charts");
                      }}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "charts" && (
          <div className="space-y-6">
            {!focusFeederId && (
              <div className="rounded-3xl border border-gray-100 bg-gray-50 p-6 text-center">
                <h3 className="text-base font-medium text-gray-900">
                  یک فیدر را از جدول وضعیت انتخاب کنید
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  در تب «وضعیت فیدرها» دکمه‌ی نمایش نودار و پیش‌بینی فیدر مورد نظر را بزنید.
                </p>
              </div>
            )}

            {focusFeederId && (
              <>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-gray-900">
                    فیدر: {focusedFeeder?.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setFocusFeederId(null)}
                    className="text-xs border border-gray-200 rounded-lg px-2.5 py-1 text-gray-600 hover:bg-gray-100"
                  >
                    تغییر فیدر
                  </button>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <ReportChart
                    data={chartData}
                    title="نودار تاریخی (telemetry/chart)"
                  />
                  <ReportChart
                    data={forecastData}
                    title="پیش‌بینی توان (telemetry/forecast)"
                  />
                </div>

                <div className="rounded-3xl border border-gray-100 bg-white p-4 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">پارامترهای پیش‌بینی</h3>
                      <p className="mt-1 text-xs text-gray-500">
                        پیش‌بینی ۲۴ ساعت آینده بر اساس ۷ روز گذشته ارائه شده است.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">
                        به‌روزرسانی خودکار هر ۳۰ ثانیه
                      </span>
                      <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="flex-shrink-0 inline-flex items-center gap-1.5 text-xs border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:pointer-events-none"
                        disabled={isChartLoading || isForecastLoading}
                      >
                        <RefreshCw size={14} />
                        بارگذاری مجدد
                      </button>
                    </div>
                  </div>
                  {(isChartLoading || isForecastLoading) && (
                    <PageLoader compact title="در حال دریافت داده‌ها" />
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === "energy" && (
          <div className="rounded-3xl border border-gray-100 bg-white shadow-sm overflow-hidden">
            {isEnergyLoading && <PageLoader compact title="دریافت داده‌های انرژ" />}
            {!isEnergyLoading && energyRecords.length === 0 && (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl bg-gray-50 text-center p-6">
                <h3 className="text-base font-medium text-gray-900">
                  داده‌ای برای انرژ پیدا نشد
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  فیدرها و بازه‌ی زمانی را در فیلترهای بالا انتخاب کنید.
                </p>
              </div>
            )}
            {!isEnergyLoading && energyRecords.length > 0 && (
              <div className="overflow-x-auto">
                <table className="min-w-full w-full text-right text-sm">
                  <thead className="bg-gray-50 text-xs font-semibold text-gray-500">
                    <tr>
                      {(energyRecords.length > 0 ? Object.keys(energyRecords[0] as unknown as Record<string, unknown>) : []).map((key) => (
                        <th key={key} className="px-5 py-4">
                          {String(key).replace(/_/g, " ").toUpperCase()}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {energyRecords.map((record: EnergyRecord, i: number) => {
                      const recordValues = Object.values(record as unknown as Record<string, unknown>);
                      return (
                        <tr key={i} className="transition-colors hover:bg-gray-50/70">
                          {recordValues.map((value, j) => (
                            <td key={j} className="px-5 py-4 text-gray-700" dir="ltr">
                              {formatValue(value)}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "export" && (
          <div className="rounded-3xl border border-gray-100 bg-white shadow-sm p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h3 className="text-base font-semibold text-gray-900">
                  استخراج گزارش اکسل/پدای
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  گزارش برای {selectedFeederIds.length || "همه"} فیدر انتخاب‌شده و
                  بازه‌ی {range.start} تا {range.stop} تولید می‌شود.
                </p>
              </div>
              <div className="flex gap-3 sm:flex-wrap">
                <Button
                  onClick={() => void handleExport("excel")}
                  isLoading={isExporting}
                  startContent={<Download size={18} />}
                  isDisabled={!selectedFeederIds.length}
                >
                  خروجی اکسل (Excel)
                </Button>
                <Button
                  onClick={() => void handleExport("pdf")}
                  isLoading={isExporting}
                  startContent={<Download size={18} />}
                  variant="light"
                  isDisabled={!selectedFeederIds.length}
                >
                  خروجی پدی (PDF)
                </Button>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">
                تنظیمات گزارش
              </h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>
                  <span className="font-medium">فیدرها:</span>{" "}
                  {selectedFeederIds.length
                    ? selectedFeederIds
                        .map((id) => {
                          const f = activeFeeders.find((x) => x.feeder_id === id);
                          return f ? f.name : String(id);
                        })
                        .join("، ")
                    : "همه‌ی فیدرهای فعال"}
                </li>
                <li>
                  <span className="font-medium">بازه‌ی زمانی:</span>{" "}
                  {range.start} تا {range.stop}
                </li>
                <li>
                  <span className="font-medium">بازه جمع‌آوری:</span>{" "}
                  {windowSize}
                </li>
                <li>
                  <span className="font-medium">ضمیمه کردن خلاصه انرژ:</span>{" "}
                  {includeEnergy ? "بله" : "خیر"}
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
