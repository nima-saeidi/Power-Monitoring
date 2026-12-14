import type { ReactNode } from "react";
import { BellRing, MonitorSmartphone, Play, RotateCcw, Volume2 } from "lucide-react";
import { soundManager } from "../engine/soundManager";
import { useAlertStore } from "../store/alertStore";
import { useAlertPreferences, type ToastDuration, type ToastPosition } from "../store/preferencesStore";
import type { SoundKey } from "../types";

function Toggle({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className={`flex items-start justify-between gap-4 rounded-lg border border-gray-200 p-3 ${disabled ? "opacity-50" : "cursor-pointer"}`}>
      <span>
        <span className="block text-sm text-gray-800">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-gray-500">{hint}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 shrink-0 accent-primary"
      />
    </label>
  );
}

function Section({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-800">
        <span className="text-primary">{icon}</span>
        {title}
      </h3>
      {children}
    </div>
  );
}

const SOUND_TESTS: { key: SoundKey; label: string }[] = [
  { key: "critical", label: "بحرانی" },
  { key: "error", label: "قطع ارتباط / خطا" },
  { key: "warning", label: "هشدار" },
  { key: "notification", label: "اطلاع‌رسانی" },
];

const POSITIONS: { value: ToastPosition; label: string }[] = [
  { value: "top-right", label: "بالا راست" },
  { value: "top-left", label: "بالا چپ" },
  { value: "top-center", label: "بالا وسط" },
  { value: "bottom-right", label: "پایین راست" },
  { value: "bottom-left", label: "پایین چپ" },
];

const DURATIONS: { value: ToastDuration; label: string }[] = [
  { value: "short", label: "کوتاه" },
  { value: "normal", label: "معمولی (اطلاع ۵، هشدار ۸، خطا ۱۰ ثانیه)" },
  { value: "long", label: "طولانی" },
];

const selectCls = "mt-2 h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:border-primary";

export default function NotificationPreferences() {
  const p = useAlertPreferences();
  const audioReady = useAlertStore((s) => s.audioReady);
  const off = !p.enabled;
  const soundOff = off || !p.sound.enabled;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6" aria-labelledby="alert-prefs-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="alert-prefs-title" className="flex items-center gap-2 text-base font-bold text-gray-900">
            <BellRing size={19} className="text-primary" />
            اعلان‌های لحظه‌ای و صدای هشدار
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            این تنظیمات فقط برای همین مرورگر ذخیره می‌شوند و بلافاصله در همه صفحات اعمال می‌شوند.
          </p>
        </div>
        <button
          type="button"
          onClick={p.reset}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50"
        >
          <RotateCcw size={14} />
          بازگردانی پیش‌فرض
        </button>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-3">
        <Section title="عمومی" icon={<BellRing size={16} />}>
          <div className="space-y-2">
            <Toggle label="فعال‌سازی اعلان‌ها" hint="اعلان شناور و صدا؛ به‌روزرسانی داده‌ها همیشه ادامه دارد" checked={p.enabled} onChange={(v) => p.update({ enabled: v })} />
            <Toggle label="نمایش اعلان شناور" checked={p.toasts} disabled={off} onChange={(v) => p.update({ toasts: v })} />
            <Toggle label="ثبت تاریخچه رویدادها" hint="فقط در همین نشست" checked={p.history} onChange={(v) => p.update({ history: v })} />
            <Toggle label="اعلان بازگشت به وضعیت عادی" hint="بدون صدای خطا" checked={p.recoveryNotices} disabled={off} onChange={(v) => p.update({ recoveryNotices: v })} />
          </div>
        </Section>

        <Section title="صدا" icon={<Volume2 size={16} />}>
          <div className="space-y-2">
            <Toggle label="فعال‌سازی صدا" checked={p.sound.enabled} disabled={off} onChange={(v) => p.updateSound({ enabled: v })} />
            <label className={`block rounded-lg border border-gray-200 p-3 text-sm text-gray-800 ${soundOff ? "opacity-50" : ""}`}>
              <span className="flex items-center justify-between">
                بلندی صدا
                <span className="tabular-nums text-gray-500">{Math.round(p.sound.volume * 100)}٪</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={soundOff}
                value={Math.round(p.sound.volume * 100)}
                onChange={(e) => p.updateSound({ volume: Number(e.target.value) / 100 })}
                className="mt-2 w-full accent-primary"
                aria-label="بلندی صدا"
              />
            </label>
            <Toggle label="هشدارهای بحرانی" checked={p.sound.critical} disabled={soundOff} onChange={(v) => p.updateSound({ critical: v })} />
            <Toggle label="قطع ارتباط و خطا" checked={p.sound.error} disabled={soundOff} onChange={(v) => p.updateSound({ error: v })} />
            <Toggle label="هشدارها" checked={p.sound.warning} disabled={soundOff} onChange={(v) => p.updateSound({ warning: v })} />
            <Toggle label="اعلان‌های اطلاع‌رسانی" checked={p.sound.info} disabled={soundOff} onChange={(v) => p.updateSound({ info: v })} />
            <div className="rounded-lg border border-dashed border-gray-300 p-3">
              <p className="mb-2 text-xs font-semibold text-gray-600">آزمایش صدا</p>
              <div className="flex flex-wrap gap-2">
                {SOUND_TESTS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => soundManager.play(s.key, { test: true })}
                    className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary-100"
                  >
                    <Play size={12} />
                    {s.label}
                  </button>
                ))}
              </div>
              {!audioReady && <p className="mt-2 text-[11px] text-orange-600">مرورگر پخش صدا را تا اولین تعامل کاربر مسدود می‌کند.</p>}
            </div>
          </div>
        </Section>

        <Section title="نمایش" icon={<MonitorSmartphone size={16} />}>
          <div className="space-y-3">
            <label className="block text-sm text-gray-700">
              محل نمایش اعلان
              <select value={p.display.position} onChange={(e) => p.updateDisplay({ position: e.target.value as ToastPosition })} className={selectCls}>
                {POSITIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-gray-700">
              مدت نمایش
              <select value={p.display.duration} onChange={(e) => p.updateDisplay({ duration: e.target.value as ToastDuration })} className={selectCls}>
                {DURATIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-gray-700">
              حداکثر اعلان‌های هم‌زمان
              <select value={p.display.maxVisible} onChange={(e) => p.updateDisplay({ maxVisible: Number(e.target.value) })} className={selectCls}>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <Toggle
              label="ماندگاری هشدارهای بحرانی"
              hint="تا بستن دستی یا رفع وضعیت باقی می‌ماند"
              checked={p.display.persistentCritical}
              onChange={(v) => p.updateDisplay({ persistentCritical: v })}
            />
          </div>
        </Section>
      </div>
    </section>
  );
}
