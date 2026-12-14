import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, BellOff, Check, ExternalLink, Volume2, VolumeX, X } from "lucide-react";
import RealtimeStatus from "@/core/components/common/RealtimeStatus";
import { entityPath } from "@/core/routes/appPathGuard";
import { useAuthStore, UserRole } from "@/zustand/store/authStore";
import AlertHistoryPanel from "@/features/alerts/components/AlertHistoryPanel";
import { isVisibleInHistory, useAlertStore } from "@/features/alerts/store/alertStore";
import { useAlertPreferences } from "@/features/alerts/store/preferencesStore";
import type { INotification, INotificationFilters } from "../interface";
import { useDismissNotificationMutation, useMarkNotificationsAsReadMutation } from "../services/mutation";
import { useNotificationsQuery } from "../services/query";
import { NOTIFICATIONS_KEY } from "../utils/cache";
import { labelOfType, resolveActionUrl } from "../utils/presentation";
import { NotificationTypeIcon, PriorityPill } from "./NotificationBadges";

type Tab = "notifications" | "live";
type NotificationFilter = "all" | "unread" | "critical" | "warning" | "info";

const BASE: INotificationFilters = { unread_only: false, include_dismissed: false, page: 1, page_size: 10 };
const FILTERS: Record<NotificationFilter, { label: string; params: INotificationFilters }> = {
  all: { label: "همه", params: BASE },
  unread: { label: "خوانده‌نشده", params: { ...BASE, unread_only: true } },
  critical: { label: "بحرانی", params: { ...BASE, priority: "critical" } },
  warning: { label: "هشدار", params: { ...BASE, priority: "high" } },
  info: { label: "اطلاع‌رسانی", params: { ...BASE, type: "info" } },
};
const PAGE_ROLES: string[] = [UserRole.ADMIN, UserRole.OPERATOR];

const relative = (iso: string) => {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  const s = Math.max(0, Math.round((Date.now() - t) / 1000));
  if (s < 60) return "لحظاتی پیش";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} دقیقه پیش`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} ساعت پیش`;
  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(t));
};

