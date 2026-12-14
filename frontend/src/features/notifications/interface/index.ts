export type NotificationType =
  | "info"
  | "warning"
  | "error"
  | "success"
  | "alert";
export type NotificationPriority = "low" | "medium" | "high" | "critical";

export interface INotification {
  id: number;
  user_id: number;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  source_type: string | null;
  source_id: number | null;
  metadata: Record<string, unknown> | null;
  is_read: boolean;
  read_at: string | null;
  is_dismissed: boolean;
  dismissed_at: string | null;
  action_url: string | null;
  created_at: string;
  expires_at: string | null;
}

export interface INotificationList {
  items: INotification[];
  total: number;
  page: number;
  page_size: number;
  unread_count: number;
}

export interface INotificationFilters {
  unread_only?: boolean;
  include_dismissed?: boolean;
  type?: NotificationType;
  priority?: NotificationPriority;
  page: number;
  page_size: number;
}

export interface INotificationPreferences {
  id: number;
  user_id: number;
  enable_info: boolean;
  enable_warning: boolean;
  enable_error: boolean;
  enable_success: boolean;
  enable_alert: boolean;
  min_priority: NotificationPriority;
  auto_dismiss_after_read: boolean;
  auto_dismiss_delay_minutes: number;
  max_display_count: number;
  created_at: string;
  updated_at: string;
}

export type INotificationPreferencesUpdate = Omit<
  INotificationPreferences,
  "id" | "user_id" | "created_at" | "updated_at"
>;
