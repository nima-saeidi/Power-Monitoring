import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import ReactDatePicker, { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import gregorian_en from "react-date-object/locales/gregorian_en";
import { CalendarDays, Search, X } from "lucide-react";

const control =
  "h-10 w-full rounded-xl border border-secondary-200 bg-white px-3 text-[13px] text-secondary-900 outline-none transition placeholder:text-secondary-400 focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:bg-secondary-100/60 disabled:text-secondary-500";

export function Field({ label, htmlFor, children, hint }: { label: string; htmlFor?: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={htmlFor} className="mb-1.5 block text-[11px] font-semibold text-secondary-600">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-red-600">{hint}</p>}
    </div>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${control} ${props.className ?? ""}`} />;
}

export function IdInput({
  value,
  onChange,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & { value: string; onChange: (v: string) => void }) {
  return (
    <input
      {...rest}
      inputMode="numeric"
      dir="ltr"
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/[^\d۰-۹]/g, "").replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))))}
      className={`${control} text-left tabular-nums`}
    />
  );
}

export function SelectInput({
  value,
  onChange,
  options,
  placeholder = "همه",
  id,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string; count?: number }[];
  placeholder?: string;
  id?: string;
  disabled?: boolean;
}) {
  return (
    <select id={id} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className={`${control} pe-8`}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
          {typeof o.count === "number" ? ` (${o.count.toLocaleString("en-US")})` : ""}
        </option>
      ))}
    </select>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  isPending,
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  isPending?: boolean;
  ariaLabel: string;
}) {
  return (
    <div className="relative w-full">
      <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-secondary-400" />
      <input
        type="search"
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${control} ps-9 pe-9 [&::-webkit-search-cancel-button]:hidden`}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="پاک کردن جستجو"
          className="absolute end-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-secondary-500 hover:bg-secondary-100"
        >
          {isPending ? <span className="h-3 w-3 animate-spin rounded-full border-2 border-secondary-300 border-t-primary" /> : <X size={14} />}
        </button>
      )}
    </div>
  );
}

const toDateObject = (ymd: string) => {
  if (!ymd) return null;
  const d = new DateObject({ date: ymd, format: "YYYY-MM-DD", calendar: gregorian, locale: gregorian_en });
  return d.isValid ? d.convert(persian, persian_fa) : null;
};

const toYmd = (d: DateObject | null) =>
  d && d.isValid ? new DateObject(d).convert(gregorian, gregorian_en).format("YYYY-MM-DD") : "";

const DateTrigger = forwardRef<HTMLButtonElement, { value?: string; openCalendar?: () => void; placeholder: string; id?: string }>(
  ({ value, openCalendar, placeholder, id }, ref) => (
    <button
      ref={ref}
      id={id}
      type="button"
      onClick={openCalendar}
      className={`${control} flex items-center justify-between gap-2 text-start`}
    >
      <span dir="ltr" className={value ? "tabular-nums text-secondary-900" : "text-secondary-400"}>
        {value || placeholder}
      </span>
      <CalendarDays size={16} className="shrink-0 text-secondary-400" />
    </button>
  ),
);
DateTrigger.displayName = "DateTrigger";

export function DateInput({
  value,
  onChange,
  placeholder = "انتخاب تاریخ",
  id,
  minDate,
  maxDate,
}: {
  value: string;
  onChange: (ymd: string) => void;
  placeholder?: string;
  id?: string;
  minDate?: string;
  maxDate?: string;
}) {
  return (
    <div className="relative">
      <ReactDatePicker
        value={toDateObject(value)}
        onChange={(d: DateObject | null) => onChange(toYmd(d))}
        calendar={persian}
        locale={persian_fa}
        digits={["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]}
        format="YYYY/MM/DD"
        calendarPosition="bottom-right"
        minDate={toDateObject(minDate ?? "") ?? undefined}
        maxDate={toDateObject(maxDate ?? "") ?? undefined}
        containerClassName="w-full"
        zIndex={1100}
        render={<DateTrigger placeholder={placeholder} id={id} />}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="حذف تاریخ"
          className="absolute end-8 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-secondary-500 hover:bg-secondary-100"
        >
          <X size={13} />
        </button>
      )}
    </div>
  );
}

export function Btn({
  children,
  variant = "secondary",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  const cls =
    variant === "primary"
      ? "bg-primary text-white hover:bg-primary-600"
      : variant === "ghost"
        ? "text-secondary-700 hover:bg-secondary-100"
        : "bg-white text-secondary-800 ring-1 ring-secondary-200 hover:ring-primary hover:text-primary";
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-[13px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${cls} ${
        rest.className ?? ""
      }`}
    >
      {children}
    </button>
  );
}

export function Segmented<V extends string | number>({
  value,
  onChange,
  options,
  label,
}: {
  value: V;
  onChange: (v: V) => void;
  options: { value: V; label: string }[];
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-xl bg-secondary-100/70 p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              active ? "bg-white text-primary shadow-sm" : "text-secondary-600 hover:text-secondary-900"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
