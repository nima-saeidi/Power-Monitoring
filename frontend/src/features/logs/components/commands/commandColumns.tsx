import type { CommandLog } from "../../types";
import { EMPTY, formatDateTime, formatMs, toEpoch } from "../../utils/format";
import type { Column } from "../ui/DataTable";
import { Mono, SuccessBadge, Tag } from "../ui/LogStatusBadge";

const dash = <span className="text-secondary-400">{EMPTY}</span>;
const id = (v: number | null) => (v === null || v === undefined ? dash : <Mono>{v}</Mono>);

const user = (r: CommandLog) =>
  r.username || r.user_id !== null ? (
    <div className="min-w-0 leading-tight">
      <div className="truncate text-[13px] font-medium text-secondary-900" dir="auto">
        {r.username ?? EMPTY}
      </div>
      {r.user_id !== null && <Mono className="text-[11px] text-secondary-500">#{r.user_id}</Mono>}
    </div>
  ) : (
    <span className="text-[11px] text-secondary-400">سیستم</span>
  );

const errorCell = (r: CommandLog) =>
  r.error_message ? (
    <span className="block max-w-[260px] truncate text-[12px] text-red-600" title={r.error_message} dir="auto">
      {r.error_message}
    </span>
  ) : (
    dash
  );

const C = {
  id: { key: "id", header: "شناسه", cell: (r) => <Mono className="text-secondary-500">#{r.id}</Mono>, sortValue: (r) => r.id },
  user: { key: "user", header: "کاربر", cell: user, sortValue: (r) => r.username ?? r.user_id },
  ip: { key: "ip", header: "آدرس IP", cell: (r) => (r.ip_address ? <Mono>{r.ip_address}</Mono> : dash), sortValue: (r) => r.ip_address },
  type: { key: "type", header: "نوع فرمان", cell: (r) => <Tag mono>{r.command_type}</Tag>, sortValue: (r) => r.command_type },
  post: { key: "post", header: "پست", cell: (r) => id(r.post_id), sortValue: (r) => r.post_id },
  feeder: { key: "feeder", header: "فیدر", cell: (r) => id(r.feeder_id), sortValue: (r) => r.feeder_id },
  target: {
    key: "target",
    header: "هدف",
    cell: (r) => (r.target ? <Mono className="block max-w-[180px] truncate">{r.target}</Mono> : dash),
    sortValue: (r) => r.target,
  },
  status: { key: "status", header: "وضعیت", cell: (r) => <SuccessBadge success={r.success} />, sortValue: (r) => r.success },
  time: {
    key: "rt",
    header: "زمان پاسخ",
    cell: (r) => <Mono className="whitespace-nowrap">{formatMs(r.response_time_ms)}</Mono>,
    sortValue: (r) => r.response_time_ms,
  },
  error: { key: "error", header: "پیام خطا", cell: errorCell, sortValue: (r) => r.error_message },
  ts: {
    key: "ts",
    header: "زمان",
    cell: (r) => (
      <span dir="ltr" className="whitespace-nowrap text-[12px] tabular-nums text-secondary-700">
        {formatDateTime(r.timestamp)}
      </span>
    ),
    sortValue: (r) => toEpoch(r.timestamp),
  },
} satisfies Record<string, Column<CommandLog>>;

export const commandColumns: Column<CommandLog>[] = [
  C.id,
  C.user,
  C.ip,
  C.type,
  C.post,
  C.feeder,
  C.target,
  C.status,
  C.time,
  C.error,
  C.ts,
];

export const failedCommandColumns: Column<CommandLog>[] = [C.id, C.type, C.target, C.user, C.error, C.ts, C.time];
