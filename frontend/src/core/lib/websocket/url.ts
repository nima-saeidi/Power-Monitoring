export const getWsOrigin = () => {
  const configured = window.CONFIG?.WS_URL?.trim();
  const base = configured || window.CONFIG?.BASE_URL || window.location.origin;
  const url = new URL(base, window.location.origin);
  const secure = url.protocol === "https:" || url.protocol === "wss:" || window.location.protocol === "https:";
  url.protocol = secure ? "wss:" : "ws:";
  return url.origin;
};

export const buildWsUrl = (path: string, query: Record<string, string | number | undefined | null>) => {
  const url = new URL(path, getWsOrigin());
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }
  return url.toString();
};

export const describeClose = ({ code, opened }: { code: number; opened: boolean }) => {
  if (code === 1008) return "توکن نامعتبر یا عدم دسترسی (کد 1008)";
  if (!opened) return "اتصال توسط سرور رد شد یا شبکه در دسترس نیست";
  if (code === 4000) return "پاسخ heartbeat دریافت نشد";
  if (code === 1006) return "اتصال به‌طور غیرمنتظره قطع شد";
  return `اتصال بسته شد (کد ${code})`;
};

export const isJwtExpired = (token: string, skewMs = 5_000) => {
  try {
    const payload = token.split(".")[1];
    if (!payload) return false;
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(payload.length / 4) * 4, "=")));
    return typeof json.exp === "number" ? json.exp * 1000 <= Date.now() + skewMs : false;
  } catch {
    return false;
  }
};
