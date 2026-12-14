import { useEffect, useMemo, useState } from "react";
import { CircleX, ListFilter, SquareTerminal, Timer } from "lucide-react";
import { FAILED_HOURS_DEFAULT, FAILED_HOURS_MAX, FAILED_HOURS_MIN, type CommandLog, type CommandLogFilters } from "../../types";
import { useCommandLogsQuery, useFailedCommandsQuery } from "../../services/query";
import { DEFAULT_PAGE_SIZE, PAGE_SIZES, useUrlState } from "../../hooks/useUrlState";
import { endOfDayIso, formatDate, formatMs, formatNumber, startOfDayIso } from "../../utils/format";
import { useClientPage } from "../../hooks/useClientPage";
import DataTable, { Pagination } from "../ui/DataTable";
import { Btn, DateInput, Field, IdInput, Segmented } from "../ui/Fields";
import FilterChips, { type ActiveFilter } from "../ui/FilterChips";
import KpiCard from "../ui/KpiCard";
import Panel from "../ui/Panel";
import { ApiErrorState, EmptyState, InlineNotice } from "../ui/States";
import { FAILED_HOUR_OPTIONS, hoursLabel } from "../../utils/constants";
import CommandLogDrawer from "./CommandLogDrawer";
import { commandColumns, failedCommandColumns } from "./commandColumns";

type View = "all" | "failed";

interface Draft {
  post_id: string;
  feeder_id: string;
  user_id: string;
  start_date: string;
  end_date: string;
}
const FILTER_KEYS = ["post_id", "feeder_id", "user_id", "start_date", "end_date"] as const;
const EMPTY_DRAFT: Draft = { post_id: "", feeder_id: "", user_id: "", start_date: "", end_date: "" };
const FILTER_LABEL: Record<keyof Draft, string> = {
  post_id: "پست",
  feeder_id: "فیدر",
  user_id: "کاربر",
  start_date: "از تاریخ",
  end_date: "تا تاریخ",
};

const CLIENT_PAGE_SIZE = 25;

