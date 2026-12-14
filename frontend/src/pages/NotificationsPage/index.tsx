import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Settings2,
  SlidersHorizontal,
} from "lucide-react";

import PageHeader from "@/core/components/common/PageHeader";
import PageLoader from "@/core/components/common/PageLoader";
import { Button } from "@/core/components/ui";
import {
  useDismissNotificationMutation,
  useMarkAllNotificationsAsReadMutation,
  useMarkNotificationsAsReadMutation,
  useUpdateNotificationPreferencesMutation,
} from "@/features/notifications/services/mutation";
import {
  useNotificationPreferencesQuery,
  useNotificationsQuery,
} from "@/features/notifications/services/query";
import type {
  INotification,
  INotificationPreferencesUpdate,
  NotificationPriority,
  NotificationType,
} from "@/features/notifications/interface";
import {
  NOTIFICATION_PRIORITIES,
  NOTIFICATION_TYPES,
  labelOfType,
  priorityLabels,
  resolveActionUrl,
  styleOfType,
  typeLabels,
} from "@/features/notifications/utils/presentation";
import {
  NotificationTypeIcon,
  PriorityPill,
} from "@/features/notifications/components/NotificationBadges";
import RealtimeStatus from "@/core/components/common/RealtimeStatus";
import { Link } from "react-router";

const pageSize = 20;
const priorities = NOTIFICATION_PRIORITIES;
const types = NOTIFICATION_TYPES;

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

