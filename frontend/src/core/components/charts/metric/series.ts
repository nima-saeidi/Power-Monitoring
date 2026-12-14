export const findSeries = (
  data: Record<string, unknown> | undefined,
  keys: string[],
): unknown[] | null => {
  if (!data) return null;
  for (const key of keys) {
    const value = data[key];
    if (Array.isArray(value)) return value;
    if (value && typeof value === "object") {
      const obj = value as Record<string, unknown>;
      const nested = obj.values ?? obj.data ?? obj.series;
      if (Array.isArray(nested)) return nested;
    }
  }
  for (const nestedKey of ["data", "result", "telemetry"]) {
    const nested = data[nestedKey];
    if (nested && typeof nested === "object" && !Array.isArray(nested)) {
      const found: unknown[] | null = findSeries(
        nested as Record<string, unknown>,
        keys,
      );
      if (found) return found;
    }
  }
  const series = data.series;
  if (series && typeof series === "object" && !Array.isArray(series)) {
    const found = findSeries(series as Record<string, unknown>, keys);
    if (found) return found;
  }
  if (Array.isArray(series)) {
    const found = series.find(
      (s) =>
        s &&
        typeof s === "object" &&
        keys.some((k) =>
          String((s as Record<string, unknown>).name ?? "")
            .toLowerCase()
            .includes(k.toLowerCase()),
        ),
    );
    if (found && typeof found === "object")
      return (found as Record<string, unknown>).data as unknown[];
  }
  return null;
};

const toTimestamp = (value: unknown, fallback: number) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const timestamp = Date.parse(value);
    if (Number.isFinite(timestamp)) return timestamp;
  }
  return fallback;
};

export const findTimestamps = (data: Record<string, unknown> | undefined) => {
  if (!data) return [];
  for (const key of ["timestamps", "timestamp", "time", "times", "dates"])
    if (Array.isArray(data[key])) return data[key];
  return [];
};

export const toPoint = (v: unknown, i: number, timestamps: unknown[]) => {
  if (Array.isArray(v))
    return {
      x: toTimestamp(v[0] ?? timestamps[i], i),
      y: Number(v[1]),
    };
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    return {
      x: toTimestamp(o.x ?? o.timestamp ?? o.time ?? timestamps[i], i),
      y: Number(o.y ?? o.value ?? o.val),
    };
  }
  return { x: toTimestamp(timestamps[i], i), y: Number(v) };
};

export const unwrapChartData = (raw: unknown): Record<string, unknown> | undefined => {
  const data = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : undefined;
  return data?.data && typeof data.data === "object" && !Array.isArray(data.data)
    ? (data.data as Record<string, unknown>)
    : data;
};
