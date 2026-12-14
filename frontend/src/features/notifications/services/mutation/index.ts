import { useMutation } from "@tanstack/react-query";
import {
  dismissNotification,
  markAllNotificationsAsRead,
  markNotificationsAsRead,
  updateNotificationPreferences,
} from "../api";

export const useMarkNotificationsAsReadMutation = () =>
  useMutation({ mutationFn: markNotificationsAsRead });

export const useMarkAllNotificationsAsReadMutation = () =>
  useMutation({ mutationFn: markAllNotificationsAsRead });

export const useDismissNotificationMutation = () =>
  useMutation({ mutationFn: dismissNotification });

export const useUpdateNotificationPreferencesMutation = () =>
  useMutation({ mutationFn: updateNotificationPreferences });