function Item({
  n,
  onRead,
  onDismiss,
  onOpen,
  canOpen,
  busy,
}: {
  n: INotification;
  onRead: () => void;
  onDismiss: () => void;
  onOpen: () => void;
  canOpen: boolean;
  busy: boolean;
}) {
  return (
    <li className={`flex gap-3 px-4 py-3 ${n.is_read ? "bg-white" : "bg-sky-50/50"}`}>
      <NotificationTypeIcon type={n.type} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <p className={`min-w-0 flex-1 text-[13px] leading-5 ${n.is_read ? "font-medium text-gray-800" : "font-bold text-gray-950"}`}>
            {n.title}
          </p>
          {!n.is_read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sky-500" title="خوانده‌نشده" />}
        </div>
        <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-gray-600">{n.message}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
          <PriorityPill priority={n.priority} />
          <span>{labelOfType(n.type)}</span>
          <time dateTime={n.created_at}>{relative(n.created_at)}</time>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {canOpen && (
            <button
              type="button"
              onClick={onOpen}
              className="inline-flex items-center gap-1 rounded-md bg-primary-50 px-2 py-1 text-[11px] font-semibold text-primary hover:bg-primary-100"
            >
              <ExternalLink size={12} />
              مشاهده
            </button>
          )}
          {!n.is_read && (
            <button
              type="button"
              disabled={busy}
              onClick={onRead}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50 disabled:opacity-50"
            >
              <Check size={12} />
              خوانده شد
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={onDismiss}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-gray-500 ring-1 ring-gray-200 hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
          >
            <X size={12} />
            حذف
          </button>
        </div>
      </div>
    </li>
  );
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("notifications");
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const rootRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const role = useAuthStore((s) => s.user?.role);
  const canOpenPage = !!role && PAGE_ROLES.includes(role);

  const base = useNotificationsQuery(FILTERS.all.params);
  const filtered = useNotificationsQuery(FILTERS[filter].params);
  const list = filter === "all" ? base : filtered;
  const { mutateAsync: markRead, isPending: reading } = useMarkNotificationsAsReadMutation();
  const { mutateAsync: dismiss, isPending: dismissing } = useDismissNotificationMutation();

  const backendUnread = base.data?.unread_count ?? 0;
  const history = useAlertStore((s) => s.history);
  const liveUnread = useMemo(() => history.filter((a) => !a.read && !a.persisted && isVisibleInHistory(a)).length, [history]);
  const unread = backendUnread + liveUnread;

  const soundOn = useAlertPreferences((s) => s.sound.enabled);
  const updateSound = useAlertPreferences((s) => s.updateSound);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const refresh = () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });

  const targetOf = (n: INotification) => {
    const action = resolveActionUrl(n.action_url);
    if (action) return action;
    const path = entityPath(n.source_type, n.source_id);
    if (path) return { internal: path };
    return canOpenPage ? { internal: "/alarms" } : null;
  };

  const openNotification = (n: INotification) => {
    const t = targetOf(n);
    if (!t) return;
    if (!n.is_read) void markRead([n.id]).then(refresh).catch(() => {});
    setOpen(false);
    if ("internal" in t) navigate(t.internal);
    else window.open(t.external, "_blank", "noopener,noreferrer");
  };

  const items = list.data?.items ?? [];

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={unread > 0 ? `اعلان‌ها، ${unread} خوانده‌نشده` : "اعلان‌ها"}
        className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:bg-gray-100 hover:text-gray-800"
      >
        <Bell size={20} />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unread > 99 ? "99+" : unread.toLocaleString("en-US")}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="مرکز اعلان‌ها"
          className="absolute left-0 top-full z-[60] mt-2 flex max-h-[75vh] w-[min(400px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl"
        >
          <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-3">
            <div>
              <p className="text-sm font-bold text-gray-900">مرکز اعلان‌ها</p>
              <p className="text-[11px] text-gray-500">
                {backendUnread.toLocaleString("fa-IR")} اعلان و {liveUnread.toLocaleString("fa-IR")} رویداد خوانده‌نشده
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateSound({ enabled: !soundOn })}
                aria-label={soundOn ? "قطع صدای هشدار" : "فعال‌سازی صدای هشدار"}
                title={soundOn ? "قطع صدای هشدار" : "فعال‌سازی صدای هشدار"}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50"
              >
                {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} className="text-red-500" />}
              </button>
              {canOpenPage && (
                <Link to="/alarms" onClick={() => setOpen(false)} className="text-xs font-semibold text-primary hover:underline">
                  همه اعلان‌ها
                </Link>
              )}
            </div>
          </div>

          <div className="flex border-b border-gray-100 px-2" role="tablist">
            {(
              [
                ["notifications", "اعلان‌ها", backendUnread],
                ["live", "رویدادهای زنده", liveUnread],
              ] as const
            ).map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold ${
                  tab === key ? "border-primary text-primary" : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {label}
                {count > 0 && <span className="rounded-full bg-red-50 px-1.5 text-[10px] text-red-600">{count}</span>}
              </button>
            ))}
          </div>

          {tab === "live" ? (
            <AlertHistoryPanel onNavigate={() => setOpen(false)} />
          ) : (
            <>
              <div className="border-b border-gray-100 px-4 py-2">
                <div className="flex gap-1 overflow-x-auto rounded-xl bg-gray-100/70 p-1" role="radiogroup" aria-label="فیلتر اعلان‌ها">
                  {(Object.keys(FILTERS) as NotificationFilter[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      role="radio"
                      aria-checked={filter === f}
                      onClick={() => setFilter(f)}
                      className={`whitespace-nowrap rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                        filter === f ? "bg-white text-primary shadow-sm ring-1 ring-gray-200" : "text-gray-600 hover:text-gray-900"
                      }`}
                    >
                      {FILTERS[f].label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                {list.isLoading ? (
                  <div className="space-y-3 p-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-14 animate-pulse rounded-lg bg-gray-100" />
                    ))}
                  </div>
                ) : list.isError ? (
                  <div className="p-6 text-center">
                    <p className="text-xs text-gray-600">دریافت اعلان‌ها با خطا مواجه شد.</p>
                    <button type="button" onClick={() => void list.refetch()} className="mt-2 text-xs font-semibold text-primary hover:underline">
                      تلاش دوباره
                    </button>
                  </div>
                ) : items.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 p-8 text-center">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                      <BellOff size={18} />
                    </span>
                    <p className="text-xs text-gray-600">اعلانی وجود ندارد</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {items.map((n) => (
                      <Item
                        key={n.id}
                        n={n}
                        busy={reading || dismissing}
                        canOpen={!!targetOf(n)}
                        onOpen={() => openNotification(n)}
                        onRead={() => void markRead([n.id]).then(refresh)}
                        onDismiss={() => void dismiss(n.id).then(refresh)}
                      />
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-gray-100 bg-gray-50/60 px-4 py-2">
            <RealtimeStatus channel="notifications" eventLabel="آخرین اعلان" />
          </div>
        </div>
      )}
    </div>
  );
}
