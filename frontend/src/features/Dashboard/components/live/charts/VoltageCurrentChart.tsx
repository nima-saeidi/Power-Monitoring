import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ILiveFeeder } from "../../../hooks/interface";
import { isNum } from "../../../utils/format";
import { CHART_AXIS_TICK, COLORS } from "../../../utils/status";
import LiveTooltip from "./LiveTooltip";

const VOLTAGE_SERIES = "ولتاژ";
const CURRENT_SERIES = "جریان";

export default function VoltageCurrentChart({ feeders }: { feeders: ILiveFeeder[] }) {
  const data = feeders.flatMap((f) => {
    const voltage = isNum(f.latest?.voltage) ? f.latest.voltage : null;
    const current = isNum(f.latest?.current) ? f.latest.current : null;
    if (voltage === null && current === null) return [];
    return [{ name: f.name, postName: f.post_name, voltage, current, stale: !!f.latest?.stale }];
  });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 44 }}>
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
        <YAxis yAxisId="v" axisLine={false} tickLine={false} tick={CHART_AXIS_TICK} unit=" V" width={64} />
        <YAxis
          yAxisId="a"
          orientation="right"
          axisLine={false}
          tickLine={false}
          tick={CHART_AXIS_TICK}
          unit=" A"
          width={56}
        />
        <Tooltip
          cursor={{ fill: COLORS.track }}
          content={<LiveTooltip units={{ [VOLTAGE_SERIES]: "V", [CURRENT_SERIES]: "A" }} />}
        />
        <Bar
          yAxisId="a"
          dataKey="current"
          name={CURRENT_SERIES}
          fill={COLORS.current}
          radius={[5, 5, 0, 0]}
          maxBarSize={26}
          isAnimationActive={false}
        />
        <Line
          yAxisId="v"
          type="monotone"
          dataKey="voltage"
          name={VOLTAGE_SERIES}
          stroke={COLORS.voltage}
          strokeWidth={2.25}
          dot={{ r: 3, strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
