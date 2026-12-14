import { type ReactNode } from "react";
import { ArrowRight, Edit3, Link2, Loader2, MapPin, Network, Ruler, Server, Zap } from "lucide-react";
import { useNavigate, useParams } from "react-router";

import PageLoader from "@/core/components/common/PageLoader";
import { Button } from "@/core/components/ui";
import { MetricChartGrid, type MetricDefinition } from "@/core/components/charts/metric";
import { useGetLinksByIdQuery, useLinkChartQuery } from "../../services/query";

const LINK_METRICS: Record<string, MetricDefinition> = {
  active_power: { title: "توان اکتیو", unit: "kW", keys: ["active_power", "activePower", "p"] },
  reactive_power: { title: "توان ری‌اکتیو", unit: "kVAr", keys: ["reactive_power", "reactivePower", "q"] },
  current: { title: "جریان", unit: "A", keys: ["current", "i"] },
  loading: { title: "درصد بارگذاری", unit: "%", keys: ["loading"] },
};

const display = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
};

const numberDisplay = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString("fa-IR") : display(value);
};

const InfoItem = ({ label, value }: { label: ReactNode; value: ReactNode }) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
    <div className="text-[10px] text-slate-400">{label}</div>
    <div className="mt-1 break-words text-sm font-medium text-slate-700">{value}</div>
  </div>
);

const Section = ({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary">{icon}</span>
      <h2 className="text-base font-bold text-slate-800">{title}</h2>
    </div>
    {children}
  </section>
);

export default function LinkDetails() {
  const { linkId } = useParams();
  const navigate = useNavigate();
  const id = Number(linkId);
  const { data: chartData, isLoading: isChartLoading } = useLinkChartQuery(id);
  const { data: link, isLoading, isError, refetch } = useGetLinksByIdQuery(id, {
    enabled: Number.isInteger(id) && id > 0,
    staleTime: 15_000,
  });

  if (!Number.isInteger(id) || id <= 0) {
    return <div dir="rtl" className="p-8 text-center text-sm text-red-500">شناسه لینک معتبر نیست.</div>;
  }

  if (isLoading) {
    return <PageLoader title="در حال دریافت اطلاعات لینک" message="لطفاً صبر کنید، اطلاعات لینک در حال دریافت است..." />;
  }

  if (isError || !link) {
    return (
      <div dir="rtl" className="mx-auto max-w-2xl p-8 text-center">
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-sm text-red-600">اطلاعات لینک دریافت نشد.</div>
        <div className="mt-4 flex justify-center gap-2">
          <Button onClick={() => void refetch()}>تلاش مجدد</Button>
          <Button variant="flat" color="default" onClick={() => navigate(-1)}>بازگشت</Button>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="w-full space-y-4 p-2 sm:p-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button type="button" onClick={() => navigate(-1)} className="mb-3 inline-flex items-center gap-1 text-xs text-slate-400 transition hover:text-primary">
            <ArrowRight size={14} /> بازگشت
          </button>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary"><Link2 size={24} /></span>
            <div>
              <h1 className="text-lg font-bold text-slate-800">{link.name}</h1>
              <p className="mt-1 text-xs text-slate-400">جزئیات کامل اتصال شبکه · شناسه {numberDisplay(link.id)}</p>
            </div>
          </div>
        </div>
        <Button onClick={() => navigate(`/links/edit/${link.id}`)} startContent={<Edit3 size={16} />}>ویرایش لینک</Button>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Section title="اطلاعات اتصال" icon={<Network size={18} />}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InfoItem label="نام لینک" value={display(link.name)} />
            <InfoItem label="شناسه" value={numberDisplay(link.id)} />
            <InfoItem label="نوع کابل" value={display(link.cable_type)} />
            <InfoItem label="وضعیت" value={<span className={link.is_active ? "text-emerald-600" : "text-rose-600"}>{link.is_active ? "فعال" : "غیرفعال"}</span>} />
          </div>
        </Section>

        <Section title="مشخصات فنی" icon={<Zap size={18} />}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InfoItem label="سطح مقطع" value={numberDisplay(link.cross_section)} />
            <InfoItem label="جریان مجاز" value={numberDisplay(link.allowed_current)} />
            <InfoItem label={<span className="inline-flex items-center gap-1.5"><Ruler size={13} /> طول لینک (م)</span>} value={numberDisplay(link.length)} />
          </div>
        </Section>

        <Section title="پست‌های متصل" icon={<MapPin size={18} />}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InfoItem label="پست مبدا" value={link.from_post?.name ? `${link.from_post.name} (${numberDisplay(link.from_post_id)})` : numberDisplay(link.from_post_id)} />
            <InfoItem label="پست مقصد" value={link.to_post?.name ? `${link.to_post.name} (${numberDisplay(link.to_post_id)})` : numberDisplay(link.to_post_id)} />
          </div>
        </Section>

        <Section title="وضعیت پست‌ها" icon={<Server size={18} />}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InfoItem label="وضعیت پست مبدا" value={link.from_post?.is_active ? "فعال" : "غیرفعال"} />
            <InfoItem label="وضعیت پست مقصد" value={link.to_post?.is_active ? "فعال" : "غیرفعال"} />
          </div>
        </Section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-bold text-slate-800">
            <Zap size={18} className="text-primary" /> نمودارهای لینک
          </h2>
          {isChartLoading && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Loader2 size={14} className="animate-spin" />
              در حال دریافت...
            </span>
          )}
        </div>
        <MetricChartGrid data={chartData} metrics={LINK_METRICS} isLoading={isChartLoading} />
      </section>
    </div>
  );
}
