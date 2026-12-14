import { useDashboardData } from "../hooks/useDashboardData";
import AlertsPanel from "./alerts/AlertsPanel";
import DashboardHeader from "./header/DashboardHeader";
import NetworkHealth from "./health/NetworkHealth";
import KpiGrid from "./kpi/KpiGrid";
import LiveFeederMonitoring, { LiveMeta } from "./live/LiveFeederMonitoring";
import PowerAnalytics from "./power/PowerAnalytics";
import { DashboardSection } from "./ui/Panel";
import { ErrorState, InlineNotice } from "./ui/States";

export default function Dashboard() {
  const { summary, live, realtime, refreshAll, isRefreshing } = useDashboardData();
  const summaryData = summary.data;
  const summaryFailed = summary.isError && !summaryData;

  return (
    <div dir="rtl" className="mx-auto w-full max-w-[1680px] space-y-6">
      <DashboardHeader
        live={{ hasData: !!live.data, isError: live.isError, updatedAt: live.dataUpdatedAt }}
        realtime={realtime}
        summaryUpdatedAt={summary.dataUpdatedAt}
        isRefreshing={isRefreshing}
        onRefresh={refreshAll}
      />

      {summary.isError && summaryData && (
        <InlineNotice>به‌روزرسانی داده‌های تجمیعی ناموفق بود؛ آخرین داده موفق نمایش داده می‌شود.</InlineNotice>
      )}

      {summaryFailed ? (
        <ErrorState
          title="دریافت خلاصه داشبورد با خطا مواجه شد"
          description="شاخص‌های کلیدی، تحلیل توان و سلامت شبکه پس از برقراری ارتباط نمایش داده می‌شوند."
          onRetry={refreshAll}
          isRetrying={summary.isFetching}
        />
      ) : (
        <>
          <DashboardSection id="overview" title="شاخص‌های کلیدی" description="وضعیت کلی پست‌ها، فیدرها، لینک‌ها و توان شبکه">
            <KpiGrid summary={summaryData} />
          </DashboardSection>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
            <DashboardSection id="power" title="تحلیل توان" description="مقایسه مصرف، تولید و توان خالص">
              <PowerAnalytics summary={summaryData} />
            </DashboardSection>
            <DashboardSection id="alerts" title="هشدارها" description="هشدارهای فعال و اعلان‌های خوانده‌نشده">
              <AlertsPanel summary={summaryData} />
            </DashboardSection>
          </div>
          <div className="!mt-[80px]">

          <DashboardSection id="health" title="سلامت شبکه" description="توزیع وضعیت بار و آستانه‌های تعریف‌شده">
            <NetworkHealth summary={summaryData} />
          </DashboardSection>
          </div>
        </>
      )}

      <DashboardSection
        id="feeders"
        title="پایش لحظه‌ای فیدرها"
        description="آخرین اندازه‌گیری الکتریکی هر فیدر"
        aside={<LiveMeta data={live.data} />}
      >
        <LiveFeederMonitoring
          data={live.data}
          isError={live.isError}
          isFetching={live.isFetching}
          onRetry={refreshAll}
          thresholds={summaryData?.thresholds}
        />
      </DashboardSection>
    </div>
  );
}
