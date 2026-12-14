import { Play } from "lucide-react";

import { useLatestTelemetryQuery } from "../services/query";
import { formatLatest } from "../utils/format";

interface FeederRowProps {
  feeder: {
    feeder_id: number;
    name: string;
    post_id: number;
    ip_address: string;
    port: number;
    feeder_type?: string;
    is_active: boolean;
  };
  onShowChart: (feederId: number) => void;
}

export default function FeederRow({ feeder, onShowChart }: FeederRowProps) {
  const { data: latest, isLoading: isLatestLoading } = useLatestTelemetryQuery(
    feeder.feeder_id,
  );

  return (
    <tr key={feeder.feeder_id} className="transition-colors hover:bg-gray-50/70">
      <td className="px-5 py-4 font-medium text-gray-900">{feeder.name}</td>
      <td className="px-5 py-4 text-gray-500" dir="ltr">
        {feeder.feeder_id.toLocaleString("fa-IR")}
      </td>
      <td className="px-5 py-4 text-gray-500" dir="ltr">
        {feeder.post_id.toLocaleString("fa-IR")}
      </td>
      <td className="px-5 py-4 text-gray-500" dir="ltr">
        {feeder.ip_address}:{feeder.port}
      </td>
      <td className="px-5 py-4 text-gray-500">
        {feeder.feeder_type || "—"}
      </td>
      <td className="px-5 py-4">
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${feeder.is_active ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"}`}>
          {feeder.is_active ? "فعال" : "غیرفعال"}
        </span>
      </td>
      <td className="px-5 py-4 text-gray-500" dir="ltr">
        {isLatestLoading ? "در حال دریافت..." : formatLatest(latest)}
      </td>
      <td className="px-5 py-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            title="نمایش نودار و پیش‌بینی"
            onClick={() => onShowChart(feeder.feeder_id)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary"
          >
            <Play size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
}
