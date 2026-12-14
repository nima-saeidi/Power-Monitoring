import { formatNumber } from "../../../utils/format";

interface TooltipEntry {
  name?: string | number;
  value?: unknown;
  color?: string;
  payload?: { stale?: boolean; postName?: string | null };
}

interface Props {
  active?: boolean;
  payload?: ReadonlyArray<TooltipEntry>;
  label?: string | number;
  units?: Record<string, string>;
}

export default function LiveTooltip({ active, payload, label, units = {} }: Props) {
  if (!active || !payload?.length) return null;
  const meta = payload[0]?.payload;

  return (
    <div
      dir="rtl"
      className="rounded-xl border border-secondary-200 bg-white px-3 py-2 text-xs shadow-sm"
    >
      <p className="font-bold text-secondary-900">{label}</p>
      {meta?.postName && <p className="mt-0.5 text-secondary-500">{meta.postName}</p>}

      <div className="mt-2 space-y-1">
        {payload.map((entry) => {
          const name = String(entry.name ?? "");
          const value = typeof entry.value === "number" ? entry.value : null;
          return (
            <div key={name} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-secondary-600">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                {name}
              </span>
              <span className="font-semibold text-secondary-800" dir="ltr">
                {formatNumber(value)} {units[name] ?? ""}
              </span>
            </div>
          );
        })}
      </div>

      {meta?.stale && (
        <p className="mt-2 text-orange-500">اندازه‌گیری قدیمی است و داده تازه محسوب نمی‌شود.</p>
      )}
    </div>
  );
}
