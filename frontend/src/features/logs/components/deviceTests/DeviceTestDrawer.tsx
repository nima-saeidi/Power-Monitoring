import { CircleCheck, CircleX } from "lucide-react";
import type { DeviceTestLog } from "../../types";
import { EMPTY, formatDateTime, formatMs, formatRelative } from "../../utils/format";
import Drawer, { DetailGrid, DrawerSection } from "../ui/Drawer";
import { Mono, SuccessBadge, Tag } from "../ui/LogStatusBadge";

const dash = <span className="text-secondary-400">{EMPTY}</span>;
const id = (v: number | null) => (v === null || v === undefined ? dash : <Mono>{v}</Mono>);

export default function DeviceTestDrawer({ log, onClose }: { log: DeviceTestLog | null; onClose: () => void }) {
  return (
    <Drawer
      open={!!log}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2">
          نتیجه آزمون تجهیز <Mono className="text-secondary-500">#{log?.id}</Mono>
        </span>
      }
      subtitle={log ? formatDateTime(log.timestamp) : undefined}
      headerExtra={log ? <SuccessBadge success={log.success} /> : null}
    >
      {log && (
        <>
          <div
            className={`mb-5 flex items-center gap-3 rounded-2xl border p-4 ${
              log.success ? "border-emerald-100 bg-emerald-50/60" : "border-red-100 bg-red-50/60"
            }`}
          >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${log.success ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"}`}>
              {log.success ? <CircleCheck size={20} /> : <CircleX size={20} />}
            </span>
            <div className="min-w-0">
              <p className={`text-sm font-bold ${log.success ? "text-emerald-700" : "text-red-700"}`}>
                {log.success ? "ارتباط با تجهیز برقرار شد" : "آزمون تجهیز ناموفق بود"}
              </p>
              {log.error_message && (
                <p className="mt-1 break-words font-mono text-[12px] text-red-700" dir="auto">
                  {log.error_message}
                </p>
              )}
            </div>
          </div>

          <DrawerSection title="تجهیز">
            <DetailGrid
              items={[
                { label: "نام تجهیز", value: log.device_name ? <span dir="auto">{log.device_name}</span> : dash },
                { label: "نوع آزمون", value: <Tag mono>{log.test_type}</Tag> },
                { label: "آدرس IP", value: log.ip_address ? <Mono>{log.ip_address}</Mono> : dash },
                { label: "پورت", value: id(log.port) },
                { label: "شناسه پست", value: id(log.post_id) },
                { label: "شناسه فیدر", value: id(log.feeder_id) },
              ]}
            />
          </DrawerSection>

          <DrawerSection title="نتیجه">
            <DetailGrid
              items={[
                { label: "وضعیت", value: <SuccessBadge success={log.success} /> },
                { label: "زمان پاسخ", value: <Mono>{formatMs(log.response_time_ms)}</Mono> },
                { label: "آزمون‌کننده (شناسه کاربر)", value: log.tested_by_user_id !== null ? <Mono>#{log.tested_by_user_id}</Mono> : dash },
                {
                  label: "زمان آزمون",
                  value: (
                    <span>
                      <span dir="ltr" className="tabular-nums">
                        {formatDateTime(log.timestamp)}
                      </span>
                      <span className="ms-2 text-[11px] text-secondary-500">{formatRelative(log.timestamp)}</span>
                    </span>
                  ),
                },
                {
                  label: "پیام خطا",
                  value: log.error_message ? (
                    <span className="break-words font-mono text-[12px]" dir="auto">
                      {log.error_message}
                    </span>
                  ) : (
                    dash
                  ),
                  full: true,
                },
              ]}
            />
          </DrawerSection>
        </>
      )}
    </Drawer>
  );
}
