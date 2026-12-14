import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatNumber } from "../../utils/format";
import { COLORS } from "../../utils/status";

export interface DonutSegment {
  key: string;
  label: string;
  value: number;
  color: string;
}

interface Props {
  segments: DonutSegment[];
  centerValue: string;
  centerLabel: string;
  size?: number;
}

export default function StatusDonut({ segments, centerValue, centerLabel, size = 150 }: Props) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const visible = segments.filter((s) => s.value > 0);

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={total > 0 ? visible : [{ key: "empty", label: "بدون داده", value: 1, color: COLORS.track }]}
              dataKey="value"
              nameKey="label"
              innerRadius="72%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              paddingAngle={visible.length > 1 ? 2 : 0}
              stroke="none"
              isAnimationActive={false}
            >
              {(total > 0 ? visible : [{ key: "empty", color: COLORS.track }]).map((s) => (
                <Cell key={s.key} fill={s.color} />
              ))}
            </Pie>
            {total > 0 && (
              <Tooltip
                formatter={(value, name) => [`${formatNumber(Number(value), 0)}`, String(name)]}
                contentStyle={{ borderRadius: 10, border: "1px solid #E4EDF8", fontSize: 12, direction: "rtl" }}
              />
            )}
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tabular-nums text-secondary-900">{centerValue}</span>
          <span className="text-[11px] text-secondary-600">{centerLabel}</span>
        </div>
      </div>

      <ul className="w-full flex-1 space-y-2.5">
        {segments.map((s) => {
          const pct = total > 0 ? (s.value / total) * 100 : 0;
          return (
            <li key={s.key} className="flex items-center gap-3 text-xs">
              <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: s.color }} />
              <span className="flex-1 text-secondary-700">{s.label}</span>
              <span className="font-semibold tabular-nums text-secondary-900">{formatNumber(s.value, 0)}</span>
              <span className="w-10 text-left tabular-nums text-secondary-500" dir="ltr">
                {formatNumber(pct, 0)}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