function AllCommands({ onSelect }: { onSelect: (log: CommandLog) => void }) {
  const url = useUrlState();
  const page = url.getInt("page", { min: 1 }) ?? 1;
  const sizeParam = url.getInt("page_size");
  const pageSize = sizeParam && (PAGE_SIZES as readonly number[]).includes(sizeParam) ? sizeParam : DEFAULT_PAGE_SIZE;

  const applied: Draft = {
    post_id: url.getInt("post_id", { min: 1 })?.toString() ?? "",
    feeder_id: url.getInt("feeder_id", { min: 1 })?.toString() ?? "",
    user_id: url.getInt("user_id", { min: 1 })?.toString() ?? "",
    start_date: url.getString("start_date") ?? "",
    end_date: url.getString("end_date") ?? "",
  };
  const appliedKey = JSON.stringify(applied);

  const [showFilters, setShowFilters] = useState(false);
  const [draft, setDraft] = useState<Draft>(applied);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setDraft(applied), [appliedKey]);
  const setField = (k: keyof Draft) => (v: string) => setDraft((d) => ({ ...d, [k]: v }));
  const dateError = draft.start_date && draft.end_date && draft.start_date > draft.end_date ? "تاریخ شروع بعد از تاریخ پایان است" : undefined;
  const isDirty = JSON.stringify(draft) !== appliedKey;

  const filters: CommandLogFilters = {
    post_id: applied.post_id ? Number(applied.post_id) : undefined,
    feeder_id: applied.feeder_id ? Number(applied.feeder_id) : undefined,
    user_id: applied.user_id ? Number(applied.user_id) : undefined,
    start_date: startOfDayIso(applied.start_date),
    end_date: endOfDayIso(applied.end_date),
    page,
    page_size: pageSize,
  };
  const query = useCommandLogsQuery(filters);
  const data = query.data;
  const rows = useMemo(() => data?.items ?? [], [data]);

  useEffect(() => {
    if (data && data.pages > 0 && page > data.pages) url.update({ page: data.pages });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.pages, page]);

  const clearFilters = () => url.update({ ...Object.fromEntries(FILTER_KEYS.map((k) => [k, null])), page: null });
  const chips: ActiveFilter[] = FILTER_KEYS.filter((k) => applied[k]).map((k) => ({
    key: k,
    label: FILTER_LABEL[k],
    value: k === "start_date" || k === "end_date" ? formatDate(applied[k]) : `#${applied[k]}`,
  }));

  return (
    <>
      <div className="space-y-3 px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterChips filters={chips} onRemove={(k) => url.update({ [k]: null, page: null })} onClear={clearFilters} />
          <Btn onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters} aria-controls="cmd-filters" className="ms-auto">
            <ListFilter size={15} />
            فیلترها
            {chips.length > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-white">
                {chips.length}
              </span>
            )}
          </Btn>
        </div>

        {showFilters && (
          <form
            id="cmd-filters"
            onSubmit={(e) => {
              e.preventDefault();
              if (!dateError) url.update({ ...draft, page: null });
            }}
            className="rounded-2xl border border-secondary-200/70 bg-secondary-100/30 p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <Field label="شناسه پست" htmlFor="c-post">
                <IdInput id="c-post" value={draft.post_id} onChange={setField("post_id")} placeholder="Post ID" />
              </Field>
              <Field label="شناسه فیدر" htmlFor="c-feeder">
                <IdInput id="c-feeder" value={draft.feeder_id} onChange={setField("feeder_id")} placeholder="Feeder ID" />
              </Field>
              <Field label="شناسه کاربر" htmlFor="c-user">
                <IdInput id="c-user" value={draft.user_id} onChange={setField("user_id")} placeholder="User ID" />
              </Field>
              <Field label="از تاریخ" htmlFor="c-start">
                <DateInput id="c-start" value={draft.start_date} onChange={setField("start_date")} maxDate={draft.end_date || undefined} />
              </Field>
              <Field label="تا تاریخ" htmlFor="c-end" hint={dateError}>
                <DateInput id="c-end" value={draft.end_date} onChange={setField("end_date")} minDate={draft.start_date || undefined} />
              </Field>
              <div className="flex items-end gap-2">
                <Btn type="submit" variant="primary" disabled={!!dateError || !isDirty} className="flex-1">
                  اعمال
                </Btn>
                <Btn variant="ghost" onClick={() => setDraft(EMPTY_DRAFT)}>
                  پاک‌سازی
                </Btn>
              </div>
            </div>
          </form>
        )}
        {query.isError && data && <InlineNotice>به‌روزرسانی ناموفق بود؛ آخرین داده موفق نمایش داده می‌شود.</InlineNotice>}
      </div>

      {query.isError && !data ? (
        <div className="px-5 pb-5">
          <ApiErrorState error={query.error} onRetry={() => query.refetch()} isRetrying={query.isFetching} />
        </div>
      ) : (
        <>
          <DataTable
            label="جدول تاریخچه فرمان‌ها"
            columns={commandColumns}
            rows={rows}
            getRowKey={(r) => r.id}
            onRowClick={onSelect}
            rowAriaLabel={(r) => `فرمان ${r.id}، ${r.command_type}`}
            rowClassName={(r) => (r.success ? "" : "bg-red-50/30")}
            isLoading={query.isLoading}
            isFetching={query.isFetching}
            empty={
              <EmptyState
                title={chips.length ? "فرمانی با این فیلترها یافت نشد" : "هنوز فرمانی ثبت نشده است"}
                description={chips.length ? "فیلترها را تغییر دهید یا حذف کنید." : undefined}
                action={
                  chips.length ? (
                    <Btn onClick={clearFilters} className="h-8 text-xs">
                      حذف فیلترها
                    </Btn>
                  ) : undefined
                }
              />
            }
          />
          {data && data.total > 0 && (
            <Pagination
              page={Math.min(page, Math.max(data.pages, 1))}
              pages={data.pages}
              total={data.total}
              pageSize={pageSize}
              pageSizes={PAGE_SIZES}
              disabled={query.isFetching}
              onPageChange={(p) => url.update({ page: p > 1 ? p : null }, { push: true })}
              onPageSizeChange={(s) => url.update({ page_size: s === DEFAULT_PAGE_SIZE ? null : s, page: null })}
            />
          )}
        </>
      )}
    </>
  );
}

