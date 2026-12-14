import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowLeft, CircleCheck, CircleX, Cpu, ScrollText, SquareTerminal, TriangleAlert } from "lucide-react";
import type { AuditLog, CommandLog, DeviceTestLog } from "../../types";
import { FAILED_HOURS_DEFAULT, TEST_LIMIT_DEFAULT } from "../../types";
import { useAuditLogsQuery, useCommandLogsQuery, useDeviceTestLogsQuery, useFailedCommandsQuery } from "../../services/query";
import { formatDateTime, formatNumber, formatRelative, toEpoch } from "../../utils/format";
import { successLabel, successTone, TONE } from "../../utils/status";
import AuditLogDrawer from "../audit/AuditLogDrawer";
import UserActivityDrawer from "../audit/UserActivityDrawer";
import CommandLogDrawer from "../commands/CommandLogDrawer";
import DeviceTestDrawer from "../deviceTests/DeviceTestDrawer";
import { hoursLabel, LOGS_ROUTES } from "../../utils/constants";
import KpiCard from "../ui/KpiCard";
import { Mono, StatusPill, Tag } from "../ui/LogStatusBadge";
import Panel from "../ui/Panel";
import { ApiErrorState, EmptyState, InlineNotice, Skeleton } from "../ui/States";

const RECENT = 10;
const FEED_SIZE = 15;

type FeedItem =
  | { kind: "audit"; at: number; ts: string; log: AuditLog }
  | { kind: "command"; at: number; ts: string; log: CommandLog }
  | { kind: "test"; at: number; ts: string; log: DeviceTestLog };

const KIND: Record<FeedItem["kind"], { label: string; icon: ReactNode }> = {
  audit: { label: "ممیزی", icon: <ScrollText size={15} /> },
  command: { label: "فرمان", icon: <SquareTerminal size={15} /> },
  test: { label: "آزمون تجهیز", icon: <Cpu size={15} /> },
};

