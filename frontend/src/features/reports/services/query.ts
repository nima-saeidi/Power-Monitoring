import { useQuery } from "@tanstack/react-query";
import type { EnergyParams, EnergyRecord, ForecastParams, TelemetryQueryParams } from "./interface";
import {
  getActiveFeeders,
  getEnergy,
  getFeederChart,
  getFeederForecast,
  getLatestTelemetry,
} from "./api";

export const useActiveFeedersQuery = () =>
  useQuery({
    queryKey: ["reports-active-feeders"],
    queryFn: getActiveFeeders,
    staleTime: 10_000,
    refetchInterval: 30_000,
    retry: false,
  });

export const useLatestTelemetryQuery = (feederId: number) =>
  useQuery({
    queryKey: ["reports-latest", feederId],
    queryFn: () => getLatestTelemetry(feederId),
    enabled: Number.isInteger(feederId) && feederId > 0,
    staleTime: 10_000,
    refetchInterval: 30_000,
    retry: false,
  });

export const useFeederChartQuery = (
  feederId: number,
  params?: TelemetryQueryParams,
) =>
  useQuery({
    queryKey: ["reports-feeder-chart", feederId, params],
    queryFn: () => getFeederChart(feederId, params),
    enabled: Number.isInteger(feederId) && feederId > 0,
    staleTime: 10_000,
    refetchInterval: 30_000,
    retry: false,
  });

export const useFeederForecastQuery = (
  feederId: number,
  params?: ForecastParams,
) =>
  useQuery({
    queryKey: ["reports-feeder-forecast", feederId, params],
    queryFn: () => getFeederForecast(feederId, params ?? {}),
    enabled: Number.isInteger(feederId) && feederId > 0,
    staleTime: 60_000,
    retry: false,
  });

export const useEnergyQuery = (params?: EnergyParams) =>
  useQuery<EnergyRecord[]>({
    queryKey: [
      "reports-energy",
      params?.feeder_ids?.join(","),
      params?.start,
      params?.stop,
      params?.window,
    ],
    queryFn: () => (params ? getEnergy(params) : Promise.resolve([])),
    enabled: Boolean(params?.feeder_ids?.length),
    staleTime: 60_000,
    retry: false,
  });
