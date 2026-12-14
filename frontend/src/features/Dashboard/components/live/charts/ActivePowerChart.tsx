import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ILiveFeeder } from "../../../hooks/interface";
import { getRole } from "../../../utils/live";
import { CHART_AXIS_TICK, COLORS, ROLE_COLOR } from "../../../utils/status";
import LiveTooltip from "./LiveTooltip";

const SERIES = "توان اکتیو";

export default function ActivePowerChart({ feeders }: { feeders: ILiveFeeder[] }) {
  const data = feeders.flatMap((f) =>
    typeof f.latest?.active_power === "number"
      ? [
          {
            key: f.feeder_id,
            name: f.name,
            postName: f.post_name,
            value: f.latest.active_power,
            role: getRole(f),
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
        <YAxis axisLine={false} tickLine={false} tick={CHART_AXIS_TICK} unit=" kW" width={72} />
        <Tooltip cursor={{ fill: COLORS.track }} content={<LiveTooltip units={{ [SERIES]: "kW" }} />} />
        <Bar dataKey="value" name={SERIES} radius={[5, 5, 0, 0]} maxBarSize={32} isAnimationActive={false}>
          {data.map((d) => (
            <Cell key={d.key} fill={d.role ? ROLE_COLOR[d.role] : COLORS.neutral} fillOpacity={d.stale ? 0.35 : 1} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