function FeedRow({ item, onOpen }: { item: FeedItem; onOpen: () => void }) {
  let title: string;
  let user: ReactNode;
  let source: ReactNode;
  let success: boolean | null | undefined;

  if (item.kind === "audit") {
    title = item.log.action;
    user = item.log.user_id !== null ? `کاربر #${item.log.user_id}` : "سیستم";
    source = item.log.service_name;
    success = Object.prototype.hasOwnProperty.call(item.log, "success") ? item.log.success : undefined;
  } else if (item.kind === "command") {
    title = item.log.command_type;
    user = item.log.username ?? (item.log.user_id !== null ? `کاربر #${item.log.user_id}` : "سیستم");
    source = item.log.target ?? (item.log.feeder_id !== null ? `feeder #${item.log.feeder_id}` : null);
    success = item.log.success;
  } else {
    title = item.log.test_type;
    user = item.log.tested_by_user_id !== null ? `کاربر #${item.log.tested_by_user_id}` : "سیستم";
    source = item.log.device_name ?? item.log.ip_address;
    success = item.log.success;
  }

  const tone = successTone(success);
  return (
    <li>
      <button type="button" onClick={onOpen} className="flex w-full items-start gap-3 px-5 py-3 text-right transition hover:bg-primary-50/40">
        <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${TONE[tone === "neutral" ? "info" : tone].icon}`}>
          {KIND[item.kind].icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[11px] font-semibold text-secondary-500">{KIND[item.kind].label}</span>
            <Mono className="truncate font-semibold">{title}</Mono>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-secondary-600">
            <span dir="auto">{user}</span>
            {source && <Tag mono>{source}</Tag>}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          {success === undefined ? <StatusPill tone="info">ثبت‌شده</StatusPill> : <StatusPill tone={tone}>{successLabel(success)}</StatusPill>}
          <span className="text-[11px] text-secondary-500" title={formatDateTime(item.ts)}>
            {formatRelative(item.ts)}
          </span>
        </div>
      </button>
    </li>
  );
}

export default function LogsOverview() {
  const audit = useAuditLogsQuery({ page: 1, page_size: RECENT });
  const commands = useCommandLogsQuery({ page: 1, page_size: RECENT });
  const failed = useFailedCommandsQuery(FAILED_HOURS_DEFAULT);
  const tests = useDeviceTestLogsQuery(TEST_LIMIT_DEFAULT);

  const testItems = useMemo(() => tests.data?.items ?? [], [tests.data]);
  const testOk = testItems.filter((t) => t.success).length;
  const testFail = testItems.length - testOk;
  const testCaption = tests.data ? `از ${formatNumber(testItems.length)} آزمون اخیر` : undefined;

  const feed = useMemo<FeedItem[]>(() => {
    const items: FeedItem[] = [
      ...(audit.data?.items ?? []).map((log) => ({ kind: "audit" as const, at: toEpoch(log.created_at), ts: log.created_at, log })),
      ...(commands.data?.items ?? []).map((log) => ({ kind: "command" as const, at: toEpoch(log.timestamp), ts: log.timestamp, log })),
      ...testItems.slice(0, RECENT).map((log) => ({ kind: "test" as const, at: toEpoch(log.timestamp), ts: log.timestamp, log })),
    ];
    return items.sort((a, b) => b.at - a.at).slice(0, FEED_SIZE);
  }, [audit.data, commands.data, testItems]);

  const attention = useMemo(() => {
    const fc = (failed.data?.items ?? []).map((log) => ({ kind: "command" as const, at: toEpoch(log.timestamp), ts: log.timestamp, log }));
    const ft = testItems.filter((t) => !t.success).map((log) => ({ kind: "test" as const, at: toEpoch(log.timestamp), ts: log.timestamp, log }));
    return [...fc, ...ft].sort((a, b) => b.at - a.at).slice(0, 6);
  }, [failed.data, testItems]);

  const sources = [
    { name: "لاگ ممیزی", q: audit },
    { name: "لاگ فرمان‌ها", q: commands },
    { name: "آزمون تجهیزات", q: tests },
  ];
  const feedLoading = sources.every((s) => s.q.isLoading);
  const feedFailedAll = sources.every((s) => s.q.isError && !s.q.data);
  const failedSources = sources.filter((s) => s.q.isError && !s.q.data).map((s) => s.name);

  const [auditRow, setAuditRow] = useState<AuditLog | null>(null);
  const [commandRow, setCommandRow] = useState<CommandLog | null>(null);
  const [testRow, setTestRow] = useState<DeviceTestLog | null>(null);
  const [activityUser, setActivityUser] = useState<number | null>(null);

  const open = (item: FeedItem) => {
    if (item.kind === "audit") setAuditRow(item.log);
    else if (item.kind === "command") setCommandRow(item.log);
    else setTestRow(item.log);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="کل لاگ‌های ممیزی" value={audit.data?.total} icon={<ScrollText size={16} />} isLoading={audit.isLoading} isError={audit.isError && !audit.data} caption="کل رکوردهای ثبت‌شده" />
        <KpiCard label="کل لاگ فرمان‌ها" value={commands.data?.total} icon={<SquareTerminal size={16} />} isLoading={commands.isLoading} isError={commands.isError && !commands.data} caption="کل فرمان‌های ثبت‌شده" />
        <KpiCard label="فرمان‌های ناموفق" value={failed.data?.total} tone="danger" icon={<TriangleAlert size={16} />} isLoading={failed.isLoading} isError={failed.isError && !failed.data} caption={hoursLabel(FAILED_HOURS_DEFAULT)} />
        <KpiCard label="آزمون تجهیزات" value={tests.data?.total} icon={<Cpu size={16} />} isLoading={tests.isLoading} isError={tests.isError && !tests.data} caption={tests.data ? `مقدار total سرویس · ${formatNumber(testItems.length)} مورد دریافت شد` : undefined} />
        <KpiCard label="آزمون موفق" value={tests.data ? testOk : undefined} tone="success" icon={<CircleCheck size={16} />} isLoading={tests.isLoading} isError={tests.isError && !tests.data} caption={testCaption} />
        <KpiCard label="آزمون ناموفق" value={tests.data ? testFail : undefined} tone="danger" icon={<CircleX size={16} />} isLoading={tests.isLoading} isError={tests.isError && !tests.data} caption={testCaption} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <Panel title="فعالیت‌های اخیر" subtitle="جدیدترین رویدادهای ممیزی، فرمان و آزمون تجهیز در یک جریان" bodyClassName="">
          {failedSources.length > 0 && !feedFailedAll && (
            <div className="px-5 pt-4">
              <InlineNotice>دریافت «{failedSources.join("، ")}» ناموفق بود؛ رویدادهای این بخش در فهرست نیستند.</InlineNotice>
            </div>
          )}
          {feedLoading && (
            <ul className="space-y-3 p-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <li key={i} className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-1/3" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                  <Skeleton className="h-5 w-14" />
                </li>
              ))}
            </ul>
          )}
          {feedFailedAll && (
            <div className="p-5">
              <ApiErrorState
                error={audit.error}
                title="دریافت فعالیت‌ها ناموفق بود"
                onRetry={() => sources.forEach((s) => s.q.refetch())}
                isRetrying={sources.some((s) => s.q.isFetching)}
              />
            </div>
          )}
          {!feedLoading && !feedFailedAll && feed.length === 0 && <EmptyState title="رویدادی ثبت نشده است" />}
          {feed.length > 0 && (
            <ul className="divide-y divide-secondary-100">
              {feed.map((item) => (
                <FeedRow key={`${item.kind}-${item.log.id}`} item={item} onOpen={() => open(item)} />
              ))}
            </ul>
          )}
        </Panel>

        <div className="space-y-5">
          <Panel
            title="نیازمند توجه"
            subtitle={`فرمان‌های ناموفق ${hoursLabel(FAILED_HOURS_DEFAULT)} و آزمون‌های ناموفق اخیر`}
            bodyClassName=""
            actions={
              <Link to={`${LOGS_ROUTES.commands}?view=failed`} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                همه
                <ArrowLeft size={14} />
              </Link>
            }
          >
            {(failed.isLoading || tests.isLoading) && (
              <div className="space-y-2 p-5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            )}
            {!failed.isLoading && !tests.isLoading && attention.length === 0 && (
              <EmptyState
                icon={<CircleCheck size={22} />}
                title={failed.isError && tests.isError ? "داده‌ای دریافت نشد" : "مورد ناموفقی ثبت نشده است"}
              />
            )}
            {attention.length > 0 && (
              <ul className="divide-y divide-secondary-100">
                {attention.map((item) => (
                  <li key={`${item.kind}-${item.log.id}`}>
                    <button
                      type="button"
                      onClick={() => (item.kind === "command" ? setCommandRow(item.log) : setTestRow(item.log))}
                      className="flex w-full items-start gap-3 px-5 py-3 text-right transition hover:bg-red-50/40"
                    >
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-red-500" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold text-secondary-500">{KIND[item.kind].label}</span>
                          <Mono className="truncate font-semibold">
                            {item.kind === "command" ? item.log.command_type : (item.log.device_name ?? item.log.test_type)}
                          </Mono>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-red-600" dir="auto">
                          {item.log.error_message ?? "بدون پیام خطا"}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-secondary-500">{formatRelative(item.ts)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="دسترسی سریع" bodyClassName="p-3">
            <ul className="space-y-1">
              {[
                { to: LOGS_ROUTES.audit, label: "جستجو و فیلتر لاگ ممیزی", icon: <ScrollText size={16} /> },
                { to: LOGS_ROUTES.commands, label: "تاریخچه کامل فرمان‌ها", icon: <SquareTerminal size={16} /> },
                { to: `${LOGS_ROUTES.commands}?view=failed`, label: "فرمان‌های ناموفق", icon: <TriangleAlert size={16} /> },
                { to: LOGS_ROUTES.deviceTests, label: "نتایج آزمون تجهیزات", icon: <Cpu size={16} /> },
              ].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-secondary-800 transition hover:bg-secondary-100/70 hover:text-primary">
                    <span className="text-secondary-500">{l.icon}</span>
                    <span className="flex-1">{l.label}</span>
                    <ArrowLeft size={14} className="text-secondary-400" />
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>

      <AuditLogDrawer row={auditRow} onClose={() => setAuditRow(null)} onOpenUser={setActivityUser} />
      <UserActivityDrawer open={activityUser !== null} userId={activityUser} onClose={() => setActivityUser(null)} onOpenLog={setAuditRow} />
      <CommandLogDrawer log={commandRow} onClose={() => setCommandRow(null)} />
      <DeviceTestDrawer log={testRow} onClose={() => setTestRow(null)} />
    </div>
  );
}

