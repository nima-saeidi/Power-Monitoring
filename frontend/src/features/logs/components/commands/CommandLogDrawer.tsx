import type { CommandLog } from "../../types";
import { EMPTY, formatDateTime, formatMs, formatRelative } from "../../utils/format";
import Drawer, { DetailGrid, DrawerSection } from "../ui/Drawer";
import JsonViewer from "../ui/JsonViewer";
import { Mono, SuccessBadge, Tag } from "../ui/LogStatusBadge";

const val = (v: string | number | null | undefined) =>
  v === null || v === undefined || v === "" ? <span className="text-secondary-400">{EMPTY}</span> : <Mono>{v}</Mono>;

const modbus = (code: number | null) =>
  code === null ? (
    <span className="text-secondary-400">{EMPTY}</span>
  ) : (
    <Mono>
      {code} <span className="text-secondary-500">(0x{code.toString(16).toUpperCase().padStart(2, "0")})</span>
    </Mono>
  );

export default function CommandLogDrawer({ log, onClose }: { log: CommandLog | null; onClose: () => void }) {
  return (
    <Drawer
      open={!!log}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2">
          جزئیات فرمان <Mono className="text-secondary-500">#{log?.id}</Mono>
        </span>
      }
      subtitle={log ? formatDateTime(log.timestamp) : undefined}
      headerExtra={log ? <SuccessBadge success={log.success} /> : null}
    >
      {log && (
        <>
          {!log.success && (log.error_message || log.error_code) && (
            <div role="alert" className="mb-5 rounded-2xl border border-red-100 bg-red-50/60 p-4">
              <p className="text-xs font-bold text-red-700">
                خطای اجرای فرمان
                {log.error_code && (
                  <span className="ms-2 rounded-md bg-white px-1.5 py-0.5 font-mono text-[11px] text-red-600 ring-1 ring-red-100" dir="ltr">
                    {log.error_code}
                  </span>
                )}
              </p>
              {log.error_message && (
                <p className="mt-2 break-words font-mono text-[12px] leading-5 text-red-700" dir="auto">
                  {log.error_message}
                </p>
              )}
            </div>
          )}

          <DrawerSection title="اطلاعات فرمان">
            <DetailGrid
              items={[
                { label: "نوع فرمان", value: <Tag mono>{log.command_type}</Tag> },
                { label: "وضعیت", value: <SuccessBadge success={log.success} /> },
                { label: "هدف", value: val(log.target), full: true },
                { label: "شناسه پست", value: val(log.post_id) },
                { label: "شناسه فیدر", value: val(log.feeder_id) },
                { label: "زمان پاسخ", value: <Mono>{formatMs(log.response_time_ms)}</Mono> },
                {
                  label: "زمان ثبت",
                  value: (
                    <span>
                      <span dir="ltr" className="tabular-nums">
                        {formatDateTime(log.timestamp)}
                      </span>
                      <span className="ms-2 text-[11px] text-secondary-500">{formatRelative(log.timestamp)}</span>
                    </span>
                  ),
                },
              ]}
            />
          </DrawerSection>

          <DrawerSection title="کاربر و مبدأ">
            <DetailGrid
              items={[
                { label: "نام کاربری", value: log.username ? <span dir="auto">{log.username}</span> : val(null) },
                { label: "شناسه کاربر", value: val(log.user_id) },
                { label: "آدرس IP", value: val(log.ip_address) },
              ]}
            />
          </DrawerSection>

          <DrawerSection title="Modbus">
            <DetailGrid
              items={[
                { label: "تابع Modbus", value: modbus(log.modbus_function) },
                { label: "آدرس رجیستر", value: val(log.register_address) },
                { label: "کد خطا", value: val(log.error_code) },
                {
                  label: "پیام خطا",
                  value: log.error_message ? (
                    <span className="break-words font-mono text-[12px]" dir="auto">
                      {log.error_message}
                    </span>
                  ) : (
                    val(null)
                  ),
                  full: true,
                },
              ]}
            />
          </DrawerSection>

          <DrawerSection title="پارامترها (parameters)">
            <JsonViewer value={log.parameters} emptyLabel="پارامتری ارسال نشده است" />
          </DrawerSection>

          <DrawerSection title="پاسخ (response)">
            <JsonViewer value={log.response} emptyLabel="پاسخی ثبت نشده است" />
          </DrawerSection>
        </>
      )}
    </Drawer>
  );
}