function FailedCommands({ onSelect }: { onSelect: (log: CommandLog) => void }) {
  const url = useUrlState();
  const hours = url.getInt("hours", { min: FAILED_HOURS_MIN, max: FAILED_HOURS_MAX }) ?? FAILED_HOURS_DEFAULT;
  const query = useFailedCommandsQuery(hours);
  const data = query.data;
  const items = useMemo(() => data?.items ?? [], [data]);
  const paged = useClientPage(items, CLIENT_PAGE_SIZE, hours);

  const timed = items.filter((i) => typeof i.response_time_ms === "number");
  const avgMs = timed.length ? timed.reduce((s, i) => s + (i.response_time_ms as number), 0) / timed.length : null;
  const types = new Set(items.map((i) => i.command_type)).size;

  return (
    <>
      <div className="space-y-4 px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-secondary-600">بازه زمانی</span>
          <Segmented
            label="بازه زمانی فرمان‌های ناموفق"
            value={FAILED_HOUR_OPTIONS.some((o) => o.value === hours) ? hours : -1}
            onChange={(h) => url.update({ hours: h === FAILED_HOURS_DEFAULT ? null : h })}
            options={FAILED_HOUR_OPTIONS}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <KpiCard
            label="فرمان‌های ناموفق"
            value={data?.total}
            tone="danger"
            icon={<CircleX size={16} />}
            isLoading={query.isLoading}
            isError={query.isError && !data}
            caption={hoursLabel(hours)}
          />
          <KpiCard
            label="انواع فرمان"
            value={data ? types : undefined}
            icon={<SquareTerminal size={16} />}
            isLoading={query.isLoading}
            isError={query.isError && !data}
            caption={data ? `در ${formatNumber(items.length)} رکورد دریافتی` : undefined}
          />
          <KpiCard
            label="میانگین زمان پاسخ (ms)"
            value={avgMs !== null ? Math.round(avgMs) : null}
            tone="warning"
            icon={<Timer size={16} />}
            isLoading={query.isLoading}
            isError={query.isError && !data}
            caption={avgMs !== null ? `${formatMs(avgMs)} · ${formatNumber(timed.length)} رکورد دارای زمان پاسخ` : "زمان پاسخ ثبت نشده"}
          />
        </div>

        {data && data.total > items.length && (
          <InlineNotice tone="info">
            سرور {formatNumber(items.length)} رکورد از {formatNumber(data.total)} فرمان ناموفق این بازه را برگردانده است.
          </InlineNotice>
        )}
        {query.isError && data && <InlineNotice>به‌روزرسانی ناموفق بود؛ آخرین داده موفق نمایش داده می‌شود.</InlineNotice>}
      </div>

      {query.isError && !data ? (
        <div className="px-5 pb-5">
          <ApiErrorState error={query.error} onRetry={() => query.refetch()} isRetrying={query.isFetching} />
        </div>
      ) : (
        <>
          <DataTable
            label="جدول فرمان‌های ناموفق"
            columns={failedCommandColumns}
            rows={paged.rows}
            getRowKey={(r) => r.id}
            onRowClick={onSelect}
            rowAriaLabel={(r) => `فرمان ناموفق ${r.id}`}
            isLoading={query.isLoading}
            isFetching={query.isFetching}
            empty={<EmptyState title="فرمان ناموفقی ثبت نشده است" description={`در ${hoursLabel(hours)} همه فرمان‌ها موفق بوده‌اند یا فرمانی ارسال نشده است.`} />}
          />
          {items.length > CLIENT_PAGE_SIZE && (
            <Pagination page={paged.page} pages={paged.pages} total={items.length} pageSize={CLIENT_PAGE_SIZE} onPageChange={paged.setPage} />
          )}
        </>
      )}
    </>
  );
}

export default function CommandLogsView() {
  const url = useUrlState();
  const view: View = url.getString("view") === "failed" ? "failed" : "all";
  const [selected, setSelected] = useState<CommandLog | null>(null);

  const switchView = (v: View) =>
    url.update(
      v === "failed"
        ? { view: "failed", page: null, page_size: null, ...Object.fromEntries(FILTER_KEYS.map((k) => [k, null])) }
        : { view: null, hours: null },
      { push: true },
    );

  return (
    <div className="space-y-4">
      <Panel
        title="لاگ فرمان‌ها"
        subtitle="تاریخچه فرمان‌های ارسالی به تجهیزات و نتیجه اجرای آن‌ها"
        icon={<SquareTerminal size={18} />}
        bodyClassName=""
        actions={
          <Segmented
            label="نمای فرمان‌ها"
            value={view}
            onChange={switchView}
            options={[
              { value: "all", label: "همه فرمان‌ها" },
              { value: "failed", label: "فرمان‌های ناموفق" },
            ]}
          />
        }
      >
        {view === "all" ? <AllCommands onSelect={setSelected} /> : <FailedCommands onSelect={setSelected} />}
      </Panel>
      <CommandLogDrawer log={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
