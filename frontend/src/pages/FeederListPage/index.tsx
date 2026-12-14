import PageLoader from "@/core/components/common/PageLoader";
import { useState } from "react";
import { useNavigate } from "react-router";
import { Edit3, Eye, Plus, Radio, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import { Button, Select } from "@/core/components/ui";
import NoData from "@/core/components/common/NoData";
import { ConfirmationModal } from "@/core/components/confirmationModal";
import { useFeedersQuery } from "@/features/feeders/services/query";
import { useGetPostsListQuery } from "@/features/posts/services/query";
import { getPostDisplayName } from "@/features/posts/utils";
import { useDeleteFeederMutation } from "@/features/feeders/services/mutation";
import PageHeader from "@/core/components/common/PageHeader";

const display = (value: unknown, fallback = "—") => {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
};

export default function FeederListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null);
  const { data: posts = [], isLoading: isPostsLoading } = useGetPostsListQuery();
  const { data: feeders = [], isLoading, isError, refetch } = useFeedersQuery(selectedPostId ?? undefined);
  const { mutateAsync: deleteFeeder, isPending: isDeleting } = useDeleteFeederMutation();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selectedFeeder = feeders.find((feeder) => feeder.id === selectedId);

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      await deleteFeeder(selectedId);
      setSelectedId(null);
      await queryClient.invalidateQueries({ queryKey: ["feeders"] });
      await queryClient.invalidateQueries({ queryKey: ["posts"] });
      await queryClient.invalidateQueries({ queryKey: ["monitoring-posts"] });
    } catch {
    }
  };

  return (
    <div dir="rtl" className="w-full min-h-full p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        <PageHeader
          title="فیدرها"
          description="مدیریت، مشاهده و سازمان‌دهی فیدرهای ثبت‌شده"
          icon={<Radio size={27} strokeWidth={1.8} />}
          actionLabel="تعریف فیدر جدید"
          actionIcon={<Plus size={19} />}
          onAction={() => navigate("/feeders/create")}
        />

        <div className="rounded-3xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-gray-900">انتخاب پست</h2>
              <p className="mt-1 text-sm text-gray-500">برای مشاهده فیدرها ابتدا پست مربوطه را انتخاب کنید.</p>
            </div>
            <div className="w-full sm:max-w-md">

              <Select
                id="feeder-post-filter"
                label="پست"
                isClearable
                isLoading={isPostsLoading}
                options={posts.map((post) => ({ label: getPostDisplayName(post.name), value: post.id }))}
                value={posts.map((post) => ({ label: getPostDisplayName(post.name), value: post.id })).find((option) => option.value === selectedPostId) ?? null}
                onChange={(option) => setSelectedPostId(option && !Array.isArray(option) ? Number((option as { label: string; value: number }).value) : null)}
                containerClassName="w-full"
              />
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
          {selectedPostId === null && (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl bg-gray-50 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                <Radio size={22} className="text-gray-500" />
              </div>
              <h3 className="text-base font-medium text-gray-900">پست را انتخاب کنید</h3>
              <p className="mt-1 text-sm text-gray-500">پس از انتخاب پست، فقط فیدرهای همان پست نمایش داده می‌شوند.</p>
            </div>
          )}

          {selectedPostId !== null && isLoading && (
            <PageLoader compact title="در حال دریافت فیدرها" message="لطفاً صبر کنید، فیدرهای پست انتخاب‌شده در حال دریافت هستند..." />
          )}

          {selectedPostId !== null && isError && !isLoading && (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl bg-gray-50 text-center">
              <h3 className="text-base font-medium text-gray-900">دریافت فیدرها با خطا مواجه شد</h3>
              <p className="mt-1 text-sm text-gray-500">لطفاً دوباره تلاش کنید.</p>
              <Button className="mt-5" onClick={() => void refetch()}>تلاش مجدد</Button>
            </div>
          )}

          {selectedPostId !== null && !isLoading && !isError && feeders.length === 0 && (
            <NoData
              title="هنوز فیدری برای این پست ثبت نشده است"
              description="برای شروع اولین فیدر را برای این پست تعریف کنید."
              actionLabel="تعریف فیدر"
              onAction={() => navigate("/feeders/create")}
              icon={<Radio size={28} strokeWidth={1.8} />}
            />
          )}

          {selectedPostId !== null && !isLoading && !isError && feeders.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-gray-100">
              <div className="overflow-x-auto">
                <table className="min-w-[900px] w-full text-right text-sm">
                  <thead className="bg-gray-50 text-xs font-semibold text-gray-500">
                    <tr>
                      <th className="px-5 py-4">نام فیدر</th>
                      <th className="px-5 py-4">شناسه</th>
                      <th className="px-5 py-4">پست</th>
                      <th className="px-5 py-4">نوع</th>
                      <th className="px-5 py-4">IP</th>
                      <th className="px-5 py-4">وضعیت</th>
                      <th className="px-5 py-4">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {feeders.map((feeder) => {
                      const connected = feeder.is_active && (feeder.consecutive_failures ?? 0) === 0;
                      return (
                        <tr key={feeder.id} className="transition-colors hover:bg-gray-50/70">
                          <td className="px-5 py-4 font-medium text-gray-900">{display(feeder.name)}</td>
                          <td className="px-5 py-4 text-gray-500">{feeder.id.toLocaleString("fa-IR")}</td>
                          <td className="px-5 py-4 text-gray-500">{feeder.post_id.toLocaleString("fa-IR")}</td>
                          <td className="px-5 py-4 text-gray-500">{display(feeder.feeder_type)}</td>
                          <td className="px-5 py-4 text-gray-500" dir="ltr">{display(feeder.ip_address)}</td>
                          <td className="px-5 py-4">
                            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${connected ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"}`}>
                              {connected ? "متصل" : "قطع"}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <button type="button" title="مشاهده جزئیات" onClick={() => navigate(`/feeders/${feeder.id}`)} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary">
                                <Eye size={16} />
                              </button>
                              <button type="button" title="ویرایش فیدر" onClick={() => navigate(`/feeders/${feeder.id}/edit`)} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary">
                                <Edit3 size={16} />
                              </button>
                              <button type="button" title="حذف فیدر" onClick={() => setSelectedId(feeder.id)} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-500 transition hover:bg-red-100">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={selectedId !== null}
        title={`آیا از حذف فیدر «${display(selectedFeeder?.name)}» مطمئن هستید؟`}
        isPending={isDeleting}
        onClose={({ didSucceed }) => {
          if (didSucceed) void handleDelete();
          else setSelectedId(null);
        }}
      />
    </div>
  );
}
