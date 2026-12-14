import { http } from "@/core/lib/http";
import { API_ROUTES } from "@/core/routes/apiRoutes";
import type { EnergyParams, EnergyRecord, ForecastParams, ReportOptions } from "./interface";

export {
  getActiveFeeders,
  getLatestTelemetry,
  getFeederHistory,
  getFeederChart,
} from "@/features/feeders/services/api";

const serializeTelemetryParams = (params: Record<string, unknown>): string => {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item !== undefined && item !== null && item !== "") {
          searchParams.append(key, String(item));
        }
      });
    } else {
      searchParams.set(key, String(value));
    }
  }

  return searchParams.toString();
};

export const getFeederForecast = async (
  feederId: number,
  params: ForecastParams = {},
) => {
  const { data } = await http.get<unknown>(API_ROUTES.telemetry.forecast(feederId), {
    params,
  });
  return data;
};

export const getEnergy = async (params: EnergyParams): Promise<EnergyRecord[]> => {
  const { data } = await http.get<EnergyRecord[]>(API_ROUTES.telemetry.energy, {
    params,
    paramsSerializer: {
      serialize: serializeTelemetryParams,
    },
  });
  return data;
};

export const exportTelemetryReport = async (fmt: ReportOptions["fmt"], options: ReportOptions) => {
  const { data } = await http.get<Blob>(API_ROUTES.telemetry.report(fmt), {
    params: { ...options },
    paramsSerializer: {
      serialize: serializeTelemetryParams,
    },
    responseType: "blob",
    headers: {
      Accept: "application/octet-stream",
    },
    skipErrorToast: true,
  });
  return data;
};

