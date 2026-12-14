import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { AuditLog, AuditLogFilters, AuditLogSearchParams, CommandLogFilters } from "../../types";
import {
  getAuditFilterMeta,
  getAuditLog,
  getAuditLogs,
  getCommandLogs,
  getDeviceTestLogs,
  getFailedCommands,
  getUserActivity,
  searchAuditLogs,
} from "../api";
import { normalizeAuditFilterMeta } from "../../utils/filterMeta";

export const LOGS_QUERY_ROOT = ["logs"] as const;

export const logsKeys = {
  auditList: (f: AuditLogFilters) => [...LOGS_QUERY_ROOT, "audit", "list", f] as const,
  auditSearch: (p: AuditLogSearchParams) => [...LOGS_QUERY_ROOT, "audit", "search", p] as const,
  auditItem: (id: number) => [...LOGS_QUERY_ROOT, "audit", "item", id] as const,
  auditMeta: () => [...LOGS_QUERY_ROOT, "audit", "meta"] as const,
  userActivity: (userId: number, days: number) => [...LOGS_QUERY_ROOT, "audit", "user", userId, days] as const,
  commandList: (f: CommandLogFilters) => [...LOGS_QUERY_ROOT, "commands", "list", f] as const,
  commandFailed: (hours: number) => [...LOGS_QUERY_ROOT, "commands", "failed", hours] as const,
  deviceTests: (limit: number) => [...LOGS_QUERY_ROOT, "tests", limit] as const,
};

const shared = {
  staleTime: 30_000,
  gcTime: 5 * 60_000,
  retry: false,
  refetchOnWindowFocus: false,
} as const;

export const useAuditLogsQuery = (filters: AuditLogFilters, enabled = true) =>
  useQuery({
    ...shared,
    queryKey: logsKeys.auditList(filters),
    queryFn: () => getAuditLogs(filters),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useAuditSearchQuery = (params: AuditLogSearchParams, enabled = true) =>
  useQuery({
    ...shared,
    queryKey: logsKeys.auditSearch(params),
    queryFn: () => searchAuditLogs(params),
    placeholderData: keepPreviousData,
    enabled: enabled && params.q.trim().length > 0,
  });

export const useAuditLogQuery = (logId: number | null, placeholder?: AuditLog) =>
  useQuery({
    ...shared,
    queryKey: logsKeys.auditItem(logId ?? 0),
    queryFn: () => getAuditLog(logId as number),
    enabled: logId !== null,
    placeholderData: placeholder && placeholder.id === logId ? placeholder : undefined,
  });

export const useAuditFilterMetaQuery = () =>
  useQuery({
    ...shared,
    staleTime: 5 * 60_000,
    queryKey: logsKeys.auditMeta(),
    queryFn: getAuditFilterMeta,
    select: normalizeAuditFilterMeta,
  });

export const useUserActivityQuery = (userId: number | null, days: number) =>
  useQuery({
    ...shared,
    queryKey: logsKeys.userActivity(userId ?? 0, days),
    queryFn: () => getUserActivity(userId as number, days),
    enabled: userId !== null,
    placeholderData: keepPreviousData,
  });

export const useCommandLogsQuery = (filters: CommandLogFilters, enabled = true) =>
  useQuery({
    ...shared,
    queryKey: logsKeys.commandList(filters),
    queryFn: () => getCommandLogs(filters),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useFailedCommandsQuery = (hours: number, enabled = true) =>
  useQuery({
    ...shared,
    queryKey: logsKeys.commandFailed(hours),
    queryFn: () => getFailedCommands(hours),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useDeviceTestLogsQuery = (limit: number) =>
  useQuery({
    ...shared,
    queryKey: logsKeys.deviceTests(limit),
    queryFn: () => getDeviceTestLogs(limit),
    placeholderData: keepPreviousData,
  });
