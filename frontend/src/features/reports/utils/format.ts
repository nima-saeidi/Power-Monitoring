export function formatValue(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  const n = Number(value);
  return Number.isFinite(n) ? n.toLocaleString("fa-IR") : String(value);
}

export function formatLatest(latest: unknown) {
  if (latest && typeof latest === "object") {
    const row = latest as Record<string, unknown>;
    const power = Number(row.active_power);
    if (Number.isFinite(power)) {
      const current = Number(row.current);
      return `${power.toLocaleString("fa-IR", { maximumFractionDigits: 1 })} kW` +
        (Number.isFinite(current) ? ` | ${current.toLocaleString("fa-IR", { maximumFractionDigits: 1 })} A` : "");
    }
    return "—";
  }
  return formatValue(latest);
}
