import { useMemo } from "react";
import type { IDashboardSummary, ILiveFeeder } from "../../hooks/interface";
import { formatNumber } from "../../utils/format";
import { computeLiveStats } from "../../utils/live";
import Panel from "../ui/Panel";
import { ErrorState, InlineNotice, Skeleton } from "../ui/States";
import FeederChartsCard from "./FeederChartsCard";
import FeederTable from "./FeederTable";

interface Props {
  data?: ILiveFeeder[];
  isError: boolean;
  isFetching: boolean;
  onRetry: () => void;
  thresholds?: IDashboardSummary["thresholds"];
}

function MetaItem({ label, value, tone = "text-secondary-900" }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className={`text-sm font-bold tabular-nums ${tone}`}>{value}</span>
      <span className="text-[11px] text-secondary-600">{label}</span>
    </div>
  );
}

export function LiveMeta({ data }: { data?: ILiveFeeder[] }) {
  const stats = useMemo(() => computeLiveStats(data ?? []), [data]);
  if (!data) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
      <MetaItem label="آنلاین" value={`${formatNumber(stats.online, 0)}/${formatNumber(stats.total, 0)}`} tone="text-emerald-700" />
      <MetaItem label="داده قدیمی" value={formatNumber(stats.staleCount, 0)} tone={stats.staleCount ? "text-orange-600" : undefined} />
      <MetaItem label="بدون داده" value={formatNumber(stats.noDataCount, 0)} />
    </div>
  );
}

export default function LiveFeederMonitoring({ data, isError, isFetching, onRetry, thresholds }: Props) {
  if (!data) {
    return isError ? (
      <ErrorState
        title="دریافت داده‌های لحظه‌ای فیدرها با خطا مواجه شد"
        description="تلاش مجدد هر چند ثانیه به‌صورت خودکار انجام می‌شود."
        onRetry={onRetry}
        isRetrying={isFetching}
      />
    ) : (
      <div className="space-y-4">
        <Panel>
          <Skeleton className="h-[300px]" />
        </Panel>
        <Panel>
          <div className="space-y-2">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {isError && <InlineNotice>آخرین به‌روزرسانی لحظه‌ای ناموفق بود؛ داده‌های آخرین دریافت موفق نمایش داده می‌شوند.</InlineNotice>}
      <FeederChartsCard feeders={data} thresholds={thresholds} />
      <FeederTable feeders={data} thresholds={thresholds} />
    </div>
  );
}
