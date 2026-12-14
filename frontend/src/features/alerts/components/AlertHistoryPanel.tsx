import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useShallow } from "zustand/react/shallow";
import { History } from "lucide-react";
import { DateTool } from "@/core/utils/date";
import { isVisibleInHistory, useAlertStore } from "../store/alertStore";
import { useAlertPreferences } from "../store/preferencesStore";
import type { AlertItem, AlertSeverity } from "../types";
import { alertTarget, SEVERITY_LABEL, SOURCE_LABEL } from "../presentation";
import { SeverityIcon } from "./SeverityIcon";

type SeverityFilter = "all" | AlertSeverity;
type SourceFilter = "all" | AlertItem["kind"];
type DateFilter = "hour" | "today" | "all";

const chip = (active: boolean) =>
  `whitespace-nowrap rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
    active ? "bg-white text-primary shadow-sm ring-1 ring-gray-200" : "text-gray-600 hover:text-gray-900"
  }`;

const Select = <T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) => (
  <select
    aria-label={label}
    value={value}
    onChange={(e) => onChange(e.target.value as T)}
    className="h-7 rounded-lg border border-gray-200 bg-white px-1.5 text-[11px] text-gray-700 outline-none focus:border-primary"
  >
    {options.map((o) => (
      <option key={o.value} value={o.value}>
        {o.label}
      </option>
    ))}
  </select>
);

export default function AlertHistoryPanel({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const historyEnabled = useAlertPreferences((s) => s.history);
  const { history, markRead, markAllRead, clearHistory } = useAlertStore(
    useShallow((s) => ({ history: s.history, markRead: s.markRead, markAllRead: s.markAllRead, clearHistory: s.clearHistory })),
  );
  const [severity, setSeverity] = useState<SeverityFilter>("all");
  const [source, setSource] = useState<SourceFilter>("all");
  const [date, setDate] = useState<DateFilter>("all");

  const items = useMemo(() => {
    const now = Date.now();
    const startOfDay = DateTool().startOf("day").valueOf();
    return history.filter(
      (a) =>
        isVisibleInHistory(a) &&
        (severity === "all" || a.severity === severity) &&
        (source === "all" || a.kind === source) &&
        (date === "all" || (date === "hour" ? a.receivedAt >= now - 3_600_000 : a.receivedAt >= startOfDay)),
    );
  }, [history, severity, source, date]);

  const open = (a: AlertItem) => {
    markRead(a.id);
    const t = alertTarget(a);
    if (!t) return;
    onNavigate?.();
    if ("internal" in t) navigate(t.internal);
    else window.open(t.external, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="space-y-2 border-b border-gray-100 px-4 py-2">
        <div className="flex gap-1 overflow-x-auto rounded-xl bg-gray-100/70 p-1" role="radiogroup" aria-label="شدت">
          {(["all", "critical", "error", "warning", "info", "success"] as SeverityFilter[]).map((v) => (
            <button key={v} type="button" role="radio" aria-checked={severity === v} onClick={() => setSeverity(v)} className={chip(severity === v)}>
              {v === "all" ? "همه" : SEVERITY_LABEL[v]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select<SourceFilter>
            label="منبع"
            value={source}
            onChange={setSource}
            options={[{ value: "all", label: "همه منابع" }, ...(Object.keys(SOURCE_LABEL) as AlertItem["kind"][]).map((k) => ({ value: k, label: SOURCE_LABEL[k] }))]}
          />
          <Select<DateFilter>
            label="بازه زمانی"
            value={date}
            onChange={setDate}
            options={[
              { value: "all", label: "کل این نشست" },
              { value: "today", label: "امروز" },
              { value: "hour", label: "یک ساعت اخیر" },
            ]}
          />
          <div className="ms-auto flex items-center gap-2 text-[11px]">
            <button type="button" onClick={markAllRead} className="font-semibold text-primary hover:underline">
              همه خوانده شد
            </button>
            <button type="button" onClick={clearHistory} className="font-semibold text-gray-500 hover:text-red-600">
              پاک کردن
            </button>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {!historyEnabled && (
          <p className="px-4 py-2 text-[11px] text-orange-600">ثبت تاریخچه در تنظیمات اعلان غیرفعال است.</p>
        )}
        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-8 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-500">
              <History size={18} />
            </span>
            <p className="text-xs text-gray-600">رویدادی در این نشست ثبت نشده است</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {items.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => open(a)}
                  className={`flex w-full gap-3 px-4 py-3 text-right transition hover:bg-gray-50 ${a.read ? "" : "bg-sky-50/40"}`}
                >
                  <SeverityIcon severity={a.severity} size={15} className="h-8 w-8" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-2">
                      <p className={`min-w-0 flex-1 text-[13px] leading-5 ${a.read ? "font-medium text-gray-800" : "font-bold text-gray-950"}`}>{a.title}</p>
                      {!a.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sky-500" title="خوانده‌نشده" />}
                    </div>
                    {a.message && <p className="mt-0.5 line-clamp-2 text-xs text-gray-600">{a.message}</p>}
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-gray-500">
                      <span className="font-semibold">{SEVERITY_LABEL[a.severity]}</span>
                      <span>· {SOURCE_LABEL[a.kind]}</span>
                      {a.resolved && <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">رفع شده</span>}
                      <span className={`rounded px-1.5 py-0.5 ${a.persisted ? "bg-primary-50 text-primary-700" : "bg-gray-100 text-gray-600"}`}>
                        {a.persisted ? "ذخیره در سرور" : "موقت (این نشست)"}
                      </span>
                      <time dir="ltr" className="ms-auto tabular-nums">
                        {DateTool(a.occurredAt).format("HH:mm:ss")}
                      </time>
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="border-t border-gray-100 px-4 py-1.5 text-[10px] text-gray-500">
        رویدادهای تجهیزات و وضعیت بار فقط در همین نشست مرورگر نگه داشته می‌شوند و با بارگذاری مجدد پاک می‌شوند.
      </p>
    </div>
  );
}
