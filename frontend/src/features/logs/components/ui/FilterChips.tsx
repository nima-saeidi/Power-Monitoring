import { X } from "lucide-react";

export interface ActiveFilter {
  key: string;
  label: string;
  value: string;
}

export default function FilterChips({
  filters,
  onRemove,
  onClear,
}: {
  filters: ActiveFilter[];
  onRemove: (key: string) => void;
  onClear: () => void;
}) {
  if (filters.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {filters.map((f) => (
        <span
          key={f.key}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary-50 py-1 pe-1 ps-2.5 text-[11px] font-medium text-primary-700"
        >
          <span className="text-primary-700/70">{f.label}:</span>
          <span className="max-w-[180px] truncate font-semibold" dir="auto">
            {f.value}
          </span>
          <button
            type="button"
            onClick={() => onRemove(f.key)}
            aria-label={`حذف فیلتر ${f.label}`}
            className="flex h-5 w-5 items-center justify-center rounded-md hover:bg-primary-100"
          >
            <X size={12} />
          </button>
        </span>
      ))}
      <button type="button" onClick={onClear} className="px-1 text-[11px] font-semibold text-secondary-600 hover:text-red-600">
        حذف همه
      </button>
    </div>
  );
}
