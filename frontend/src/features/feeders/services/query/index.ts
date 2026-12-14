import { useQuery } from "@tanstack/react-query";
import {
  getActiveFeeders,
  getFeeder,
  getFeederChart,
  getFeeders,
} from "../api";
import type { TelemetryQueryParams } from "../interface";

export const useFeedersQuery = (postId?: number) => useQuery({
  queryKey: ["feeders", postId ?? null],
  queryFn: () => getFeeders(postId as number),
  enabled: Number.isInteger(postId) && (postId as number) > 0,
});

export const useFeederQuery = (feederId: number) => useQuery({
  queryKey: ["feeder", feederId],
  queryFn: () => getFeeder(feederId),
  enabled: Number.isInteger(feederId) && feederId > 0,
  staleTime: 15_000,
});

export const useActiveFeedersQuery = () => useQuery({
  queryKey: ["active-feeders"],
  queryFn: getActiveFeeders,
  staleTime: 10_000,
  refetchInterval: 30_000,
});

export const useFeederChartQuery = (
  feederId: number,
  params?: TelemetryQueryParams,
) => useQuery({
  queryKey: ["feeder-chart", feederId, params],
  queryFn: () => getFeederChart(feederId, params),
  enabled: Number.isInteger(feederId) && feederId > 0,
  staleTime: 10_000,
  refetchInterval: 30_000,
});
