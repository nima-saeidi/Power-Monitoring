import { useState } from "react";
import type { ReactNode } from "react";
import {
  AtSign,
  CalendarDays,
  KeyRound,
  LockKeyhole,
  Pencil,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import PageHeader from "@/core/components/common/PageHeader";
import PageLoader from "@/core/components/common/PageLoader";
import { Button } from "@/core/components/ui";
import { useCurrentProfileQuery } from "@/features/auth/services/query";
import ChangePasswordModal from "./ChangePasswordModal";
import ProfileEditModal from "./ProfileEditModal";

const roleLabel = (role: string) => {
  const labels: Record<string, string> = {
    admin: "مدیر سیستم",
    operator: "اپراتور فنی",
    technical_operator: "اپراتور فنی",
    viewer: "ناظر",
    user: "کاربر عادی",
  };
  return labels[role] ?? role;
};

const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("fa-IR");
};

const InfoItem = ({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) => (
  <div className="flex min-w-0 items-start gap-3 rounded-xl bg-gray-50 p-4">
    <span className="mt-0.5 shrink-0 text-primary">{icon}</span>
    <div className="min-w-0">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-gray-800">
        {value}
      </p>
    </div>
  </div>
);

export default function ProfilePage() {
  const {
    data: profile,
    isLoading,
    isError,
    refetch,
  } = useCurrentProfileQuery();
  const [activeForm, setActiveForm] = useState<"profile" | "password" | null>(
    null,
  );

  if (isLoading) {
    return (
      <PageLoader title="در حال دریافت پروفایل" message="لطفاً صبر کنید..." />
    );
  }

  if (isError || !profile) {
    return (
      <div
        dir="rtl"
        className="flex min-h-[420px] flex-col items-center justify-center gap-4 p-6 text-center"
      >
        <p className="text-sm text-gray-600">
          دریافت اطلاعات پروفایل با خطا مواجه شد.
        </p>
        <Button onClick={() => void refetch()}>تلاش دوباره</Button>
      </div>
    );
  }

  const isLocked = Boolean(
    profile.locked_until &&
    new Date(profile.locked_until).getTime() > Date.now(),
  );

  return (
    <div dir="rtl" className="w-full min-h-full p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <PageHeader
          title="حساب کاربری"
          description="مشاهده و به‌روزرسانی اطلاعات حساب و امنیت ورود"
          icon={<UserRound size={27} strokeWidth={1.8} />}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="bordered"
            startContent={<Pencil size={16} />}
            onClick={() => setActiveForm("profile")}
          >
            ویرایش اطلاعات
          </Button>
          <Button
            type="button"
            variant="bordered"
            startContent={<KeyRound size={16} />}
            onClick={() => setActiveForm("password")}
          >
            تغییر رمز عبور
          </Button>
        </div>

        <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 bg-gradient-to-l from-primary-50 to-white p-5 sm:flex-row sm:items-center sm:p-7">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-primary-700">
              <UserRound size={31} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-gray-900">
                {profile.name}
              </h2>
              <p dir="ltr" className="mt-1 text-right text-sm text-gray-500">
                {profile.email}
              </p>
            </div>
            <span
              className={`mr-0 inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1.5 text-xs font-semibold sm:mr-auto ${profile.is_active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`}
            >
              <span
                className={`h-2 w-2 rounded-full ${profile.is_active ? "bg-emerald-500" : "bg-gray-400"}`}
              />
              {profile.is_active ? "حساب فعال" : "حساب غیرفعال"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-3">
            <InfoItem
              icon={<UserRound size={17} />}
              label="شناسه کاربر"
              value={profile.id.toLocaleString("fa-IR")}
            />
            <InfoItem
              icon={<AtSign size={17} />}
              label="ایمیل"
              value={profile.email}
            />
            <InfoItem
              icon={<Phone size={17} />}
              label="شماره تماس"
              value={profile.phone_number || "ثبت نشده"}
            />
            <InfoItem
              icon={<ShieldCheck size={17} />}
              label="نقش"
              value={roleLabel(profile.role)}
            />
            <InfoItem
              icon={<CalendarDays size={17} />}
              label="تاریخ ایجاد حساب"
              value={formatDate(profile.created_at)}
            />
            <InfoItem
              icon={<LockKeyhole size={17} />}
              label="ورود ناموفق"
              value={profile.failed_login_attempts.toLocaleString("fa-IR")}
            />
          </div>

          {(isLocked || profile.sms_notification_enabled) && (
            <div className="flex flex-wrap gap-2 border-t border-gray-100 px-5 py-4 sm:px-7">
              {profile.sms_notification_enabled && (
                <span className="rounded-lg bg-sky-50 px-3 py-1.5 text-xs text-sky-700">
                  اعلان پیامکی فعال
                </span>
              )}
              {isLocked && (
                <span className="rounded-lg bg-red-50 px-3 py-1.5 text-xs text-red-700">
                  حساب تا {formatDate(profile.locked_until!)} قفل است
                </span>
              )}
            </div>
          )}

        </section>

        <ProfileEditModal
          isOpen={activeForm === "profile"}
          onClose={() => setActiveForm(null)}
          name={profile.name}
          phoneNumber={profile.phone_number}
          email={profile.email}
        />
        <ChangePasswordModal
          isOpen={activeForm === "password"}
          onClose={() => setActiveForm(null)}
        />
      </div>
    </div>
  );
}
