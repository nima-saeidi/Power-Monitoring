import MetricChart from "./MetricChart";
import { findSeries, findTimestamps, unwrapChartData } from "./series";

export interface MetricDefinition {
  title: string;
  unit: string;
  keys: string[];
}

interface MetricChartGridProps {
  data: unknown;
  metrics: Record<string, MetricDefinition>;
  isLoading?: boolean;
}

export default function MetricChartGrid({ data, metrics, isLoading }: MetricChartGridProps) {
  const series = unwrapChartData(data);
  const timestamps = findTimestamps(series);
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {Object.entries(metrics).map(([key, metric]) => (
        <MetricChart
          key={key}
          title={metric.title}
          unit={metric.unit}
          values={findSeries(series, metric.keys)}
          timestamps={timestamps}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}
