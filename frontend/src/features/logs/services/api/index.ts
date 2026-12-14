import { http } from "@/core/lib/http";
import { API_ROUTES } from "@/core/routes/apiRoutes";
import type {
  AuditFilterMetaRaw,
  AuditLog,
  AuditLogFilters,
  AuditLogList,
  AuditLogSearchParams,
  CommandLogFilters,
  CommandLogList,
  DeviceTestLogList,
  PaginatedResponse,
  UserActivity,
} from "../../types";

const opts = { skipErrorToast: true } as const;

const asPage = <T>(data: PaginatedResponse<T> | null | undefined): PaginatedResponse<T> => ({
  items: Array.isArray(data?.items) ? data.items : [],
  total: typeof data?.total === "number" ? data.total : 0,
  page: typeof data?.page === "number" ? data.page : 1,
  page_size: typeof data?.page_size === "number" ? data.page_size : 0,
  pages: typeof data?.pages === "number" ? data.pages : 0,
});

export const getAuditLogs = async (filters: AuditLogFilters) => {
  const { data } = await http.get<AuditLogList>(API_ROUTES.auditLogs.main, { ...opts, params: filters });
  return asPage(data);
};

export const searchAuditLogs = async (params: AuditLogSearchParams) => {
  const { data } = await http.get<AuditLogList>(API_ROUTES.auditLogs.search, { ...opts, params });
  return asPage(data);
};

export const getAuditLog = async (logId: number) => {
  const { data } = await http.get<AuditLog>(API_ROUTES.auditLogs.item(logId), opts);
  return data;
};

export const getAuditFilterMeta = async () => {
  const { data } = await http.get<AuditFilterMetaRaw>(API_ROUTES.auditLogs.filtersMeta, opts);
  return data;
};

export const getUserActivity = async (userId: number, days: number) => {
  const { data } = await http.get<UserActivity>(API_ROUTES.auditLogs.userActivity(userId), {
    ...opts,
    params: { days },
  });
  return { ...data, recent_logs: Array.isArray(data?.recent_logs) ? data.recent_logs : [] };
};

export const getCommandLogs = async (filters: CommandLogFilters) => {
  const { data } = await http.get<CommandLogList>(API_ROUTES.commandLogs.main, { ...opts, params: filters });
  return asPage(data);
};

export const getFailedCommands = async (hours: number) => {
  const { data } = await http.get<CommandLogList>(API_ROUTES.commandLogs.failed, {
    ...opts,
    params: { hours },
  });
  return asPage(data);
};

export const getDeviceTestLogs = async (limit: number) => {
  const { data } = await http.get<DeviceTestLogList>(API_ROUTES.testLogs.main, { ...opts, params: { limit } });
  return asPage(data);
};
