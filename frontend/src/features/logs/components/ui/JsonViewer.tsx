import { useMemo, useState } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";

const SENSITIVE_KEY = /pass(word|wd)?|secret|token|api[_-]?key|authorization|cookie|session|otp|private[_-]?key|credential/i;
const MASK = "••••••";

const redact = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, SENSITIVE_KEY.test(k) ? MASK : redact(v)]),
    );
  }
  return value;
};

function Primitive({ value }: { value: unknown }) {
  if (value === null || value === undefined) return <span className="text-secondary-400">null</span>;
  if (value === MASK) return <span className="text-secondary-400">{MASK}</span>;
  if (typeof value === "string") return <span className="break-all text-emerald-700">"{value}"</span>;
  if (typeof value === "number") return <span className="text-primary-700">{value}</span>;
  if (typeof value === "boolean") return <span className="text-violet-700">{String(value)}</span>;
  return <span>{String(value)}</span>;
}

function Node({ name, value, depth }: { name?: string; value: unknown; depth: number }) {
  const isArray = Array.isArray(value);
  const isObject = !!value && typeof value === "object";
  const [open, setOpen] = useState(depth < 2);

  const label = name !== undefined && <span className="text-secondary-800">{name}: </span>;

  if (!isObject) {
    return (
      <div className="py-0.5 ps-5">
        {label}
        <Primitive value={value} />
      </div>
    );
  }

  const entries = isArray ? (value as unknown[]).map((v, i) => [String(i), v] as const) : Object.entries(value as object);
  const [openBr, closeBr] = isArray ? ["[", "]"] : ["{", "}"];

  if (entries.length === 0) {
    return (
      <div className="py-0.5 ps-5">
        {label}
        <span className="text-secondary-500">
          {openBr}
          {closeBr}
        </span>
      </div>
    );
  }

  return (
    <div className="py-0.5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 rounded text-start hover:bg-secondary-100"
      >
        <ChevronDown size={14} className={`shrink-0 text-secondary-500 transition-transform ${open ? "" : "-rotate-90"}`} />
        {label}
        <span className="text-secondary-500">
          {openBr}
          {!open && ` ${entries.length} ${isArray ? "items" : "keys"} ${closeBr}`}
        </span>
      </button>
      {open && (
        <div className="ms-[7px] border-s border-secondary-200 ps-2">
          {entries.map(([k, v]) => (
            <Node key={k} name={k} value={v} depth={depth + 1} />
          ))}
        </div>
      )}
      {open && <div className="ps-5 text-secondary-500">{closeBr}</div>}
    </div>
  );
}

export default function JsonViewer({ value, emptyLabel = "داده‌ای ثبت نشده است" }: { value: unknown; emptyLabel?: string }) {
  const safe = useMemo(() => redact(value), [value]);
  const [copied, setCopied] = useState(false);

  const isEmpty =
    safe === null ||
    safe === undefined ||
    (typeof safe === "object" && Object.keys(safe as object).length === 0);

  if (isEmpty) {
    return (
      <div className="rounded-xl border border-dashed border-secondary-200 px-4 py-5 text-center text-xs text-secondary-500">
        {emptyLabel}
      </div>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(safe, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  };

  return (
    <div className="relative rounded-xl border border-secondary-200/70 bg-secondary-100/30">
      <button
        type="button"
        onClick={copy}
        className="absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-medium text-secondary-700 ring-1 ring-secondary-200 transition hover:text-primary"
      >
        {copied ? <Check size={13} /> : <Copy size={13} />}
        {copied ? "کپی شد" : "کپی JSON"}
      </button>
      <div dir="ltr" className="max-h-[420px] overflow-auto px-3 pb-3 pt-10 text-left font-mono text-[12px] leading-5">
        <Node value={safe} depth={0} />
      </div>
    </div>
  );
}
