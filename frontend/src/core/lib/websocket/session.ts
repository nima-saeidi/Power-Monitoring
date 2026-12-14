import { http } from "@/core/lib/http";
import { API_ROUTES } from "@/core/routes/apiRoutes";
import { useAuthStore } from "@/zustand/store/authStore";
import { isJwtExpired } from "./url";

export const getUsableToken = () => {
  const token = useAuthStore.getState().accessToken;
  return token && !isJwtExpired(token) ? token : null;
};

let pending: Promise<boolean> | null = null;

export const revalidateSession = () => {
  if (!useAuthStore.getState().accessToken) return Promise.resolve(false);
  if (!getUsableToken()) {
    pending ??= http
      .get(API_ROUTES.auth.me)
      .then(() => false)
      .catch(() => false)
      .finally(() => (pending = null));
    return pending;
  }
  pending ??= http
    .get(API_ROUTES.auth.me, { skipErrorToast: true })
    .then(() => true)
    .catch(() => false)
    .finally(() => (pending = null));
  return pending;
};
