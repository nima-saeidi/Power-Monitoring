import { useEffect, useState, type FormEvent } from "react";
import { CircleCheck, CircleX, ListChecks, Search } from "lucide-react";
import type { AuditLog } from "../../types";
import { useUserActivityQuery } from "../../services/query";
import { formatDateTime, formatNumber, previewObject } from "../../utils/format";
import Drawer, { DrawerSection } from "../ui/Drawer";
import { Btn, IdInput, Segmented } from "../ui/Fields";
import KpiCard from "../ui/KpiCard";
import { Mono, Tag } from "../ui/LogStatusBadge";
import { ApiErrorState, EmptyState, Skeleton } from "../ui/States";

const DAY_OPTIONS = [
  { value: 7, label: "۷ روز" },
  { value: 30, label: "۳۰ روز" },
  { value: 90, label: "۹۰ روز" },
  { value: 180, label: "۱۸۰ روز" },
  { value: 365, label: "۱ سال" },
];

interface Props {
  open: boolean;
  userId: number | null;
  onClose: () => void;
  onOpenLog: (log: AuditLog) => void;
}

export default function UserActivityDrawer({ open, userId: initialUserId, onClose, onOpenLog }: Props) {
  const [userId, setUserId] = useState<number | null>(initialUserId);
  const [draft, setDraft] = useState(initialUserId ? String(initialUserId) : "");
  const [days, setDays] = useState(30);

  useEffect(() => {
    if (!open) return;
    setUserId(initialUserId);
    setDraft(initialUserId ? String(initialUserId) : "");
  }, [open, initialUserId]);

  const query = useUserActivityQuery(open ? userId : null, days);
  const data = query.data;
  const rate = data && data.total_actions > 0 ? (data.successful_actions / data.total_actions) * 100 : null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = Number(draft);
    setUserId(Number.isInteger(n) && n > 0 ? n : null);
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width="max-w-3xl"
      title="فعالیت کاربر"
      subtitle="خلاصه عملیات ثبت‌شده یک کاربر در لاگ ممیزی"
    >
      <form onSubmit={submit} className="flex flex-col gap-3 rounded-2xl border border-secondary-200/70 p-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="activity-user" className="mb-1.5 block text-[11px] font-semibold text-secondary-600">
            شناسه کاربر
          </label>
          <IdInput id="activity-user" value={draft} onChange={setDraft} placeholder="مثلاً 12" />
        </div>
        <Btn type="submit" variant="primary" disabled={!draft}>
          <Search size={15} />
          نمایش فعالیت
        </Btn>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-semibold text-secondary-600">بازه زمانی</span>
        <Segmented label="بازه زمانی فعالیت" value={days} onChange={setDays} options={DAY_OPTIONS} />
      </div>

      {userId === null && (
        <EmptyState title="شناسه کاربر را وارد کنید" description="آمار و آخرین عملیات کاربر از لاگ ممیزی نمایش داده می‌شود." />
      )}

      {userId !== null && query.isError && !data && (
        <div className="mt-5">
          <ApiErrorState error={query.error} onRetry={() => query.refetch()} isRetrying={query.isFetching} />
        </div>
      )}

      {userId !== null && (data || query.isLoading) && (
        <div className={query.isFetching && !query.isLoading ? "opacity-70 transition-opacity" : "transition-opacity"}>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <KpiCard
              label="کل عملیات"
              value={data?.total_actions}
              icon={<ListChecks size={16} />}
              isLoading={query.isLoading}
              caption={data ? `کاربر #${data.user_id} · ${formatNumber(data.period_days)} روز اخیر` : undefined}
            />
            <KpiCard
              label="عملیات موفق"
              value={data?.successful_actions}
              tone="success"
              icon={<CircleCheck size={16} />}
              isLoading={query.isLoading}
              caption={rate !== null ? `نرخ موفقیت ${formatNumber(rate, 1)}٪` : undefined}
            />
            <KpiCard
              label="عملیات ناموفق"
              value={data?.failed_actions}
              tone="danger"
              icon={<CircleX size={16} />}
              isLoading={query.isLoading}
              caption={data ? `در ${formatNumber(data.period_days)} روز اخیر` : undefined}
            />
          </div>

          <DrawerSection
            title="آخرین عملیات"
            aside={data ? <span className="text-[11px] text-secondary-500">{formatNumber(data.recent_logs.length)} مورد</span> : null}
          >
            {query.isLoading && (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            )}
            {data && data.recent_logs.length === 0 && (
              <EmptyState title="عملیاتی در این بازه ثبت نشده است" description="بازه زمانی طولانی‌تری را انتخاب کنید." />
            )}
            {data && data.recent_logs.length > 0 && (
              <ul className="divide-y divide-secondary-100 overflow-hidden rounded-2xl border border-secondary-200/70">
                {data.recent_logs.map((log) => (
                  <li key={log.id}>
                    <button
                      type="button"
                      onClick={() => onOpenLog(log)}
                      className="flex w-full flex-col gap-1.5 px-4 py-3 text-right transition hover:bg-primary-50/40 sm:flex-row sm:items-center sm:gap-4"
                    >
                      <Mono className="w-14 shrink-0 text-secondary-500">#{log.id}</Mono>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Mono className="font-semibold">{log.action}</Mono>
                          {log.service_name && <Tag mono>{log.service_name}</Tag>}
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-secondary-500" dir="ltr">
                          {previewObject(log.details, 3)}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] tabular-nums text-secondary-600" dir="ltr">
                        {formatDateTime(log.created_at)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </DrawerSection>
        </div>
      )}
    </Drawer>
  );
}
