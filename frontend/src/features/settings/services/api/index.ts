import { http } from "@/core/lib/http";
import { API_ROUTES } from "@/core/routes/apiRoutes";
import type { ISystemSettings, ISystemSettingsUpdate } from "../../interface";

export const getSystemSettings = async () => {
  const { data } = await http.get<ISystemSettings>(API_ROUTES.setting.main);
  return data;
};

export const updateSystemSettings = async (settings: ISystemSettingsUpdate) => {
  const { data } = await http.put<ISystemSettings>(
    API_ROUTES.setting.main,
    settings,
  );
  return data;
};