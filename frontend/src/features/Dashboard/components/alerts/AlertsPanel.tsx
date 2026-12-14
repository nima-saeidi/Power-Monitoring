import { AlertTriangle, Bell, ChevronLeft, CircleAlert, Info, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router";
import type { IDashboardAlert, IDashboardSummary } from "../../hooks/interface";
import { formatNumber } from "../../utils/format";
import { countBySeverity, normalizeAlerts } from "../../utils/summary";
import type { Tone } from "../../utils/status";
import Panel from "../ui/Panel";
import { EmptyState, Skeleton } from "../ui/States";
import { StatusPill } from "../ui/StatusBadges";

const SEVERITY: Record<
  IDashboardAlert["severity"],
  { label: string; tone: Tone; icon: typeof AlertTriangle; stripe: string }
> = {
  critical: { label: "بحرانی", tone: "critical", icon: AlertTriangle, stripe: "bg-red-500" },
  warning: { label: "هشدار", tone: "warning", icon: CircleAlert, stripe: "bg-orange-500" },
  info: { label: "اطلاع", tone: "primary", icon: Info, stripe: "bg-primary" },
};

function CountTile({ label, value, tone }: { label: string; value: number; tone: "critical" | "primary" }) {
  const active = value > 0;
  return (
    <div className={`rounded-xl px-3.5 py-3 ${active && tone === "critical" ? "bg-red-50" : "bg-secondary-100/60"}`}>
      <p className="text-[11px] text-secondary-600">{label}</p>
      <p
        className={`mt-1 text-xl font-bold tabular-nums ${
          active && tone === "critical" ? "text-red-600" : "text-secondary-900"
        }`}
      >
        {formatNumber(value, 0)}
      </p>
    </div>
  );
}

export default function AlertsPanel({ summary }: { summary?: IDashboardSummary }) {
  const navigate = useNavigate();
  const alerts = normalizeAlerts(summary?.alerts);
  const counts = countBySeverity(alerts);

  return (
    <Panel
      title="هشدارها و اعلان‌ها"
      icon={<Bell size={18} />}
      className="h-full"
      bodyClassName="flex flex-col"
      actions={
        <button
          type="button"
          onClick={() => navigate("/alarms")}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-primary transition hover:bg-primary-50"
        >
          همه اعلان‌ها
          <ChevronLeft size={14} />
        </button>
      }
    >
      {!summary ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <CountTile label="هشدارهای فعال" value={alerts.length} tone="critical" />
            <CountTile label="اعلان‌های خوانده‌نشده" value={summary.unread_notifications} tone="primary" />
          </div>

          {alerts.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {(Object.keys(SEVERITY) as IDashboardAlert["severity"][]).map((key) => (
                <StatusPill key={key} tone={counts[key] ? SEVERITY[key].tone : "neutral"}>
                  {SEVERITY[key].label}: {formatNumber(counts[key], 0)}
                </StatusPill>
              ))}
            </div>
          )}

          <div className="mt-4 min-h-[180px] flex-1">
            {alerts.length === 0 ? (
              <EmptyState
                icon={<ShieldCheck size={22} />}
                title="هشدار فعالی وجود ندارد"
                description="همه فیدرها و لینک‌ها در محدوده مجاز کار می‌کنند."
              />
            ) : (
              <ul className="max-h-[300px] space-y-2 overflow-y-auto pl-1">
                {alerts.map((alert) => {
                  const sev = SEVERITY[alert.severity];
                  const Icon = sev.icon;
                  return (
                    <li
                      key={alert.id}
                      className="relative flex items-start gap-3 overflow-hidden rounded-xl border border-secondary-200/70 py-3 pl-3 pr-4"
                    >
                      <span className={`absolute inset-y-0 right-0 w-1 ${sev.stripe}`} aria-hidden />
                      <Icon size={16} className="mt-0.5 shrink-0 text-secondary-600" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-secondary-900">{alert.title}</p>
                        {alert.description && (
                          <p className="mt-0.5 line-clamp-2 text-xs text-secondary-600">{alert.description}</p>
                        )}
                        <div className="mt-2 flex items-center gap-2">
                          <StatusPill tone={sev.tone}>{sev.label}</StatusPill>
                          {alert.time && (
                            <span className="text-[11px] tabular-nums text-secondary-500" dir="ltr">
                              {alert.time}
                            </span>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}
    </Panel>
  );
}
