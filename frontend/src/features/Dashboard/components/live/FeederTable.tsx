import { Fragment, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ListFilter,
  Search,
  X,
} from "lucide-react";
import type { IDashboardSummary, ILiveFeeder } from "../../hooks/interface";
import { formatDateTime, formatNumber, isNum } from "../../utils/format";
import {
  filterFeeders,
  getLoadStatus,
  getRole,
  type ILiveFilters,
  type ISort,
  type SortKey,
  sortFeeders,
} from "../../utils/live";
import { LOAD_STATUS_COLOR } from "../../utils/status";
import Panel from "../ui/Panel";
import { LoadStatusBadge, NoDataTag, OnlineBadge, RoleTag, StaleTag } from "../ui/StatusBadges";
import FeederDetailPanel from "./FeederDetailPanel";

interface Column {
  key: SortKey;
  label: string;
  unit?: string;
  numeric?: boolean;
}

const COLUMNS: Column[] = [
  { key: "name", label: "نام فیدر" },
  { key: "post_name", label: "پست" },
  { key: "role", label: "نقش" },
  { key: "is_online", label: "اتصال" },
  { key: "load_status", label: "وضعیت بار" },
  { key: "active_power", label: "توان اکتیو", unit: "kW", numeric: true },
  { key: "reactive_power", label: "توان ری راکتیو", unit: "kW", numeric: true },
  { key: "voltage", label: "ولتاژ", unit: "V", numeric: true },
  { key: "current", label: "جریان", unit: "A", numeric: true },
  { key: "power_factor", label: "ضریب توان", numeric: true },
  { key: "load_percent", label: "بار", unit: "%", numeric: true },
  { key: "timestamp", label: "آخرین به‌روزرسانی" },
];

const PAGE_SIZES = [10, 25, 50];

const INITIAL_FILTERS: ILiveFilters = { search: "", role: "all", online: "all", load: "all" };

const FILTER_SELECTS: {
  key: Exclude<keyof ILiveFilters, "search">;
  label: string;
  options: { value: string; label: string }[];
}[] = [
  {
    key: "role",
    label: "نقش",
    options: [
      { value: "all", label: "همه نقش‌ها" },
      { value: "consumer", label: "مصرفی" },
      { value: "producer", label: "تولیدی" },
    ],
  },
  {
    key: "online",
    label: "اتصال",
    options: [
      { value: "all", label: "همه اتصال‌ها" },
      { value: "online", label: "آنلاین" },
      { value: "offline", label: "آفلاین" },
    ],
  },
  {
    key: "load",
    label: "وضعیت بار",
    options: [
      { value: "all", label: "همه وضعیت‌ها" },
      { value: "normal", label: "عادی" },
      { value: "warning", label: "هشدار" },
      { value: "critical", label: "بحرانی" },
    ],
  },
];

const selectClass =
  "h-10 rounded-xl border border-secondary-200 bg-white px-3 text-xs font-medium text-secondary-800 outline-none transition focus:border-primary";

function LoadCell({ feeder }: { feeder: ILiveFeeder }) {
  const value = feeder.latest?.load_percent;
  if (!isNum(value)) return <span className="text-secondary-400">—</span>;
  const status = feeder.latest?.load_status ?? getLoadStatus(feeder);
  return (
    <div className="flex items-center justify-end gap-2" dir="ltr">
      <div className="h-1.5 w-12 overflow-hidden rounded-full bg-secondary-100">
        <div
          className="h-full rounded-full"
          style={{
            width: `${Math.min(Math.max(value, 0), 100)}%`,
            backgroundColor: LOAD_STATUS_COLOR[status],
            opacity: feeder.latest?.stale ? 0.4 : 1,
          }}
        />
      </div>
      <span className="w-12 text-left">{formatNumber(value, 1)}</span>
    </div>
  );
}

function Pagination({
  page,
  pageCount,
  pageSize,
  total,
  onPage,
  onPageSize,
}: {
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
}) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1,
  );
  const btn =
    "inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-col gap-3 border-t border-secondary-200/70 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3 text-xs text-secondary-600">
        <span className="tabular-nums">
          نمایش {from}–{to} از {total}
        </span>
        <label className="flex items-center gap-2">
          <span>در هر صفحه</span>
          <select
            value={pageSize}
            onChange={(e) => onPageSize(Number(e.target.value))}
            className="h-8 rounded-lg border border-secondary-200 bg-white px-2 text-xs"
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <nav aria-label="صفحه‌بندی" className="flex items-center gap-1">
        <button
          type="button"
          className={`${btn} text-secondary-700 hover:bg-secondary-100`}
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          aria-label="صفحه قبل"
        >
          <ChevronRight size={16} />
        </button>
        {pages.map((p, i) => (
          <Fragment key={p}>
            {i > 0 && p - pages[i - 1] > 1 && <span className="px-1 text-xs text-secondary-400">…</span>}
            <button
              type="button"
              onClick={() => onPage(p)}
              aria-current={p === page ? "page" : undefined}
              className={`${btn} tabular-nums ${
                p === page ? "bg-primary text-white" : "text-secondary-700 hover:bg-secondary-100"
              }`}
            >
              {p}
            </button>
          </Fragment>
        ))}
        <button
          type="button"
          className={`${btn} text-secondary-700 hover:bg-secondary-100`}
          disabled={page >= pageCount}
          onClick={() => onPage(page + 1)}
          aria-label="صفحه بعد"
        >
          <ChevronLeft size={16} />
        </button>
      </nav>
    </div>
  );
}

