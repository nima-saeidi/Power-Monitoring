import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  ArrowRight,
  Edit3,
  Loader2,
  Network,
  Radio,
  Server,
  Trash2,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { MetricChartGrid, type MetricDefinition } from "@/core/components/charts/metric";
import { AddToast, Button } from "@/core/components/ui";
import PageLoader from "@/core/components/common/PageLoader";
import { Modal } from "@/core/components/ui/Modal";
import {
  useFeederChartQuery,
  useFeederQuery,
} from "@/features/feeders/services/query";
import { useDeleteFeederMutation } from "@/features/feeders/services/mutation";

const labels: Record<string, MetricDefinition> =
  {
    active_power: {
      title: "توان اکتیو",
      unit: "kW",
      keys: ["active_power", "activePower", "active-power", "p"],
    },
    reactive_power: {
      title: "توان ری راکتیو",
      unit: "kW",
      keys: ["reactive_power", "reactivePower", "reactive-power", "q"],
    },
    voltage: { title: "ولتاژ", unit: "V", keys: ["voltage", "v"] },
    current: { title: "جریان", unit: "A", keys: ["current", "i"] },
    power_factor: {
      title: "ضریب توان",
      unit: "PF",
      keys: ["power_factor", "powerFactor", "power-factor", "pf"],
    },
  };

const Info = ({ label, value }: { label: string; value: unknown }) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
    <div className="text-[10px] text-slate-400">{label}</div>
    <div className="mt-1 break-words text-sm font-medium text-slate-700">
      {value == null || value === "" ? "—" : String(value)}
    </div>
  </div>
);

export default function FeederDetailsPage() {
  const { feederId } = useParams();
  const id = Number(feederId);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: feeder, isLoading, isError, refetch } = useFeederQuery(id);
  const { data: chartData, isLoading: chartLoading } = useFeederChartQuery(id);
  const del = useDeleteFeederMutation();
  const [open, setOpen] = useState(false);
  if (!Number.isInteger(id) || id <= 0)
    return (
      <div dir="rtl" className="p-8 text-center text-red-500">
        شناسه فیدر معتبر نیست.
      </div>
    );
  if (isLoading)
    return (
      <PageLoader
        title="در حال دریافت اطلاعات فیدر"
        message="لطفاً صبر کنید، اطلاعات فیدر در حال دریافت است..."
      />
    );
  if (isError || !feeder)
    return (
      <div dir="rtl" className="p-10 text-center">
        <p className="text-red-500">اطلاعات فیدر دریافت نشد.</p>
        <Button className="mt-4" onClick={() => void refetch()}>
          تلاش مجدد
        </Button>
      </div>
    );
  const remove = async () => {
    try {
      await del.mutateAsync(id);
      await qc.invalidateQueries({ queryKey: ["feeders"] });
      await qc.invalidateQueries({ queryKey: ["monitoring-posts"] });
      AddToast({
        color: "success",
        title: "حذف موفق",
        description: "فیدر حذف شد.",
      });
      navigate(`/posts/${feeder.post_id}`);
    } catch {}
  };
  return (
    <div dir="rtl" className="w-full space-y-5 p-2 sm:p-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-2 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-primary"
          >
            <ArrowRight size={14} /> بازگشت
          </button>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary">
              <Radio size={24} />
            </span>
            <div>
              <h1 className="text-lg font-bold text-slate-800">
                {feeder.name}
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                جزئیات فیدر · شناسه {id.toLocaleString("fa-IR")}
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => navigate(`/feeders/${id}/edit`)}
            startContent={<Edit3 size={16} />}
          >
            ویرایش
          </Button>
          <Button
            color="danger"
            variant="flat"
            onClick={() => setOpen(true)}
            startContent={<Trash2 size={16} />}
          >
            حذف
          </Button>
        </div>
      </div>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
          <Network size={18} className="text-primary" /> مشخصات فیدر
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Info label="نام" value={feeder.name} />
          <Info label="نوع" value={feeder.feeder_type} />
          <Info label="پست" value={feeder.post_id} />
          <Info
            label="جریان مجاز"
            value={
              feeder.max_current == null ? null : `${feeder.max_current} A`
            }
          />
          <Info label="IP Address" value={feeder.ip_address} />
          <Info label="Port" value={feeder.port} />
          <Info
            label="وضعیت"
            value={
              feeder.is_active && (feeder.consecutive_failures ?? 0) === 0
                ? "متصل"
                : "قطع"
            }
          />
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
          <Server size={18} className="text-primary" /> رجیسترها
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Info label="توان اکتیو" value={feeder.active_power_register} />
          <Info label="توان ری راکتیو" value={feeder.reactive_power_register} />
          <Info label="ولتاژ" value={feeder.voltage_register} />
          <Info label="جریان" value={feeder.current_register} />
          <Info label="ضریب توان" value={feeder.power_factor_register} />
        </div>
      </section>
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800">نمودارهای فیدر</h2>
          </div>
          {chartLoading && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Loader2 size={14} className="animate-spin" />
              در حال دریافت...
            </span>
          )}
        </div>
        <MetricChartGrid data={chartData} metrics={labels} isLoading={chartLoading} />
      </div>
      <Modal isOpen={open} onClose={() => setOpen(false)}>
        <Modal.Header>حذف فیدر</Modal.Header>
        <Modal.Body>
          <p className="text-sm text-slate-600">
            آیا از حذف «{feeder.name}» مطمئن هستید؟
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="flat" onClick={() => setOpen(false)}>
            انصراف
          </Button>
          <Button
            color="danger"
            isLoading={del.isPending}
            onClick={() => void remove()}
          >
            حذف
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
