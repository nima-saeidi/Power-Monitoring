import { useMemo, useState } from "react";
import { CircleCheck, CircleX, Cpu, Timer } from "lucide-react";
import { TEST_LIMIT_DEFAULT, TEST_LIMIT_MAX, TEST_LIMIT_MIN, type DeviceTestLog } from "../../types";
import { useDeviceTestLogsQuery } from "../../services/query";
import { useDebouncedValue, useUrlState } from "../../hooks/useUrlState";
import { EMPTY, formatDateTime, formatMs, formatNumber, toEpoch } from "../../utils/format";
import { useClientPage } from "../../hooks/useClientPage";
import DataTable, { Pagination, type Column } from "../ui/DataTable";
import DeviceTestDrawer from "./DeviceTestDrawer";
import { Field, SearchInput, Segmented, SelectInput } from "../ui/Fields";
import KpiCard from "../ui/KpiCard";
import { Mono, SuccessBadge, Tag } from "../ui/LogStatusBadge";
import Panel from "../ui/Panel";
import { ApiErrorState, EmptyState, InlineNotice } from "../ui/States";

const LIMIT_OPTIONS = [25, 50, 100, 200].map((v) => ({ value: String(v), label: `${v} آزمون اخیر` }));
type StatusFilter = "all" | "success" | "failed";
const CLIENT_PAGE_SIZE = 25;

const dash = <span className="text-secondary-400">{EMPTY}</span>;
const id = (v: number | null) => (v === null || v === undefined ? dash : <Mono>{v}</Mono>);

