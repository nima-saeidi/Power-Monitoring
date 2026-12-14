import { useEffect, useState } from "react";
import { Activity, Bell, Check, FileText, Settings2, Shield } from "lucide-react";

import PageHeader from "@/core/components/common/PageHeader";
import PageLoader from "@/core/components/common/PageLoader";
import { AddToast, Button } from "@/core/components/ui";
import type { ISystemSettings, ISystemSettingsUpdate } from "@/features/settings/interface";
import { useUpdateSystemSettingsMutation } from "@/features/settings/services/mutation";
import { useSystemSettingsQuery } from "@/features/settings/services/query";
import NotificationPreferences from "@/features/alerts/components/NotificationPreferences";

const settingGroups: {
  title: string;
  icon: typeof Shield;
  fields: {
    key: keyof ISystemSettingsUpdate;
    label: string;
    unit: string;
    min: number;
    step?: number | "any";
  }[];
}[] = [
  {
    title: "امنیت و نشست کاربران",
    icon: Shield,
    fields: [
      { key: "access_token_expire_minutes", label: "اعتبار توکن دسترسی", unit: "دقیقه", min: 1 },
      { key: "max_login_attempts", label: "حداکثر تلاش ورود", unit: "بار", min: 1 },
      { key: "lockout_duration_minutes", label: "مدت قفل حساب", unit: "دقیقه", min: 1 },
      { key: "session_timeout_minutes", label: "مهلت نشست کاربر", unit: "دقیقه", min: 1 },
    ],
  },
  {
    title: "پایش و ارتباط با تجهیزات",
    icon: Activity,
    fields: [
      { key: "critical_threshold", label: "آستانه بحرانی", unit: "", min: 0, step: "any" },
      { key: "warning_threshold", label: "آستانه هشدار", unit: "", min: 0, step: "any" },
      { key: "polling_interval", label: "فاصله پایش", unit: "ثانیه", min: 1 },
      { key: "max_telemetry_failures", label: "حداکثر خطای تله‌متری", unit: "بار", min: 1 },
      { key: "modbus_timeout", label: "مهلت ارتباط Modbus", unit: "ثانیه", min: 1 },
      { key: "modbus_retry_count", label: "تعداد تلاش مجدد Modbus", unit: "بار", min: 0 },
      { key: "feeder_offline_retry_interval", label: "فاصله تلاش مجدد فیدر آفلاین", unit: "ثانیه", min: 1 },
    ],
  },
  {
    title: "اعلان‌ها",
    icon: Bell,
    fields: [
      { key: "notification_retry_attempts", label: "تلاش مجدد ارسال اعلان", unit: "بار", min: 0 },
      { key: "notification_cooldown_seconds", label: "فاصله تکرار اعلان", unit: "ثانیه", min: 0 },
    ],
  },
  {
    title: "گزارش و خروجی",
    icon: FileText,
    fields: [
      { key: "report_generation_timeout", label: "مهلت تولید گزارش", unit: "ثانیه", min: 1 },
      { key: "max_export_records", label: "حداکثر رکورد خروجی", unit: "رکورد", min: 1 },
    ],
  },
];

const toFormValues = (
  settings: ISystemSettings,
): Record<keyof ISystemSettingsUpdate, string> => {
  const entries = settingGroups.flatMap((group) =>
    group.fields.map(({ key }) => [key, String(settings[key])] as const),
  );
  return Object.fromEntries(entries) as Record<keyof ISystemSettingsUpdate, string>;
};

export default function SettingsPage() {
  const { data, isLoading, isError, refetch } = useSystemSettingsQuery();
  const { mutate: updateSettings, isPending } = useUpdateSystemSettingsMutation();
  const [form, setForm] = useState<Record<keyof ISystemSettingsUpdate, string> | null>(null);

  useEffect(() => {
    if (data) setForm(toFormValues(data));
  }, [data]);

  return (
    <main className="space-y-6">
      <PageHeader
        title="تنظیمات سامانه"
        description="مدیریت مقادیر امنیتی، پایش، اعلان‌ها و گزارش‌ها"
        icon={<Settings2 size={22} />}
      />

      <NotificationPreferences />

      {isLoading ? (
        <PageLoader compact title="دریافت تنظیمات سامانه" />
      ) : isError || !form ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
          <p className="text-sm text-rose-700">دریافت تنظیمات سامانه ناموفق بود.</p>
          <Button className="mt-4" onClick={() => void refetch()}>
            تلاش دوباره
          </Button>
        </div>
      ) : (
      <form
        className="space-y-5 "
        onSubmit={(event) => {
          event.preventDefault();
          const settings = Object.fromEntries(
            settingGroups.flatMap((group) =>
              group.fields.map(({ key }) => [key, Number(form[key])]),
            ),
          ) as ISystemSettingsUpdate;

          updateSettings(settings, {
            onSuccess: (updatedSettings) => {
              setForm(toFormValues(updatedSettings));
              AddToast({ title: "تنظیمات با موفقیت ذخیره شد", color: "success" });
            },
          });
        }}
      >
        {settingGroups.map(({ title, icon: Icon, fields }) => (
          <section
            key={title}
            className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6"
          >
            <h2 className="flex items-center gap-2 text-base font-bold text-gray-900">
              <Icon size={19} className="text-primary" />
              {title}
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {fields.map(({ key, label, unit, min, step = 1 }) => (
                <label key={key} className="block text-sm text-gray-700">
                  <span>{label}{unit ? ` (${unit})` : ""}</span>
                  <input
                    type="number"
                    dir="ltr"
                    required
                    min={min}
                    step={step}
                    value={form[key]}
                    onChange={(event) =>
                      setForm({ ...form, [key]: event.target.value })
                    }
                    className="mt-2 h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-left outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  />
                </label>
              ))}
            </div>
          </section>
        ))}

        <div className="flex justify-end">
          <Button
            type="submit"
            isLoading={isPending}
            startContent={<Check size={17} />}
          >
            ذخیره تنظیمات
          </Button>
        </div>
      </form>
      )}
    </main>
  );
}