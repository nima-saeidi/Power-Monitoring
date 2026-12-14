import type { AuditFilterMeta, AuditFilterMetaRaw, FilterOption } from "../types";

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;

const str = (value: unknown) =>
  typeof value === "string" ? value : typeof value === "number" && Number.isFinite(value) ? String(value) : null;

const toOptions = (raw: unknown): FilterOption[] | null => {
  if (Array.isArray(raw)) {
    const out: FilterOption[] = [];
    for (const item of raw) {
      const primitive = str(item);
      if (primitive !== null) {
        out.push({ value: primitive, label: primitive });
        continue;
      }
      const rec = asRecord(item);
      if (!rec) continue;
      const value = str(rec.value) ?? str(rec.id) ?? str(rec.key) ?? str(rec.name) ?? str(rec.user_id);
      if (value === null) continue;
      const label =
        str(rec.label) ?? str(rec.display_name) ?? str(rec.username) ?? str(rec.full_name) ?? str(rec.name) ?? value;
      const count = typeof rec.count === "number" ? rec.count : undefined;
      out.push({ value, label, count });
    }
    return dedupe(out);
  }
  const rec = asRecord(raw);
  if (rec) {
    const entries = Object.entries(rec).filter(([, v]) => typeof v === "number" || typeof v === "string");
    if (entries.length === 0) return null;
    return dedupe(
      entries.map(([k, v]) => ({ value: k, label: typeof v === "string" ? v : k, count: typeof v === "number" ? v : undefined })),
    );
  }
  return null;
};

const dedupe = (options: FilterOption[]) => {
  const seen = new Set<string>();
  return options.filter((o) => (o.value && !seen.has(o.value) ? (seen.add(o.value), true) : false));
};

const MATCHERS: Record<keyof AuditFilterMeta, RegExp> = {
  actions: /^actions?(_types?|_list)?$/i,
  services: /^(services?|service_names?)(_list)?$/i,
  severities: /^(severit(y|ies)|severity_levels|levels)$/i,
  users: /^(users?|user_ids?)(_list)?$/i,
};

const pick = (source: Record<string, unknown>, matcher: RegExp) => {
  const key = Object.keys(source).find((k) => matcher.test(k));
  return key ? toOptions(source[key]) : null;
};

export const normalizeAuditFilterMeta = (raw: AuditFilterMetaRaw): AuditFilterMeta => {
  const root = asRecord(raw);
  const sources = [root, asRecord(root?.data), asRecord(root?.filters)].filter(
    (s): s is Record<string, unknown> => !!s,
  );
  const result: AuditFilterMeta = { actions: null, services: null, severities: null, users: null };
  for (const field of Object.keys(result) as (keyof AuditFilterMeta)[]) {
    for (const source of sources) {
      const options = pick(source, MATCHERS[field]);
      if (options) {
        result[field] = options;
        break;
      }
    }
  }
  return result;
};