function PreferenceSettings() {
  const { data, isLoading, isError, refetch } =
    useNotificationPreferencesQuery();
  const { mutateAsync: updatePreferences, isPending } =
    useUpdateNotificationPreferencesMutation();
  const [form, setForm] = useState<INotificationPreferencesUpdate | null>(null);

  useEffect(() => {
    if (!data) return;
    setForm({
      enable_info: data.enable_info,
      enable_warning: data.enable_warning,
      enable_error: data.enable_error,
      enable_success: data.enable_success,
      enable_alert: data.enable_alert,
      min_priority: data.min_priority,
      auto_dismiss_after_read: data.auto_dismiss_after_read,
      auto_dismiss_delay_minutes: data.auto_dismiss_delay_minutes,
      max_display_count: data.max_display_count,
    });
  }, [data]);

  if (isLoading) return <PageLoader compact title="دریافت تنظیمات اعلان‌ها" />;

  if (isError || !form) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-sm text-rose-700">
          دریافت تنظیمات اعلان‌ها ناموفق بود.
        </p>
        <Button className="mt-4" onClick={() => void refetch()}>
          تلاش دوباره
        </Button>
      </div>
    );
  }

  const toggle = (key: keyof INotificationPreferencesUpdate) => {
    setForm((current) =>
      current ? { ...current, [key]: !current[key] } : current,
    );
  };

  return (
    <form
      className="space-y-6"
      onSubmit={async (event) => {
        event.preventDefault();
        await updatePreferences(form);
      }}
    >
      <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-bold text-gray-900">دسته‌های اعلان</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {types.map((type) => {
            const key =
              `enable_${type}` as keyof INotificationPreferencesUpdate;
            return (
              <label
                key={type}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3"
              >
                <input
                  type="checkbox"
                  checked={Boolean(form[key])}
                  onChange={() => toggle(key)}
                  className="h-4 w-4 accent-primary"
                />
                <span className="text-sm text-gray-700">
                  {typeLabels[type]}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-bold text-gray-900">نمایش و نگهداری</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <label className="block text-sm text-gray-700">
            حداقل اولویت
            <select
              value={form.min_priority}
              onChange={(event) =>
                setForm({
                  ...form,
                  min_priority: event.target.value as NotificationPriority,
                })
              }
              className="mt-2 h-11 w-full rounded-lg border border-gray-300 bg-white px-3 outline-none focus:border-primary"
            >
              {priorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priorityLabels[priority]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-gray-700">
            حداکثر تعداد اعلان نمایشی
            <input
              type="number"
              min={1}
              value={form.max_display_count}
              onChange={(event) =>
                setForm({
                  ...form,
                  max_display_count: Number(event.target.value),
                })
              }
              className="mt-2 h-11 w-full rounded-lg border border-gray-300 px-3 outline-none focus:border-primary"
            />
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-700 sm:col-span-2">
            <input
              type="checkbox"
              checked={form.auto_dismiss_after_read}
              onChange={() => toggle("auto_dismiss_after_read")}
              className="h-4 w-4 accent-primary"
            />
            پس از خواندن، اعلان به‌صورت خودکار بسته شود
          </label>
          <label className="block text-sm text-gray-700">
            تأخیر بستن خودکار (دقیقه)
            <input
              type="number"
              min={0}
              disabled={!form.auto_dismiss_after_read}
              value={form.auto_dismiss_delay_minutes}
              onChange={(event) =>
                setForm({
                  ...form,
                  auto_dismiss_delay_minutes: Number(event.target.value),
                })
              }
              className="mt-2 h-11 w-full rounded-lg border border-gray-300 px-3 outline-none focus:border-primary disabled:bg-gray-100"
            />
          </label>
        </div>
      </section>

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
  );
}

function ActionLink({ url }: { url: string | null }) {
  const action = resolveActionUrl(url);
  if (!action) return null;
  const cls = "font-medium text-primary hover:underline";
  return "internal" in action ? (
    <Link to={action.internal} className={cls}>
      مشاهده مرتبط
    </Link>
  ) : (
    <a href={action.external} target="_blank" rel="noopener noreferrer" className={cls}>
      مشاهده مرتبط
    </a>
  );
}

function NotificationRow({
  notification,
  selected,
  onSelect,
  onRead,
  onDismiss,
  isMarkingRead,
  isDismissing,
}: {
  notification: INotification;
  selected: boolean;
  onSelect: (id: number, checked: boolean) => void;
  onRead: (id: number) => void;
  onDismiss: (id: number) => void;
  isMarkingRead: boolean;
  isDismissing: boolean;
}) {
  return (
    <article
      className={`flex gap-3 px-4 py-4 transition-colors sm:px-5 ${notification.is_read ? "bg-white" : "bg-sky-50/40"}`}
    >
      <input
        type="checkbox"
        aria-label={`انتخاب ${notification.title}`}
        checked={selected}
        onChange={(event) => onSelect(notification.id, event.target.checked)}
        className="mt-1 h-4 w-4 shrink-0 accent-primary"
      />
      <NotificationTypeIcon type={notification.type} className="h-9 w-9" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3
            className={`text-sm ${notification.is_read ? "font-medium text-gray-800" : "font-bold text-gray-950"}`}
          >
            {notification.title}
          </h3>
          {!notification.is_read && (
            <span
              className="h-2 w-2 rounded-full bg-sky-500"
              title="خوانده‌نشده"
            />
          )}
          <span
            className={`rounded-full px-2 py-0.5 text-xs ring-1 ring-inset ${styleOfType(notification.type)}`}
          >
            {labelOfType(notification.type)}
          </span>
          <PriorityPill priority={notification.priority} />
        </div>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
          {notification.message}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400">
          <time dateTime={notification.created_at}>
            {formatDate(notification.created_at)}
          </time>
          {notification.source_type && (
            <span>
              {notification.source_type}
              {notification.source_id ? ` #${notification.source_id}` : ""}
            </span>
          )}
          <ActionLink url={notification.action_url} />
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-start gap-2 sm:flex-col">
        {!notification.is_read && (
          <button
            type="button"
            disabled={isMarkingRead}
            onClick={() => onRead(notification.id)}
            className="inline-flex min-h-9 items-center justify-center rounded-md border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            ثبت به‌عنوان خوانده‌شده
          </button>
        )}
        <button
          type="button"
          disabled={isDismissing}
          onClick={() => onDismiss(notification.id)}
          className="inline-flex min-h-9 items-center justify-center rounded-md border border-gray-300 bg-white px-3 text-xs font-medium text-gray-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          حذف از فهرست
        </button>
      </div>
    </article>
  );
}

export default function NotificationsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"notifications" | "preferences">(
    "notifications",
  );
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [includeDismissed, setIncludeDismissed] = useState(false);
  const [type, setType] = useState<NotificationType | "">("");
  const [priority, setPriority] = useState<NotificationPriority | "">("");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const filters = {
    unread_only: unreadOnly,
    include_dismissed: includeDismissed,
    type: type || undefined,
    priority: priority || undefined,
    page,
    page_size: pageSize,
  };
  const { data, isLoading, isError, refetch } = useNotificationsQuery(filters);
  const { mutateAsync: markRead, isPending: isMarkingRead } =
    useMarkNotificationsAsReadMutation();
  const { mutateAsync: markAllRead, isPending: isMarkingAllRead } =
    useMarkAllNotificationsAsReadMutation();
  const { mutateAsync: dismiss, isPending: isDismissing } =
    useDismissNotificationMutation();
  const notifications = data?.items ?? [];
  const pageCount = Math.max(1, Math.ceil((data?.total ?? 0) / pageSize));

  const refreshNotifications = async () => {
    setSelectedIds([]);
    await queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  const handleMarkRead = async (ids: number[]) => {
    if (!ids.length) return;
    await markRead(ids);
    await refreshNotifications();
  };

  const handleMarkAllRead = async () => {
    await markAllRead();
    await refreshNotifications();
  };

  const handleDismiss = async (id: number) => {
    await dismiss(id);
    await refreshNotifications();
  };

  return (
    <div dir="rtl" className="min-h-full w-full p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1500px] space-y-6">
        <PageHeader
          title="اعلانات"
          description="پیگیری اعلان‌های سامانه و مدیریت نحوه دریافت آن‌ها"
          icon={<Bell size={26} strokeWidth={1.8} />}
          badgeLabel={`${(data?.unread_count ?? 0).toLocaleString("fa-IR")} خوانده‌نشده`}
          actionLabel={
            activeTab === "notifications" ? "همه خوانده شد" : undefined
          }
          actionIcon={<CheckCheck size={18} />}
          onAction={
            activeTab === "notifications"
              ? () => void handleMarkAllRead()
              : undefined
          }
        />

        <div
          className="flex gap-1 border-b border-gray-200"
          role="tablist"
          aria-label="بخش اعلانات"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "notifications"}
            onClick={() => setActiveTab("notifications")}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium ${activeTab === "notifications" ? "border-primary text-primary" : "border-transparent text-gray-500 hover:text-gray-800"}`}
          >
            <Bell size={17} /> اعلان‌ها
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "preferences"}
            onClick={() => setActiveTab("preferences")}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium ${activeTab === "preferences" ? "border-primary text-primary" : "border-transparent text-gray-500 hover:text-gray-800"}`}
          >
            <Settings2 size={17} /> تنظیمات
          </button>
        </div>

        {activeTab === "preferences" ? (
          <PreferenceSettings />
        ) : (
          <>
            <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-800">
                <SlidersHorizontal size={17} /> فیلتر اعلان‌ها
              </div>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="flex flex-wrap gap-4">
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      checked={unreadOnly}
                      onChange={(event) => {
                        setUnreadOnly(event.target.checked);
                        setPage(1);
                      }}
                      className="h-4 w-4 accent-primary"
                    />
                    فقط خوانده‌نشده
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      checked={includeDismissed}
                      onChange={(event) => {
                        setIncludeDismissed(event.target.checked);
                        setPage(1);
                      }}
                      className="h-4 w-4 accent-primary"
                    />
                    نمایش بسته‌شده‌ها
                  </label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:w-[460px]">
                  <select
                    aria-label="نوع اعلان"
                    value={type}
                    onChange={(event) => {
                      setType(event.target.value as NotificationType | "");
                      setPage(1);
                    }}
                    className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:border-primary"
                  >
                    <option value="">همه نوع‌ها</option>
                    {types.map((item) => (
                      <option key={item} value={item}>
                        {typeLabels[item]}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="اولویت اعلان"
                    value={priority}
                    onChange={(event) => {
                      setPriority(
                        event.target.value as NotificationPriority | "",
                      );
                      setPage(1);
                    }}
                    className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:border-primary"
                  >
                    <option value="">همه اولویت‌ها</option>
                    {priorities.map((item) => (
                      <option key={item} value={item}>
                        {priorityLabels[item]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {selectedIds.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3">
                <span className="text-sm text-sky-900">
                  {selectedIds.length.toLocaleString("fa-IR")} اعلان انتخاب شده
                </span>
                <Button
                  size="sm"
                  isLoading={isMarkingRead}
                  onClick={() => void handleMarkRead(selectedIds)}
                  startContent={<Check size={16} />}
                >
                  علامت‌گذاری به‌عنوان خوانده‌شده
                </Button>
              </div>
            )}

            <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              {isLoading ? (
                <PageLoader compact title="دریافت اعلان‌ها" />
              ) : isError ? (
                <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
                  <p className="text-sm text-gray-600">
                    دریافت اعلان‌ها با خطا مواجه شد.
                  </p>
                  <Button className="mt-4" onClick={() => void refetch()}>
                    تلاش دوباره
                  </Button>
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                    <BellOff size={22} />
                  </div>
                  <h2 className="mt-4 text-base font-semibold text-gray-900">
                    اعلانی برای نمایش وجود ندارد
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    فیلترها را تغییر دهید یا بعداً دوباره بررسی کنید.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 text-xs text-gray-500 sm:px-5">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      {(data?.total ?? 0).toLocaleString("fa-IR")} اعلان
                      <RealtimeStatus channel="notifications" eventLabel="آخرین اعلان" />
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIds(
                          selectedIds.length === notifications.length
                            ? []
                            : notifications.map((item) => item.id),
                        )
                      }
                      className="font-medium text-primary hover:underline"
                    >
                      {selectedIds.length === notifications.length
                        ? "لغو انتخاب همه"
                        : "انتخاب همه این صفحه"}
                    </button>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {notifications.map((notification) => (
                      <NotificationRow
                        key={notification.id}
                        notification={notification}
                        selected={selectedIds.includes(notification.id)}
                        onSelect={(id, checked) =>
                          setSelectedIds((current) =>
                            checked
                              ? [...current, id]
                              : current.filter(
                                  (selectedId) => selectedId !== id,
                                ),
                          )
                        }
                        onRead={(id) => void handleMarkRead([id])}
                        onDismiss={(id) => void handleDismiss(id)}
                        isMarkingRead={isMarkingRead}
                        isDismissing={isDismissing}
                      />
                    ))}
                  </div>
                  <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <span className="text-xs text-gray-500">
                      صفحه {page.toLocaleString("fa-IR")} از{" "}
                      {pageCount.toLocaleString("fa-IR")}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={page <= 1 || isDismissing || isMarkingAllRead}
                        onClick={() =>
                          setPage((current) => Math.max(1, current - 1))
                        }
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronRight size={16} /> قبلی
                      </button>
                      <button
                        type="button"
                        disabled={
                          page >= pageCount || isDismissing || isMarkingAllRead
                        }
                        onClick={() =>
                          setPage((current) => Math.min(pageCount, current + 1))
                        }
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        بعدی <ChevronLeft size={16} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </section>
            {(isDismissing || isMarkingAllRead) && (
              <span className="sr-only" role="status">
                در حال ذخیره تغییرات
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}
