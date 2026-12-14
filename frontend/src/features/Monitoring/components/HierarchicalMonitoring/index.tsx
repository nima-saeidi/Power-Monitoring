import {
  ChevronsDown,
  ChevronsUp,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ConfirmationModal } from "@/core/components/confirmationModal";
import { deletePost } from "@/features/posts/services/api";
import { AddToast } from "@/core/components/ui";
import PageLoader from "@/core/components/common/PageLoader";

import { useHierarchicalMonitoring } from "../../hooks/useHierarchicalMonitoring";
import MonitoringTreeNode from "./components/treeNode";

export default function HierarchicalMonitoring() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const { mutateAsync: deleteMutate, isPending: isDeletePending } = useMutation(
    { mutationFn: deletePost },
  );

  const {
    root,
    filteredRoot,

    expanded,
    query,
    status,

    setQuery,
    setStatus,

    toggle,
    expandAll,
    collapseAll,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useHierarchicalMonitoring();

  const handleDelete = async (didSucceed: boolean) => {
    if (!didSucceed || !deleteTarget) {
      setDeleteTarget(null);
      return;
    }
    try {
      await deleteMutate(deleteTarget.id);
      await queryClient.invalidateQueries({ queryKey: ["monitoring-posts"] });
      await queryClient.invalidateQueries({ queryKey: ["getPostsList"] });
      setDeleteTarget(null);
      AddToast({
        color: "success",
        title: "حذف موفق",
        description: `پست «${deleteTarget.name}» حذف شد.`,
      });
    } catch { }
  };

  return (
    <div dir="rtl" className="w-full text-right text-slate-800">
      <div
        className="
          overflow-hidden
          rounded-2xl
          border
          border-slate-200
          bg-white
          shadow-sm
        "
      >
        <div
          className="
            border-b
            border-slate-200
            bg-white
            px-5
            py-4
          "
        >
          <div
            className="
              flex
              flex-col
              gap-4
              lg:flex-row
              lg:items-center
              lg:justify-between
            "
          >
            <div>
              <div
                className="
                  flex
                  items-center
                  gap-2
                  text-sm
                  font-bold
                  text-slate-800
                "
              >
                <SlidersHorizontal size={17} className="text-slate-500" />
                نمایش سلسله مراتبی سیستم
              </div>

              {root.dataComplete === false && !isError && (
                <p className="mt-1 text-[10px] text-amber-600">
                  بخشی از اطلاعات از سرور دریافت نشده؛ موارد موجود نمایش داده
                  می‌شوند.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={expandAll}
                className="
                  inline-flex
                  items-center
                  gap-1.5
                  rounded-lg
                  border
                  border-slate-200
                  bg-white
                  px-3
                  py-2
                  text-[10px]
                  text-slate-600
                  transition
                  hover:bg-slate-50
                "
              >
                <ChevronsDown size={14} />
                باز کردن همه
              </button>

              <button
                type="button"
                onClick={collapseAll}
                className="
                  inline-flex
                  items-center
                  gap-1.5
                  rounded-lg
                  border
                  border-slate-200
                  bg-white
                  px-3
                  py-2
                  text-[10px]
                  text-slate-600
                  transition
                  hover:bg-slate-50
                "
              >
                <ChevronsUp size={14} />
                بستن همه
              </button>
            </div>
          </div>

          {isError && (
            <div className="mt-3 flex items-center justify-between rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-[11px] text-red-600">
              <span>دریافت اطلاعات پست‌ها از سرور انجام نشد.</span>
              <button
                type="button"
                onClick={() => refetch()}
                className="font-semibold hover:underline"
              >
                تلاش مجدد
              </button>
            </div>
          )}

          <div
            className="
              mt-4
              flex
              flex-col
              gap-2
              sm:flex-row
            "
          >
            <label className="relative flex-1">
              <Search
                size={15}
                className="
                  absolute
                  right-3
                  top-1/2
                  -translate-y-1/2
                  text-slate-400
                "
              />

              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="جستجوی نام یا کد..."
                dir="rtl"
                className="
                  w-full
                  rounded-lg
                  border
                  border-slate-200
                  bg-slate-50
                  py-2.5
                  pr-9
                  pl-3
                  text-xs
                  outline-none
                  transition
                  focus:border-slate-300
                  focus:bg-white
                "
              />
            </label>

            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as typeof status)
              }
              className="
                rounded-lg
                border
                border-slate-200
                bg-slate-50
                px-3
                py-2
                text-xs
                outline-none
                focus:bg-white
              "
            >
              <option value="all">همه وضعیت‌ها</option>

              <option value="online">متصل</option>

              <option value="offline">قطع</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <PageLoader
            title="در حال بارگذاری ساختار مانیتورینگ"
            message="در حال دریافت اطلاعات پست‌ها و فیدرها..."
            compact
          />
        ) : isError && root.children?.length === 0 ? (
          <div className="px-5 py-10 text-center text-xs text-slate-400">
            اطلاعات مانیتورینگ در دسترس نیست.
          </div>
        ) : (
          <div>
            <div className="w-full">
              <div
                dir="rtl"
                className="
                grid
                grid-cols-[55%_13%_17%_15%]
                border-b
                border-slate-200
                bg-slate-50
                text-right
                text-[10px]
                font-semibold
                text-slate-500
              "
              >
                <div className="px-3 py-3">ساختار / نام</div>
                <div className="px-3 py-3">وضعیت</div>
                <div className="px-3 py-3">میزان مصرف</div>
                <div className="px-3 py-3">عملیات</div>
              </div>

              <MonitoringTreeNode
                node={filteredRoot}
                expanded={expanded}
                onToggle={toggle}
                onViewPost={(postId) => navigate(`/posts/${postId}`)}
                onDeletePost={(postId, postName) =>
                  setDeleteTarget({ id: postId, name: postName })
                }
                onViewFeeder={(feederId) => navigate(`/feeders/${feederId}`)}
              />
            </div>
          </div>
        )}

        <ConfirmationModal
          isOpen={Boolean(deleteTarget)}
          isPending={isDeletePending}
          title={
            deleteTarget
              ? `آیا از حذف پست «${deleteTarget.name}» مطمئن هستید؟`
              : "آیا از حذف پست مطمئن هستید؟"
          }
          onClose={({ didSucceed }) => void handleDelete(didSucceed)}
        />
      </div>
    </div>
  );
}
