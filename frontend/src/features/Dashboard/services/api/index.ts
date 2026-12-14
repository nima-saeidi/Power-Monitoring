import { http } from "@/core/lib/http";
import { API_ROUTES } from "@/core/routes/apiRoutes";
import type { IDashboardSummary, ILiveFeeder } from "../../hooks/interface";

export const getDashboardSummary = async () => {
  const { data } = await http.get<IDashboardSummary>(API_ROUTES.dashboard.summary, {
    skipErrorToast: true,
  });
  return data;
};

export const getDashboardLive = async () => {
  const { data } = await http.get<ILiveFeeder[]>(API_ROUTES.dashboard.live, {
    skipErrorToast: true,
  });
  return Array.isArray(data) ? data : [];
};
