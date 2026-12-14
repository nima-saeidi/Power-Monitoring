import { useEffect, useMemo, useState } from "react";
import { ListFilter, ScrollText, SearchX, UserSearch } from "lucide-react";
import { AUDIT_SEVERITY_VALUES, type AuditLog, type AuditLogFilters, type FilterOption } from "../../types";
import { useAuditFilterMetaQuery, useAuditLogsQuery, useAuditSearchQuery } from "../../services/query";
import { DEFAULT_PAGE_SIZE, PAGE_SIZES, useDebouncedValue, useUrlState } from "../../hooks/useUrlState";
import { EMPTY, endOfDayIso, formatDate, formatDateTime, formatNumber, previewObject, startOfDayIso, toEpoch } from "../../utils/format";
import { severityLabel } from "../../utils/status";
import DataTable, { Pagination, type Column } from "../ui/DataTable";
import { Btn, DateInput, Field, IdInput, SearchInput, SelectInput, TextInput } from "../ui/Fields";
import FilterChips, { type ActiveFilter } from "../ui/FilterChips";
import { Mono, SeverityBadge, SuccessBadge, Tag } from "../ui/LogStatusBadge";
import Panel from "../ui/Panel";
import { ApiErrorState, EmptyState, InlineNotice } from "../ui/States";
import AuditLogDrawer from "./AuditLogDrawer";
import UserActivityDrawer from "./UserActivityDrawer";

const has = (obj: object, key: string) => Object.prototype.hasOwnProperty.call(obj, key);

interface Draft {
  user_id: string;
  action: string;
  service_name: string;
  severity: string;
  success: string;
  start_date: string;
  end_date: string;
}

const FILTER_KEYS = ["user_id", "action", "service_name", "severity", "success", "start_date", "end_date"] as const;
const EMPTY_DRAFT: Draft = { user_id: "", action: "", service_name: "", severity: "", success: "", start_date: "", end_date: "" };

const FILTER_LABEL: Record<keyof Draft, string> = {
  user_id: "کاربر",
  action: "عملیات",
  service_name: "سرویس",
  severity: "شدت",
  success: "وضعیت",
  start_date: "از تاریخ",
  end_date: "تا تاریخ",
};

const SUCCESS_OPTIONS: FilterOption[] = [
  { value: "true", label: "موفق" },
  { value: "false", label: "ناموفق" },
];

function OptionOrText({
  id,
  value,
  onChange,
  options,
  placeholder,
  isLoading,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: FilterOption[] | null | undefined;
  placeholder: string;
  isLoading: boolean;
}) {
  if (isLoading) return <SelectInput id={id} value="" onChange={() => {}} options={[]} placeholder="در حال دریافت…" disabled />;
  if (options && options.length > 0) {
    const opts = value && !options.some((o) => o.value === value) ? [...options, { value, label: value }] : options;
    return <SelectInput id={id} value={value} onChange={onChange} options={opts} />;
  }
  return <TextInput id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} dir="ltr" />;
}

