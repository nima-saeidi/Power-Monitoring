import { ArrowRight, Building2, MapPin } from "lucide-react";
import { useNavigate, useParams } from "react-router";

import PageLoader from "@/core/components/common/PageLoader";
import { Button } from "@/core/components/ui";
import { Routes } from "@/core/routes/appRoutes";
import { useGetCampusByIdQuery } from "@/features/campuses/services/query";

const Info = ({ label, value }: { label: string; value: unknown }) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
    <p className="text-xs text-slate-400">{label}</p>
    <p className="mt-1 break-words text-sm font-medium text-slate-700">
      {value === null || value === undefined || value === "" ? "—" : String(value)}
    </p>
  </div>
);

const getSubLocationLabel = (section: unknown, index: number) => {
  if (typeof section === "object" && section !== null) {
    const name = (section as { campus_name?: unknown }).campus_name;
    return name ? String(name) : `زیر بخش ${index + 1}`;
  }

  return section ? String(section) : `زیر بخش ${index + 1}`;
};

export default function CampusDetailsPage() {
  const { campusId } = useParams();
  const navigate = useNavigate();
  const id = Number(campusId);
  const { data: campus, isLoading, isError, refetch } = useGetCampusByIdQuery(id, {
    enabled: Number.isInteger(id) && id > 0,
  });

  if (!Number.isInteger(id) || id <= 0) {
    return (
      <div dir="rtl" className="p-10 text-center text-red-500">
        شناسه مکان معتبر نیست.
      </div>
    );
  }

  if (isLoading) {
    return (
      <PageLoader
        title="در حال دریافت اطلاعات مکان"
        message="لطفاً صبر کنید، اطلاعات پردیس در حال دریافت است..."
      />
    );
  }

  if (isError || !campus) {
    return (
      <div dir="rtl" className="p-10 text-center">
        <p className="text-red-500">اطلاعات مکان دریافت نشد.</p>
        <Button className="mt-4" onClick={() => void refetch()}>
          تلاش مجدد
        </Button>
      </div>
    );
  }

  return (
    <div dir="rtl" className="w-full space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate(Routes.CAMPUS_LIST)}
            className="mb-3 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-primary"
          >
            <ArrowRight size={14} />
            بازگشت به لیست مکان‌ها
          </button>

          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary">
              <Building2 size={24} />
            </span>
            <div>
              <h1 className="text-lg font-bold text-slate-800">
                {campus.campus_name}
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                جزئیات مکان · شناسه {id.toLocaleString("fa-IR")}
              </p>
            </div>
          </div>
        </div>

      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
          <MapPin size={18} className="text-primary" />
          اطلاعات مکان
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Info label="نام مکان" value={campus.campus_name} />
          <Info label="نوع مکان" value={campus.location_type} />
          <Info label="شناسه والد" value={campus.parent_id} />
          <Info label="آدرس" value={campus.address} />
        </div>

        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
          <p className="text-xs text-slate-400">توضیحات</p>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">
            {campus.description || "توضیحاتی برای این مکان ثبت نشده است."}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-bold text-slate-800">زیر‌بخش‌ها</h2>
        {campus.sub_locations?.length ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {campus.sub_locations.map((section, index) => (
              <div
                key={`${getSubLocationLabel(section, index)}-${index}`}
                className="rounded-xl border border-primary-100 bg-primary-50/50 px-4 py-3 text-sm font-medium text-primary-700"
              >
                {getSubLocationLabel(section, index)}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">زیر‌بخشی برای این مکان ثبت نشده است.</p>
        )}
      </section>
    </div>
  );
}
