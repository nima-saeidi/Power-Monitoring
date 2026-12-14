import { http } from "@/core/lib/http";
import { API_ROUTES } from "@/core/routes/apiRoutes";
import { DATA_WINDOW } from "@/core/config/dataWindow";
import type {
  ActiveFeeder,
  Feeder,
  FeederChartData,
  FeederPayload,
  TelemetryQueryParams,
} from "../interface";

export const getFeeders = async (postId?: number) => {
  const { data } = await http.get<Feeder[]>(API_ROUTES.feeders.main, {
    params: { post_id: postId },
  });
  return Array.isArray(data) ? data : [];
};

export const getFeeder = async (feederId: number) => {
  const { data } = await http.get<Feeder>(API_ROUTES.feeders.item(feederId));
  return data;
};

export const createFeeder = async (payload: FeederPayload) => {
  const { data } = await http.post<Feeder[]>(API_ROUTES.feeders.main, [payload]);
  return Array.isArray(data) ? data[0] : data;
};

export const updateFeeder = async ({ feederId, payload }: { feederId: number; payload: FeederPayload }) => {
  const { data } = await http.put<Feeder>(API_ROUTES.feeders.item(feederId), payload);
  return data;
};

export const deleteFeeder = async (feederId: number) => {
  await http.delete(API_ROUTES.feeders.item(feederId));
};

export const getActiveFeeders = async () => {
  const { data } = await http.get<ActiveFeeder[]>(
    API_ROUTES.telemetry.activeFeeders,
  );
  return Array.isArray(data) ? data : [];
};

export const getLatestTelemetry = async (feederId: number) => {
  const { data } = await http.get<string>(API_ROUTES.telemetry.latest(feederId));
  return data;
};

export const getFeederHistory = async (
  feederId: number,
  params?: TelemetryQueryParams,
) => {
  const { data } = await http.get<string>(API_ROUTES.telemetry.history(feederId), {
    params,
  });
  return data;
};

export const getFeederChart = async (
  feederId: number,
  params: TelemetryQueryParams = {
    start: DATA_WINDOW.start,
    stop: DATA_WINDOW.stop,
    window: "5m",
  },
) => {
  const { data } = await http.get<FeederChartData | string>(
    API_ROUTES.telemetry.chart(feederId),
    { params },
  );

  if (typeof data !== "string") return data;

  try {
    const parsed: unknown = JSON.parse(data);
    return parsed && typeof parsed === "object"
      ? (parsed as FeederChartData)
      : {};
  } catch {
    return {};
  }
};