interface Props {
  feeders: ILiveFeeder[];
  thresholds?: IDashboardSummary["thresholds"];
}

export default function FeederTable({ feeders, thresholds }: Props) {
  const [filters, setFilters] = useState<ILiveFilters>(INITIAL_FILTERS);
  const [sort, setSort] = useState<ISort>({ key: "name", direction: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const rows = useMemo(() => sortFeeders(filterFeeders(feeders, filters), sort), [feeders, filters, sort]);
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const activeFilterCount =
    (filters.search ? 1 : 0) +
    (filters.role !== "all" ? 1 : 0) +
    (filters.online !== "all" ? 1 : 0) +
    (filters.load !== "all" ? 1 : 0);

  const updateFilter = <K extends keyof ILiveFilters>(key: K, value: ILiveFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const toggleSort = (key: SortKey) => {
    setSort((prev) =>
      prev.key === key ? { key, direction: prev.direction === "asc" ? "desc" : "asc" } : { key, direction: "asc" },
    );
    setPage(1);
  };

  const toggleExpanded = (id: number) => setExpandedId((prev) => (prev === id ? null : id));

  return (
    <Panel
      title="جدول پایش فیدرها"
      subtitle={`${rows.length} فیدر از ${feeders.length} · برای مشاهده جزئیات الکتریکی، ردیف را باز کنید`}
      icon={<ListFilter size={18} />}
      bodyClassName="p-0"
    >
      <div className="flex flex-col gap-3 px-5 pb-4 lg:flex-row lg:items-center">
        <label className="relative block w-full lg:max-w-xs">
          <span className="sr-only">جستجو</span>
          <Search
            size={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-secondary-500"
          />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            placeholder="جستجوی فیدر یا پست…"
            className="h-10 w-full rounded-xl border border-secondary-200 bg-white pl-3 pr-9 text-sm text-secondary-900 outline-none transition placeholder:text-secondary-500 focus:border-primary"
          />
        </label>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:flex-1 lg:items-center">
          {FILTER_SELECTS.map((f) => (
            <label key={f.key} className="flex flex-col">
              <span className="sr-only">{f.label}</span>
              <select
                value={filters[f.key]}
                onChange={(e) => updateFilter(f.key, e.target.value as never)}
                className={`${selectClass} ${filters[f.key] !== "all" ? "border-primary-300 bg-primary-50 text-primary-700" : ""}`}
              >
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setFilters(INITIAL_FILTERS);
                setPage(1);
              }}
              className="inline-flex h-10 items-center justify-center gap-1 rounded-xl px-3 text-xs font-semibold text-primary transition hover:bg-primary-50"
            >
              <X size={14} />
              حذف فیلترها ({activeFilterCount})
            </button>
          )}
        </div>
      </div>

      <div className="hidden overflow-x-auto border-t border-secondary-200/70 md:block">
        <table className="w-full min-w-[1280px] border-collapse text-right text-[13px]">
          <thead>
            <tr className="bg-secondary-100/60 text-[11px] font-semibold text-secondary-700">
              {COLUMNS.map((col, i) => {
                const active = sort.key === col.key;
                const SortIcon = !active ? ArrowUpDown : sort.direction === "asc" ? ArrowUp : ArrowDown;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
                    className={`whitespace-nowrap px-3 py-3 ${col.numeric ? "text-left" : ""} ${
                      i === 0 ? "sticky right-0 z-10 bg-[#F6F9FC] pr-5" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className={`inline-flex items-center gap-1 transition hover:text-secondary-900 ${
                        active ? "text-primary" : ""
                      }`}
                    >
                      {col.label}
                      {col.unit && <span className="font-normal text-secondary-500">({col.unit})</span>}
                      <SortIcon size={12} className={active ? "" : "opacity-40"} />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {pageRows.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length} className="px-5 py-12 text-center text-sm text-secondary-600">
                  {feeders.length === 0 ? "فیدری دریافت نشد." : "فیدری با این فیلترها یافت نشد."}
                </td>
              </tr>
            )}

            {pageRows.map((feeder) => {
              const latest = feeder.latest;
              const stale = !!latest?.stale;
              const expanded = expandedId === feeder.feeder_id;
              const num = `px-3 py-3 text-left tabular-nums ${stale ? "text-secondary-500" : "text-secondary-900"}`;

              return (
                <Fragment key={feeder.feeder_id}>
                  <tr
                    onClick={() => toggleExpanded(feeder.feeder_id)}
                    className={`group cursor-pointer border-t border-secondary-200/60 transition-colors ${
                      expanded ? "bg-primary-50" : "bg-white hover:bg-[#F8FAFD]"
                    }`}
                  >
                    <td className="sticky right-0 z-[1] bg-inherit py-3 pl-3 pr-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-expanded={expanded}
                          aria-label={`جزئیات ${feeder.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpanded(feeder.feeder_id);
                          }}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-secondary-500 transition hover:bg-secondary-200/60"
                        >
                          <ChevronDown size={15} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
                        </button>
                        <span className="whitespace-nowrap font-semibold text-secondary-900">{feeder.name}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-secondary-700">{feeder.post_name ?? "—"}</td>
                    <td className="px-3 py-3">
                      <RoleTag role={getRole(feeder)} />
                    </td>
                    <td className="px-3 py-3">
                      <OnlineBadge isOnline={feeder.is_online} />
                    </td>
                    <td className="px-3 py-3">
                      <LoadStatusBadge status={getLoadStatus(feeder)} />
                    </td>
                    <td className={num} dir="ltr">{formatNumber(latest?.active_power)}</td>
                    <td className={num} dir="ltr">{formatNumber(latest?.reactive_power)}</td>
                    <td className={num} dir="ltr">{formatNumber(latest?.voltage, 1)}</td>
                    <td className={num} dir="ltr">{formatNumber(latest?.current)}</td>
                    <td className={num} dir="ltr">{formatNumber(latest?.power_factor, 3)}</td>
                    <td className={`px-3 py-3 tabular-nums ${stale ? "text-secondary-500" : "text-secondary-900"}`}>
                      <LoadCell feeder={feeder} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs text-secondary-600">
                      {latest ? (
                        <span className="flex items-center gap-2">
                          <span className="tabular-nums">{formatDateTime(latest.timestamp)}</span>
                          {stale && <StaleTag />}
                        </span>
                      ) : (
                        <NoDataTag />
                      )}
                    </td>
                  </tr>

                  {expanded && (
                    <tr className="border-t border-secondary-200/60">
                      <td colSpan={COLUMNS.length} className="p-0">
                        <FeederDetailPanel feeder={feeder} thresholds={thresholds} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-secondary-200/70 border-t border-secondary-200/70 md:hidden">
        {pageRows.length === 0 && (
          <li className="px-5 py-10 text-center text-sm text-secondary-600">
            {feeders.length === 0 ? "فیدری دریافت نشد." : "فیدری با این فیلترها یافت نشد."}
          </li>
        )}
        {pageRows.map((feeder) => {
          const latest = feeder.latest;
          const expanded = expandedId === feeder.feeder_id;
          return (
            <li key={feeder.feeder_id}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => toggleExpanded(feeder.feeder_id)}
                className={`w-full px-5 py-4 text-right ${expanded ? "bg-primary-50/50" : ""}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-secondary-900">{feeder.name}</p>
                    <p className="mt-0.5 truncate text-xs text-secondary-600">{feeder.post_name ?? "—"}</p>
                  </div>
                  <ChevronDown
                    size={16}
                    className={`mt-1 shrink-0 text-secondary-500 transition-transform ${expanded ? "rotate-180" : ""}`}
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <RoleTag role={getRole(feeder)} />
                  <OnlineBadge isOnline={feeder.is_online} />
                  <LoadStatusBadge status={getLoadStatus(feeder)} />
                  {latest?.stale && <StaleTag />}
                  {!latest && <NoDataTag />}
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: "توان (kW)", value: formatNumber(latest?.active_power) },
                    { label: "بار (%)", value: formatNumber(latest?.load_percent, 1) },
                    { label: "ولتاژ (V)", value: formatNumber(latest?.voltage, 1) },
                  ].map((m) => (
                    <div key={m.label} className="rounded-lg bg-secondary-100/60 px-2 py-2">
                      <dt className="text-[10px] text-secondary-600">{m.label}</dt>
                      <dd className="mt-0.5 text-sm font-bold tabular-nums text-secondary-900" dir="ltr">
                        {m.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </button>
              {expanded && <FeederDetailPanel feeder={feeder} thresholds={thresholds} />}
            </li>
          );
        })}
      </ul>

      <Pagination
        page={safePage}
        pageCount={pageCount}
        pageSize={pageSize}
        total={rows.length}
        onPage={setPage}
        onPageSize={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </Panel>
  );
}
