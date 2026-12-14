import type { ApiErrorInfo, ApiFieldError } from "../types";

const FIELD_LABEL: Record<string, string> = {
  user_id: "شناسه کاربر",
  action: "عملیات",
  service_name: "نام سرویس",
  severity: "شدت",
  success: "وضعیت",
  start_date: "تاریخ شروع",
  end_date: "تاریخ پایان",
  page: "شماره صفحه",
  page_size: "تعداد در صفحه",
  q: "عبارت جستجو",
  days: "بازه روز",
  hours: "بازه ساعت",
  limit: "تعداد رکورد",
  post_id: "شناسه پست",
  feeder_id: "شناسه فیدر",
  log_id: "شناسه لاگ",
};

export const fieldLabel = (field: string) => FIELD_LABEL[field] ?? field;

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : null;

export const parseApiError = (error: unknown): ApiErrorInfo => {
  const body = asRecord(error);
  const axiosLike = body && "isAxiosError" in body ? body : null;
  const data = axiosLike ? asRecord(asRecord(axiosLike.response)?.data) : body;
  const status = axiosLike ? Number(asRecord(axiosLike.response)?.status) || undefined : undefined;
  const errorCode = typeof data?.error_code === "string" ? data.error_code : "";

  const fieldErrors: ApiFieldError[] = [];
  const details = data?.details ?? data?.detail;
  if (Array.isArray(details)) {
    for (const item of details) {
      const rec = asRecord(item);
      if (!rec) continue;
      const loc = Array.isArray(rec.loc) ? rec.loc.filter((p) => p !== "query" && p !== "path" && p !== "body") : [];
      const field = typeof rec.field === "string" ? rec.field : loc.map(String).join(".");
      const message = typeof rec.message === "string" ? rec.message : typeof rec.msg === "string" ? rec.msg : "";
      if (message) fieldErrors.push({ field, message });
    }
  }

  const isNetwork = !!axiosLike && !axiosLike.response;
  const isValidation = status === 422 || errorCode === "VALIDATION_ERROR" || errorCode === "HTTP_422" || fieldErrors.length > 0;
  const isForbidden = status === 403 || errorCode === "HTTP_403";

  const message = isNetwork
    ? "اتصال به سرور برقرار نشد."
    : typeof data?.message === "string"
      ? data.message
      : typeof data?.detail === "string"
        ? data.detail
        : isValidation
          ? "پارامترهای ارسالی نامعتبر است."
          : "دریافت اطلاعات با خطا مواجه شد.";

  return { message, isValidation, isForbidden, isNetwork, fieldErrors };
};
