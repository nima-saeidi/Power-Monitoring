import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { IDashboardSummary, ILiveFeeder } from "../../../hooks/interface";
import { getLoadStatus } from "../../../utils/live";
import { CHART_AXIS_TICK, COLORS, LOAD_STATUS_COLOR } from "../../../utils/status";
import LiveTooltip from "./LiveTooltip";

const SERIES = "درصد بار";

interface Props {
  feeders: ILiveFeeder[];
  thresholds?: IDashboardSummary["thresholds"];
}

export default function LoadPercentChart({ feeders, thresholds }: Props) {
  const data = feeders.flatMap((f) =>
    typeof f.latest?.load_percent === "number"
      ? [
          {
            key: f.feeder_id,
            name: f.name,
            postName: f.post_name,
            value: f.latest.load_percent,
            status: f.latest.load_status ?? getLoadStatus(f),
            stale: f.latest.stale,
          },
        ]
      : [],
  );

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 44 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
        <XAxis
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tick={CHART_AXIS_TICK}
          angle={-35}
          textAnchor="end"
          interval={0}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={CHART_AXIS_TICK}
          unit="%"
          width={48}
          domain={[0, (max: number) => Math.max(100, Math.ceil(max / 10) * 10)]}
        />
        <Tooltip cursor={{ fill: COLORS.track }} content={<LiveTooltip units={{ [SERIES]: "%" }} />} />
        {thresholds && (
          <ReferenceLine y={thresholds.warning_percent} stroke={COLORS.warning} strokeDasharray="4 4" />
        )}
        {thresholds && (
          <ReferenceLine y={thresholds.critical_percent} stroke={COLORS.critical} strokeDasharray="4 4" />
        )}
        <Bar dataKey="value" name={SERIES} radius={[5, 5, 0, 0]} maxBarSize={32} isAnimationActive={false}>
          {data.map((d) => (
            <Cell key={d.key} fill={LOAD_STATUS_COLOR[d.status]} fillOpacity={d.stale ? 0.35 : 1} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
