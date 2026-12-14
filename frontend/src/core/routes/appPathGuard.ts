let patterns: string[] = [];

export const registerAppRoutes = (routes: { path?: string; subItems?: { path?: string }[] }[]) => {
  patterns = routes.flatMap((r) => [r.path, ...(r.subItems?.map((s) => s.path) ?? [])]).filter((p): p is string => !!p);
};

const matches = (pattern: string, pathname: string) => {
  const a = pattern.split("/").filter(Boolean);
  const b = pathname.split("/").filter(Boolean);
  return a.length === b.length && a.every((part, i) => (part.startsWith(":") ? /^[\w-]+$/.test(b[i]) : part === b[i]));
};

export const isKnownAppPath = (path: string) => {
  try {
    const url = new URL(path, window.location.origin);
    if (url.origin !== window.location.origin) return false;
    return patterns.some((p) => matches(p, url.pathname));
  } catch {
    return false;
  }
};

export const entityPath = (type: string | null | undefined, id: number | null | undefined) => {
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) return null;
  const path =
    type === "feeder" ? `/feeders/${id}` : type === "post" ? `/posts/${id}` : type === "link" ? `/links/${id}` : null;
  return path && isKnownAppPath(path) ? path : null;
};