export default function AuditLogsView() {
  const url = useUrlState();
  const page = url.getInt("page", { min: 1 }) ?? 1;
  const sizeParam = url.getInt("page_size");
  const pageSize = sizeParam && (PAGE_SIZES as readonly number[]).includes(sizeParam) ? sizeParam : DEFAULT_PAGE_SIZE;
  const q = url.getString("q") ?? "";

  const applied: Draft = {
    user_id: url.getInt("user_id", { min: 1 })?.toString() ?? "",
    action: url.getString("action") ?? "",
    service_name: url.getString("service_name") ?? "",
    severity: url.getString("severity") ?? "",
    success: url.getBool("success")?.toString() ?? "",
    start_date: url.getString("start_date") ?? "",
    end_date: url.getString("end_date") ?? "",
  };
  const appliedKey = JSON.stringify(applied);

  const [searchText, setSearchText] = useState(q);
  const debouncedSearch = useDebouncedValue(searchText, 450);
  useEffect(() => {
    const next = debouncedSearch.trim();
    if (next !== q) url.update({ q: next, page: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);
  useEffect(() => {
    if (q !== searchText.trim()) setSearchText(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  const isSearch = q.length > 0;

  const [showFilters, setShowFilters] = useState(false);
  const [draft, setDraft] = useState<Draft>(applied);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setDraft(applied), [appliedKey]);
  const setField = (k: keyof Draft) => (v: string) => setDraft((d) => ({ ...d, [k]: v }));
  const dateError = draft.start_date && draft.end_date && draft.start_date > draft.end_date ? "تاریخ شروع بعد از تاریخ پایان است" : undefined;
  const isDirty = JSON.stringify(draft) !== appliedKey;

  const applyFilters = () => {
    if (dateError) return;
    url.update({ ...draft, page: null });
  };
  const clearFilters = () => url.update({ ...Object.fromEntries(FILTER_KEYS.map((k) => [k, null])), page: null });

  const meta = useAuditFilterMetaQuery();
  const severityOptions: FilterOption[] = (
    meta.data?.severities ?? AUDIT_SEVERITY_VALUES.map((v) => ({ value: v, label: v }))
  ).map((o) => (o.label === o.value ? { ...o, label: severityLabel(o.value) } : o));

  const filters: AuditLogFilters = {
    user_id: applied.user_id ? Number(applied.user_id) : undefined,
    action: applied.action || undefined,
    service_name: applied.service_name || undefined,
    severity: applied.severity || undefined,
    success: applied.success === "" ? undefined : applied.success === "true",
    start_date: startOfDayIso(applied.start_date),
    end_date: endOfDayIso(applied.end_date),
    page,
    page_size: pageSize,
  };
  const listQuery = useAuditLogsQuery(filters, !isSearch);
  const searchQuery = useAuditSearchQuery({ q, page, page_size: pageSize }, isSearch);
  const query = isSearch ? searchQuery : listQuery;
  const data = query.data;
  const rows = useMemo(() => data?.items ?? [], [data]);

  useEffect(() => {
    if (data && data.pages > 0 && page > data.pages) url.update({ page: data.pages });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.pages, page]);

  const [selected, setSelected] = useState<AuditLog | null>(null);
  const [activity, setActivity] = useState<{ open: boolean; userId: number | null }>({ open: false, userId: null });
  const openUser = (userId: number | null) => setActivity({ open: true, userId });

  const showSeverity = rows.some((r) => has(r, "severity"));
  const showSuccess = rows.some((r) => has(r, "success"));

  const columns: Column<AuditLog>[] = [
    { key: "id", header: "شناسه", cell: (r) => <Mono className="text-secondary-500">#{r.id}</Mono>, sortValue: (r) => r.id },
    {
      key: "service",
      header: "نام سرویس",
      cell: (r) => (r.service_name ? <Tag mono>{r.service_name}</Tag> : <span className="text-secondary-400">{EMPTY}</span>),
      sortValue: (r) => r.service_name,
    },
    {
      key: "action",
      header: "عملیات",
      cell: (r) => <Mono className="font-semibold">{r.action}</Mono>,
      sortValue: (r) => r.action,
    },
    {
      key: "user",
      header: "شناسه کاربر",
      cell: (r) =>
        r.user_id !== null && r.user_id !== undefined ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openUser(r.user_id);
            }}
            title="نمایش فعالیت این کاربر"
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[12px] text-primary hover:bg-primary-50"
            dir="ltr"
          >
            #{r.user_id}
          </button>
        ) : (
          <span className="text-[11px] text-secondary-400">سیستم</span>
        ),
      sortValue: (r) => r.user_id,
    },
    ...(showSeverity
      ? [{ key: "severity", header: "شدت", cell: (r: AuditLog) => <SeverityBadge severity={r.severity} />, sortValue: (r: AuditLog) => r.severity }]
      : []),
    ...(showSuccess
      ? [{ key: "success", header: "وضعیت", cell: (r: AuditLog) => <SuccessBadge success={r.success} />, sortValue: (r: AuditLog) => r.success }]
      : []),
    {
      key: "details",
      header: "جزئیات",
      cell: (r) => (
        <span dir="ltr" className="block max-w-[280px] truncate text-left font-mono text-[11px] text-secondary-600" title={previewObject(r.details, 6)}>
          {previewObject(r.details)}
        </span>
      ),
    },
    {
      key: "created_at",
      header: "زمان ثبت",
      cell: (r) => (
        <span dir="ltr" className="whitespace-nowrap text-[12px] tabular-nums text-secondary-700">
          {formatDateTime(r.created_at)}
        </span>
      ),
      sortValue: (r) => toEpoch(r.created_at),
    },
  ];

  const metaLabel = (list: FilterOption[] | null | undefined, v: string) => list?.find((o) => o.value === v)?.label ?? v;
  const chips: ActiveFilter[] = FILTER_KEYS.filter((k) => applied[k]).map((k) => ({
    key: k,
    label: FILTER_LABEL[k],
    value:
      k === "success"
        ? applied.success === "true"
          ? "موفق"
          : "ناموفق"
        : k === "severity"
          ? metaLabel(severityOptions, applied.severity)
          : k === "action"
            ? metaLabel(meta.data?.actions, applied.action)
            : k === "service_name"
              ? metaLabel(meta.data?.services, applied.service_name)
              : k === "user_id"
                ? metaLabel(meta.data?.users, applied.user_id)
                : k === "start_date" || k === "end_date"
                  ? formatDate(applied[k])
                  : applied[k],
  }));

  const hasFilters = chips.length > 0;

  return (
    <div className="space-y-4">
      <Panel
        title="لاگ ممیزی"
        subtitle="ثبت عملیات کاربران و سرویس‌های سامانه"
        icon={<ScrollText size={18} />}
        bodyClassName=""
        actions={
          <>
            <Btn onClick={() => openUser(null)}>
              <UserSearch size={15} />
              فعالیت کاربر
            </Btn>
            <Btn onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters} aria-controls="audit-filters">
              <ListFilter size={15} />
              فیلترها
              {hasFilters && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-white">
                  {chips.length}
                </span>
              )}
            </Btn>
          </>
        }
      >
        <div className="space-y-3 px-5 py-4">
          <SearchInput
            ariaLabel="جستجو در لاگ ممیزی"
            value={searchText}
            onChange={setSearchText}
            isPending={searchText.trim() !== q || (isSearch && query.isFetching)}
            placeholder="جستجو در عملیات، سرویس و جزئیات…"
          />

          {showFilters && (
            <div id="audit-filters" className="rounded-2xl border border-secondary-200/70 bg-secondary-100/30 p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  applyFilters();
                }}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Field label="کاربر" htmlFor="f-user">
                    {meta.data?.users && meta.data.users.length > 0 ? (
                      <SelectInput id="f-user" value={draft.user_id} onChange={setField("user_id")} options={meta.data.users} />
                    ) : (
                      <IdInput id="f-user" value={draft.user_id} onChange={setField("user_id")} placeholder="شناسه کاربر" />
                    )}
                  </Field>
                  <Field label="عملیات" htmlFor="f-action">
                    <OptionOrText
                      id="f-action"
                      value={draft.action}
                      onChange={setField("action")}
                      options={meta.data?.actions}
                      isLoading={meta.isLoading}
                      placeholder="نام عملیات"
                    />
                  </Field>
                  <Field label="نام سرویس" htmlFor="f-service">
                    <OptionOrText
                      id="f-service"
                      value={draft.service_name}
                      onChange={setField("service_name")}
                      options={meta.data?.services}
                      isLoading={meta.isLoading}
                      placeholder="مثلاً main_api"
                    />
                  </Field>
                  <Field label="شدت" htmlFor="f-severity">
                    <SelectInput id="f-severity" value={draft.severity} onChange={setField("severity")} options={severityOptions} />
                  </Field>
                  <Field label="وضعیت" htmlFor="f-success">
                    <SelectInput id="f-success" value={draft.success} onChange={setField("success")} options={SUCCESS_OPTIONS} />
                  </Field>
                  <Field label="از تاریخ" htmlFor="f-start">
                    <DateInput id="f-start" value={draft.start_date} onChange={setField("start_date")} maxDate={draft.end_date || undefined} />
                  </Field>
                  <Field label="تا تاریخ" htmlFor="f-end" hint={dateError}>
                    <DateInput id="f-end" value={draft.end_date} onChange={setField("end_date")} minDate={draft.start_date || undefined} />
                  </Field>
                  <div className="flex items-end gap-2">
                    <Btn type="submit" variant="primary" disabled={!!dateError || !isDirty} className="flex-1">
                      اعمال فیلتر
                    </Btn>
                    <Btn variant="ghost" onClick={() => setDraft(EMPTY_DRAFT)}>
                      پاک‌سازی
                    </Btn>
                  </div>
                </div>
              </form>
              {meta.isError && (
                <p className="mt-3 text-[11px] text-orange-600">
                  دریافت گزینه‌های فیلتر ناموفق بود؛ مقادیر را به‌صورت دستی وارد کنید.
                </p>
              )}
            </div>
          )}

          {!isSearch && <FilterChips filters={chips} onRemove={(k) => url.update({ [k]: null, page: null })} onClear={clearFilters} />}

          {isSearch && hasFilters && (
            <InlineNotice tone="info">
              در حالت جستجو، فیلترها اعمال نمی‌شوند (سرویس جستجو فقط عبارت جستجو را می‌پذیرد). برای استفاده از فیلترها، جستجو را پاک کنید.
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
              label="جدول لاگ ممیزی"
              columns={columns}
              rows={rows}
              getRowKey={(r) => r.id}
              onRowClick={setSelected}
              rowAriaLabel={(r) => `لاگ ${r.id}، ${r.action}`}
              isLoading={query.isLoading}
              isFetching={query.isFetching}
              empty={
                isSearch ? (
                  <EmptyState icon={<SearchX size={22} />} title="نتیجه‌ای یافت نشد" description={`هیچ لاگی با عبارت «${q}» پیدا نشد.`} />
                ) : (
                  <EmptyState
                    title={hasFilters ? "لاگی با این فیلترها یافت نشد" : "هنوز لاگ ممیزی ثبت نشده است"}
                    description={hasFilters ? "فیلترها را تغییر دهید یا حذف کنید." : undefined}
                    action={
                      hasFilters ? (
                        <Btn onClick={clearFilters} className="h-8 text-xs">
                          حذف فیلترها
                        </Btn>
                      ) : undefined
                    }
                  />
                )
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
      </Panel>

      {data && (
        <p className="px-1 text-[11px] text-secondary-500">
          {isSearch ? "نتایج جستجو" : "رکوردها"}: {formatNumber(data.total)} · مرتب‌سازی ستون‌ها روی ردیف‌های همین صفحه اعمال می‌شود.
        </p>
      )}

      <AuditLogDrawer row={selected} onClose={() => setSelected(null)} onOpenUser={(id) => openUser(id)} />
      <UserActivityDrawer
        open={activity.open}
        userId={activity.userId}
        onClose={() => setActivity((a) => ({ ...a, open: false }))}
        onOpenLog={setSelected}
      />
    </div>
  );
}
