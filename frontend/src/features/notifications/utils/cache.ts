import type { QueryClient } from "@tanstack/react-query";
import type { IDashboardSummary } from "@/features/Dashboard/hooks/interface";
import type { INotification, INotificationFilters, INotificationList } from "../interface";

export const NOTIFICATIONS_KEY = ["notifications"] as const;

const matches = (n: INotification, f: INotificationFilters) =>
  (!f.type || f.type === n.type) &&
  (!f.priority || f.priority === n.priority) &&
  (!f.unread_only || !n.is_read) &&
  (f.include_dismissed || !n.is_dismissed);

export const insertNotification = (queryClient: QueryClient, n: INotification) => {
  const queries = queryClient.getQueryCache().findAll({ queryKey: NOTIFICATIONS_KEY });
  const alreadyKnown = queries.some((q) =>
    (q.state.data as INotificationList | undefined)?.items?.some((item) => item.id === n.id),
  );
  if (alreadyKnown) return false;

  for (const q of queries) {
    const filters = q.queryKey[1] as INotificationFilters | undefined;
    const data = q.state.data as INotificationList | undefined;
    if (!filters || !data || !Array.isArray(data.items)) continue;

    const isMatch = matches(n, filters);
    const next: INotificationList = {
      ...data,
      total: isMatch ? data.total + 1 : data.total,
      unread_count: n.is_read ? data.unread_count : data.unread_count + 1,
      items: isMatch && filters.page === 1 ? [n, ...data.items].slice(0, filters.page_size) : data.items,
    };
    queryClient.setQueryData(q.queryKey, next);
  }

  if (!n.is_read) {
    queryClient.setQueryData<IDashboardSummary>(["dashboard-summary"], (old) =>
      old ? { ...old, unread_notifications: (old.unread_notifications ?? 0) + 1 } : old,
    );
  }
  return true;
};
