import { useQuery } from "@tanstack/react-query";
import { getSystemSettings } from "../api";

export const useSystemSettingsQuery = () =>
  useQuery({
    queryKey: ["system-settings"],
    queryFn: getSystemSettings,
  });