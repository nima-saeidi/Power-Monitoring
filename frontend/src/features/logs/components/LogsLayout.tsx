import type { ReactNode } from "react";
import { NavLink } from "react-router";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { Activity, Cpu, History, LayoutDashboard, RefreshCw, ScrollText, SquareTerminal } from "lucide-react";
import { LOGS_QUERY_ROOT } from "../services/query";
import { formatTimeOfDay } from "../utils/format";
import { LOGS_ROUTES } from "../utils/constants";
import { DateTool } from "@/core/utils/date";

const TABS = [
  { to: LOGS_ROUTES.overview, label: "نمای کلی", icon: LayoutDashboard, end: true },
  { to: LOGS_ROUTES.audit, label: "لاگ ممیزی", icon: ScrollText, end: false },
  { to: LOGS_ROUTES.commands, label: "لاگ فرمان‌ها", icon: SquareTerminal, end: false },
  { to: LOGS_ROUTES.deviceTests, label: "آزمون تجهیزات", icon: Cpu, end: false },
] as const;

export default function LogsLayout({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const fetching = useIsFetching({ queryKey: LOGS_QUERY_ROOT });

  const active = queryClient.getQueryCache().findAll({ queryKey: LOGS_QUERY_ROOT, type: "active" });
  const lastUpdated = active.reduce((max, q) => Math.max(max, q.state.dataUpdatedAt), 0);

  const refresh = () => queryClient.invalidateQueries({ queryKey: LOGS_QUERY_ROOT, refetchType: "active" });

  return (
    <div dir="rtl" className="mx-auto w-full max-w-[1680px] space-y-5 p-4 sm:p-6">
      <header className="overflow-hidden rounded-2xl border border-secondary-200/70 bg-white shadow-[0_1px_2px_rgba(29,41,92,0.04)]">
        <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary sm:flex">
              <History size={24} />
            </span>
            <div className="min-w-0">

              <h1 className="mt-1 text-xl font-bold text-secondary-900 sm:text-2xl">لاگ‌ها و پایش</h1>
              <p className="mt-1 text-sm text-secondary-600">فعالیت‌های سامانه، تاریخچه فرمان‌ها و عیب‌یابی تجهیزات</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            <button
              type="button"
              onClick={refresh}
              disabled={fetching > 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <RefreshCw size={16} className={fetching ? "animate-spin" : ""} />
              {fetching ? "در حال به‌روزرسانی" : "به‌روزرسانی"}
            </button>
          </div>
        </div>

        <nav aria-label="بخش‌های لاگ" className="border-t border-secondary-200/70 bg-secondary-100/40 px-3">
          <ul className="flex gap-1 overflow-x-auto py-2">
            {TABS.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      isActive
                        ? "bg-white text-primary shadow-sm ring-1 ring-secondary-200/70"
                        : "text-secondary-700 hover:bg-white hover:text-primary"
                    }`
                  }
                >
                  <Icon size={15} />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {children}
    </div>
  );
}
