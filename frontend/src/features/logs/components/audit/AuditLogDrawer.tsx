import { UserSearch } from "lucide-react";
import type { AuditLog } from "../../types";
import { useAuditLogQuery } from "../../services/query";
import { EMPTY, formatDateTime, formatRelative } from "../../utils/format";
import Drawer, { DetailGrid, DrawerSection } from "../ui/Drawer";
import JsonViewer from "../ui/JsonViewer";
import { Mono, SeverityBadge, SuccessBadge, Tag } from "../ui/LogStatusBadge";
import { ApiErrorState, InlineNotice, Skeleton } from "../ui/States";

const KNOWN = new Set(["id", "service_name", "action", "user_id", "details", "created_at", "severity", "success"]);
const has = (obj: object, key: string) => Object.prototype.hasOwnProperty.call(obj, key);

interface Props {
  row: AuditLog | null;
  onClose: () => void;
  onOpenUser?: (userId: number) => void;
}

export default function AuditLogDrawer({ row, onClose, onOpenUser }: Props) {
  const logId = row?.id ?? null;
  const query = useAuditLogQuery(logId, row ?? undefined);
  const log = query.data;
  const isPlaceholder = query.isPlaceholderData;

  const extra = log ? Object.entries(log).filter(([k]) => !KNOWN.has(k)) : [];

  return (
    <Drawer
      open={logId !== null}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2">
          جزئیات لاگ ممیزی <Mono className="text-secondary-500">#{logId}</Mono>
        </span>
      }
      subtitle={log ? formatDateTime(log.created_at) : undefined}
    >
      {!log && query.isLoading && (
        <div className="space-y-4">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      )}

      {!log && query.isError && <ApiErrorState error={query.error} onRetry={() => query.refetch()} isRetrying={query.isFetching} />}

      {log && (
        <>
          {query.isError && (
            <div className="mb-4">
              <InlineNotice>دریافت رکورد کامل ناموفق بود؛ اطلاعات جدول نمایش داده می‌شود.</InlineNotice>
            </div>
          )}

          <DrawerSection title="اطلاعات رکورد" aside={isPlaceholder && query.isFetching ? <Skeleton className="h-3 w-16" /> : null}>
            <DetailGrid
              items={[
                { label: "شناسه", value: <Mono>{log.id}</Mono> },
                { label: "نام سرویس", value: log.service_name ? <Tag mono>{log.service_name}</Tag> : EMPTY },
                { label: "عملیات", value: <Mono className="break-all">{log.action}</Mono>, full: true },
                {
                  label: "شناسه کاربر",
                  value:
                    log.user_id !== null && log.user_id !== undefined ? (
                      <span className="inline-flex items-center gap-2">
                        <Mono>{log.user_id}</Mono>
                        {onOpenUser && (
                          <button
                            type="button"
                            onClick={() => onOpenUser(log.user_id as number)}
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-primary hover:bg-primary-50"
                          >
                            <UserSearch size={13} />
                            فعالیت کاربر
                          </button>
                        )}
                      </span>
                    ) : (
                      "سیستم / نامشخص"
                    ),
                },
                {
                  label: "زمان ثبت",
                  value: (
                    <span>
                      <span className="tabular-nums" dir="ltr">
                        {formatDateTime(log.created_at)}
                      </span>
                      <span className="ms-2 text-[11px] text-secondary-500">{formatRelative(log.created_at)}</span>
                    </span>
                  ),
                },
                ...(has(log, "severity") ? [{ label: "شدت", value: <SeverityBadge severity={log.severity} /> }] : []),
                ...(has(log, "success") ? [{ label: "وضعیت", value: <SuccessBadge success={log.success} /> }] : []),
                ...extra.map(([k, v]) => ({
                  label: k,
                  value:
                    v !== null && typeof v === "object" ? (
                      <JsonViewer value={v} />
                    ) : (
                      <Mono className="break-all">{v === null || v === undefined ? EMPTY : String(v)}</Mono>
                    ),
                  full: v !== null && typeof v === "object",
                })),
              ]}
            />
          </DrawerSection>

          <DrawerSection title="جزئیات (details)">
            <JsonViewer value={log.details} />
          </DrawerSection>
        </>
      )}
    </Drawer>
  );
}