const columns: Column<DeviceTestLog>[] = [
  { key: "id", header: "شناسه", cell: (r) => <Mono className="text-secondary-500">#{r.id}</Mono>, sortValue: (r) => r.id },
  {
    key: "device",
    header: "نام تجهیز",
    cell: (r) =>
      r.device_name ? (
        <span className="block max-w-[200px] truncate font-medium text-secondary-900" dir="auto" title={r.device_name}>
          {r.device_name}
        </span>
      ) : (
        dash
      ),
    sortValue: (r) => r.device_name,
  },
  { key: "ip", header: "آدرس IP", cell: (r) => (r.ip_address ? <Mono>{r.ip_address}</Mono> : dash), sortValue: (r) => r.ip_address },
  { key: "port", header: "پورت", cell: (r) => id(r.port), sortValue: (r) => r.port },
  { key: "type", header: "نوع آزمون", cell: (r) => <Tag mono>{r.test_type}</Tag>, sortValue: (r) => r.test_type },
  { key: "user", header: "آزمون‌کننده", cell: (r) => (r.tested_by_user_id !== null ? <Mono>#{r.tested_by_user_id}</Mono> : dash), sortValue: (r) => r.tested_by_user_id },
  { key: "post", header: "پست", cell: (r) => id(r.post_id), sortValue: (r) => r.post_id },
  { key: "feeder", header: "فیدر", cell: (r) => id(r.feeder_id), sortValue: (r) => r.feeder_id },
  { key: "status", header: "وضعیت", cell: (r) => <SuccessBadge success={r.success} />, sortValue: (r) => r.success },
  { key: "rt", header: "زمان پاسخ", cell: (r) => <Mono className="whitespace-nowrap">{formatMs(r.response_time_ms)}</Mono>, sortValue: (r) => r.response_time_ms },
  {
    key: "error",
    header: "پیام خطا",
    cell: (r) =>
      r.error_message ? (
        <span className="block max-w-[240px] truncate text-[12px] text-red-600" dir="auto" title={r.error_message}>
          {r.error_message}
        </span>
      ) : (
        dash
      ),
    sortValue: (r) => r.error_message,
  },
  {
    key: "ts",
    header: "زمان",
    cell: (r) => (
      <span dir="ltr" className="whitespace-nowrap text-[12px] tabular-nums text-secondary-700">
        {formatDateTime(r.timestamp)}
      </span>
    ),
    sortValue: (r) => toEpoch(r.timestamp),
  },
];

export default function DeviceTestLogsView() {
  const url = useUrlState();
  const limit = url.getInt("limit", { min: TEST_LIMIT_MIN, max: TEST_LIMIT_MAX }) ?? TEST_LIMIT_DEFAULT;
  const statusParam = url.getString("status");
  const status: StatusFilter = statusParam === "success" || statusParam === "failed" ? statusParam : "all";

  const [search, setSearch] = useState(url.getString("q") ?? "");
  const term = useDebouncedValue(search.trim().toLowerCase(), 250);

  const query = useDeviceTestLogsQuery(limit);
  const data = query.data;
  const items = useMemo(() => data?.items ?? [], [data]);

  const filtered = useMemo(
    () =>
      items.filter((i) => {
        if (status === "success" && !i.success) return false;
        if (status === "failed" && i.success) return false;
        if (!term) return true;
        return (i.device_name ?? "").toLowerCase().includes(term) || (i.ip_address ?? "").toLowerCase().includes(term);
      }),
    [items, status, term],
  );
  const paged = useClientPage(filtered, CLIENT_PAGE_SIZE, `${limit}|${status}|${term}`);

  const okCount = items.filter((i) => i.success).length;
  const failCount = items.length - okCount;
  const timed = items.filter((i) => typeof i.response_time_ms === "number");
  const avgMs = timed.length ? timed.reduce((s, i) => s + (i.response_time_ms as number), 0) / timed.length : null;
  const sampleCaption = data ? `از ${formatNumber(items.length)} آزمون اخیر` : undefined;
  const isFiltered = status !== "all" || !!term;

  const [selected, setSelected] = useState<DeviceTestLog | null>(null);
  const loading = query.isLoading;
  const failed = query.isError && !data;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="آزمون‌های دریافتی" value={data ? items.length : undefined} icon={<Cpu size={16} />} isLoading={loading} isError={failed} caption={data ? `محدوده: ${formatNumber(limit)} آزمون اخیر` : undefined} />
        <KpiCard label="آزمون موفق" value={data ? okCount : undefined} tone="success" icon={<CircleCheck size={16} />} isLoading={loading} isError={failed} caption={sampleCaption} onClick={() => url.update({ status: status === "success" ? null : "success" })} />
        <KpiCard label="آزمون ناموفق" value={data ? failCount : undefined} tone="danger" icon={<CircleX size={16} />} isLoading={loading} isError={failed} caption={sampleCaption} onClick={() => url.update({ status: status === "failed" ? null : "failed" })} />
        <KpiCard
          label="میانگین زمان پاسخ (ms)"
          value={avgMs !== null ? Math.round(avgMs) : null}
          tone="warning"
          icon={<Timer size={16} />}
          isLoading={loading}
          isError={failed}
          caption={avgMs !== null ? `${formatNumber(timed.length)} آزمون دارای زمان پاسخ` : data ? "زمان پاسخ ثبت نشده" : undefined}
        />
      </div>

      <Panel title="تاریخچه آزمون تجهیزات" subtitle="نتایج آزمون ارتباط با تجهیزات میدانی" icon={<Cpu size={18} />} bodyClassName="">
        <div className="space-y-3 px-5 py-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_auto_200px] md:items-end">
            <Field label="جستجو" htmlFor="t-search">
              <SearchInput
                ariaLabel="جستجو بر اساس نام تجهیز یا آدرس IP"
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  url.update({ q: v.trim() || null });
                }}
                placeholder="نام تجهیز یا آدرس IP…"
              />
            </Field>
            <Field label="وضعیت">
              <Segmented<StatusFilter>
                label="فیلتر وضعیت آزمون"
                value={status}
                onChange={(s) => url.update({ status: s === "all" ? null : s })}
                options={[
                  { value: "all", label: "همه" },
                  { value: "success", label: "موفق" },
                  { value: "failed", label: "ناموفق" },
                ]}
              />
            </Field>
            <Field label="تعداد رکورد" htmlFor="t-limit">
              <SelectInput
                id="t-limit"
                value={String(limit)}
                placeholder={`${TEST_LIMIT_DEFAULT} آزمون اخیر (پیش‌فرض)`}
                onChange={(v) => url.update({ limit: v && Number(v) !== TEST_LIMIT_DEFAULT ? v : null })}
                options={LIMIT_OPTIONS.some((o) => o.value === String(limit)) ? LIMIT_OPTIONS : [...LIMIT_OPTIONS, { value: String(limit), label: `${limit} آزمون اخیر` }]}
              />
            </Field>
          </div>
          {data && isFiltered && (
            <p className="text-[11px] text-secondary-500">
              {formatNumber(filtered.length)} مورد از {formatNumber(items.length)} آزمون دریافتی با فیلتر مطابقت دارد (فیلتر روی داده دریافتی اعمال می‌شود).
            </p>
          )}
          {query.isError && data && <InlineNotice>به‌روزرسانی ناموفق بود؛ آخرین داده موفق نمایش داده می‌شود.</InlineNotice>}
        </div>

        {failed ? (
          <div className="px-5 pb-5">
            <ApiErrorState error={query.error} onRetry={() => query.refetch()} isRetrying={query.isFetching} />
          </div>
        ) : (
          <>
            <DataTable
              label="جدول آزمون تجهیزات"
              columns={columns}
              rows={paged.rows}
              getRowKey={(r) => r.id}
              onRowClick={setSelected}
              rowAriaLabel={(r) => `آزمون ${r.id}، ${r.device_name ?? ""}`}
              rowClassName={(r) => (r.success ? "" : "bg-red-50/30")}
              isLoading={loading}
              isFetching={query.isFetching}
              empty={
                <EmptyState
                  title={isFiltered ? "آزمونی با این فیلتر یافت نشد" : "هنوز آزمونی ثبت نشده است"}
                  description={isFiltered ? "عبارت جستجو یا فیلتر وضعیت را تغییر دهید." : undefined}
                />
              }
            />
            {filtered.length > CLIENT_PAGE_SIZE && (
              <Pagination page={paged.page} pages={paged.pages} total={filtered.length} pageSize={CLIENT_PAGE_SIZE} onPageChange={paged.setPage} />
            )}
          </>
        )}
      </Panel>

      <DeviceTestDrawer log={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
