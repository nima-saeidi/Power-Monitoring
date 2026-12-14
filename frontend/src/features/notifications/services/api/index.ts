import { http } from "@/core/lib/http";
import { API_ROUTES } from "@/core/routes/apiRoutes";
import type {
  INotificationFilters,
  INotificationList,
  INotificationPreferences,
  INotificationPreferencesUpdate,
} from "../../interface";

export const getNotifications = async (filters: INotificationFilters) => {
  const { data } = await http.get<INotificationList>(
    API_ROUTES.notifications.main,
    {
      params: filters,
    },
  );
  return data;
};

export const markNotificationsAsRead = async (notificationIds: number[]) => {
  const { data } = await http.post<string>(API_ROUTES.notifications.read, {
    notification_ids: notificationIds,
  });
  return data;
};

export const markAllNotificationsAsRead = async () => {
  const { data } = await http.post<string>(API_ROUTES.notifications.readAll);
  return data;
};

export const dismissNotification = async (notificationId: number) => {
  const { data } = await http.post<string>(
    API_ROUTES.notifications.dismiss(notificationId),
  );
  return data;
};

export const getNotificationPreferences = async () => {
  const { data } = await http.get<INotificationPreferences>(
    API_ROUTES.notifications.preferences,
  );
  return data;
};

export const updateNotificationPreferences = async (
  preferences: INotificationPreferencesUpdate,
) => {
  const { data } = await http.put<INotificationPreferences>(
    API_ROUTES.notifications.preferences,
    preferences,
  );
  return data;
};
