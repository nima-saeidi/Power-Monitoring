import { useMutation } from "@tanstack/react-query";
import { updateSystemSettings } from "../api";

export const useUpdateSystemSettingsMutation = () =>
  useMutation({ mutationFn: updateSystemSettings });