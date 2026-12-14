import { AddToast } from "@/core/components/ui";
import { useAuthStore } from "@/zustand/store/authStore";

import axios from "axios";

declare module "axios" {
  interface AxiosRequestConfig {
    skipErrorToast?: boolean;
  }
}

const http = axios.create({
  baseURL: window.CONFIG?.BASE_URL,

  withCredentials: false,

  headers: {
    Accept: "application/json",
  },

  paramsSerializer: {
    serialize: (params) => {
      return Object.entries(params)
        .filter(
          ([, value]) => value !== undefined && value !== null && value !== "",
        )
        .map(
          ([key, value]) =>
            `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
        )
        .join("&");
    },
  },
});

const getErrorMessages = (data: unknown): string[] => {
  if (!data) {
    return ["خطای نامشخصی رخ داده است"];
  }

  if (typeof data === "string") {
    return [data];
  }

  if (typeof data === "object") {
    const errorData = data as Record<string, unknown>;

    const messageList = errorData.messageList ?? errorData.message_list;

    if (Array.isArray(messageList)) {
      return messageList.map((item) => String(item));
    }

    if (typeof messageList === "string") {
      return [messageList];
    }

    if (typeof errorData.message === "string") {
      return [errorData.message];
    }

    if (typeof errorData.detail === "string") {
      return [errorData.detail];
    }
  }

  return ["خطایی در ارتباط با سرور رخ داده است"];
};

const recentErrorToasts = new Map<string, number>();
const TOAST_DEDUPE_WINDOW = 1200;

const showErrorToastOnce = ({
  title,
  description,
  color,
  key,
}: {
  title: string;
  description?: string;
  color: "danger" | "warning";
  key: string;
}) => {
  const now = Date.now();
  const lastShown = recentErrorToasts.get(key);

  if (lastShown && now - lastShown < TOAST_DEDUPE_WINDOW) {
    return;
  }

  recentErrorToasts.set(key, now);
  AddToast({ title, description, color });

  window.setTimeout(() => {
    const timestamp = recentErrorToasts.get(key);
    if (timestamp === now) recentErrorToasts.delete(key);
  }, TOAST_DEDUPE_WINDOW);
};

http.interceptors.request.use(
  (config) => {
    const accessToken = useAuthStore.getState().accessToken;

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  },
);

http.interceptors.response.use(
  (response) => {
    return response;
  },

  async (error) => {
    const status = error?.response?.status;

    const data = error?.response?.data;

    if (status === 401) {
      useAuthStore.getState().logout();
      showErrorToastOnce({
        description:
          "زمان دسترسی شما به پایان رسیده است. لطفاً دوباره وارد سامانه شوید.",
        color: "warning",
        title: "نیاز به ورود مجدد",
        key: "http-401",
      });

      window.location.href = "/signin";
      return Promise.reject(error);
    }

    if (error?.config?.skipErrorToast) {
      return Promise.reject(data ?? error);
    }

    if (error?.message === "Network Error") {
      showErrorToastOnce({
        description: "اتصال به سرور امکان پذیر نمی‌باشد",
        color: "danger",
        title: "خطا",
        key: "network-error",
      });

      return Promise.reject(error);
    }

    if (error?.response) {
      const messages = getErrorMessages(data);

      const uniqueMessages = Array.from(
        new Set(messages.map((message) => message.trim()).filter(Boolean)),
      );

      if (status === 404) {
        showErrorToastOnce({
          description: uniqueMessages.join(" - "),
          color: "warning",
          title: "اطلاع",
          key: `http-${status}-${uniqueMessages.join("|")}`,
        });
      } else {
        uniqueMessages.forEach((message) => {
          showErrorToastOnce({
            description: message,
            color: "danger",
            title: "خطا",
            key: `http-${status}-${message}`,
          });
        });
      }
    }

    return Promise.reject(data ?? error);
  },
);

export { http };
