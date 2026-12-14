import { useQuery } from "@tanstack/react-query";
import { getNotificationPreferences, getNotifications } from "../api";
import type { INotificationFilters } from "../../interface";

export const useNotificationsQuery = (filters: INotificationFilters) =>
  useQuery({
    queryKey: ["notifications", filters],
    queryFn: () => getNotifications(filters),
  });

export const useNotificationPreferencesQuery = () =>
  useQuery({
    queryKey: ["notification-preferences"],
    queryFn: getNotificationPreferences,
  });
