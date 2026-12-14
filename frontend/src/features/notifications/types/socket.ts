import type { INotification } from "../interface";

export interface NewNotificationMessage {
  type: "NEW_NOTIFICATION";
  data: INotification;
}

export type NotificationSocketMessage = NewNotificationMessage;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === "string";
const isNullableStr = (v: unknown) => v === null || v === undefined || typeof v === "string";

export const parseNotificationMessage = (raw: unknown): NotificationSocketMessage | null => {
  if (!isObj(raw) || raw.type !== "NEW_NOTIFICATION" || !isObj(raw.data)) return null;
  const d = raw.data;
  const valid =
    typeof d.id === "number" &&
    typeof d.user_id === "number" &&
    isStr(d.type) &&
    isStr(d.priority) &&
    isStr(d.title) &&
    isStr(d.message) &&
    isStr(d.created_at) &&
    typeof d.is_read === "boolean" &&
    typeof d.is_dismissed === "boolean" &&
    isNullableStr(d.action_url);
  if (!valid) return null;

  const data: INotification = {
    id: d.id as number,
    user_id: d.user_id as number,
    type: d.type as INotification["type"],
    priority: d.priority as INotification["priority"],
    title: d.title as string,
    message: d.message as string,
    source_type: isStr(d.source_type) ? d.source_type : null,
    source_id: typeof d.source_id === "number" ? d.source_id : null,
    metadata: isObj(d.metadata) ? d.metadata : null,
    is_read: d.is_read as boolean,
    read_at: isStr(d.read_at) ? d.read_at : null,
    is_dismissed: d.is_dismissed as boolean,
    dismissed_at: isStr(d.dismissed_at) ? d.dismissed_at : null,
    action_url: isStr(d.action_url) ? d.action_url : null,
    created_at: d.created_at as string,
    expires_at: isStr(d.expires_at) ? d.expires_at : null,
  };
  return { type: "NEW_NOTIFICATION", data };
};
