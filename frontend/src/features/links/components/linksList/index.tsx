import {
  ChevronDown,
  ChevronLeft,
  Eye,
  Link2,
  Edit3,
  Plus,
  Trash2,
} from "lucide-react";
import NoData from "@/core/components/common/NoData";
import PageHeader from "@/core/components/common/PageHeader";

import HierarchicalTree, {
  type HierarchicalTreeNode,
} from "@/core/components/common/HierarchicalTree";
import { Button, Container } from "@/core/components/ui";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";

import { ConfirmationModal } from "@/core/components/confirmationModal";

import { useLinksList } from "../../hooks/uselinksList";
import type { TGetLinkResult } from "../../services/interface";

type LinkTreeNode = HierarchicalTreeNode & {
  label: string;
  type: "link" | "details";
  link?: TGetLinkResult;
};

const buildLinkTree = (links: TGetLinkResult[]): LinkTreeNode[] => {
  return links.map((link) => ({
    id: `link-${link.id}`,
    label: link.name,
    type: "link" as const,
    link,
    children: [
      {
        id: `link-${link.id}-details`,
        label: "جزئیات لینک",
        type: "details" as const,
        link,
      },
    ],
  }));
};

export default function LinksList() {
  const {
    links,
    isLinksLoading,
    isLinksError,
    refetchLinks,

    handleCreateLinks,
    handleUpdateLinks,
    handleDeleteLinks,
    handleConfirmDelete,

    isDeleteLinksPending,

    deleteModalState,
    toggleDeleteModalState,
  } = useLinksList();
  const navigate = useNavigate();

  const linkTree = useMemo(() => buildLinkTree(links), [links]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  if (isLinksError) {
    return (
      <div className="w-full p-4 sm:p-15">
        <Container className="flex min-h-[300px] flex-col items-center justify-center text-center bg-gray-50">
          <h3 className="text-base font-medium text-gray-900">
            دریافت لینک‌ها با خطا مواجه شد
          </h3>

          <p className="mt-1 text-sm text-gray-500">لطفاً دوباره تلاش کنید.</p>

          <Button className="mt-5" onClick={() => refetchLinks()}>
            تلاش مجدد
          </Button>
        </Container>
      </div>
    );
  }

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        <PageHeader
          title="لینک‌ها"
          description="مدیریت و سازمان‌دهی لینک‌های ثبت‌شده"
          icon={<Link2 size={27} strokeWidth={1.8} />}
          actionLabel="ایجاد لینک جدید"
          actionIcon={<Plus size={19} />}
          onAction={handleCreateLinks}
        />

        {isLinksLoading && (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-primary" />
          </div>
        )}

        {!isLinksLoading && links.length === 0 && (
          <NoData
            title="هنوز لینکی ثبت نشده است"
            description="برای شروع اولین لینک خود را ایجاد کنید."
            actionLabel="ایجاد لینک"
            onAction={handleCreateLinks}
          />
        )}

        {!isLinksLoading && links.length > 0 && (
          <div className="rounded-3xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-col gap-3 border-b border-gray-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-gray-800">
                  ساختار لینک‌ها
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  برای مشاهده اطلاعات هر لینک، آن را باز کنید.
                </p>
              </div>
              <div className="flex w-fit items-center gap-2 rounded-full bg-gray-50 px-3 py-1.5 text-sm font-medium text-gray-500">
                <span className="h-2 w-2 rounded-full bg-primary" />
                {links.length} لینک
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-gray-100 pt-1">
              {linkTree.map((rootNode) => (
                <HierarchicalTree
                  key={rootNode.id}
                  node={rootNode}
                  expanded={expanded}
                  onToggle={(id) =>
                    setExpanded((current) => ({
                      ...current,
                      [id]: !current[id],
                    }))
                  }
                  renderNode={({
                    node,
                    depth,
                    hasChildren,
                    isExpanded,
                    toggle,
                  }) => (
                    <div
                      dir="rtl"
                      className="flex min-h-12 items-center justify-between gap-4 border-b border-slate-100 bg-white px-3 py-2 text-right text-[11px] text-slate-700 last:border-b-0 hover:bg-slate-50"
                      style={{ paddingRight: `${14 + depth * 34}px` }}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        {hasChildren ? (
                          <button
                            type="button"
                            onClick={toggle}
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
                          >
                            {isExpanded ? (
                              <ChevronDown size={14} />
                            ) : (
                              <ChevronLeft size={14} />
                            )}
                          </button>
                        ) : (
                          <span className="w-6 shrink-0" />
                        )}
                        <Link2 size={13} className="shrink-0 text-slate-400" />
                        <div className="min-w-0">
                          {node.type === "link" ? (
                            <button
                              type="button"
                              className="truncate text-right font-semibold text-slate-700 hover:text-primary"
                              onClick={() =>
                                navigate(`/links/${node.link!.id}`)
                              }
                            >
                              {node.label}
                            </button>
                          ) : (
                            <p className="truncate font-medium text-slate-700">
                              {node.label}
                            </p>
                          )}
                          {node.type === "link" && node.link && (
                            <p className="mt-0.5 text-[10px] text-slate-400">
                              پست مبدا: {node.link.from_post_id} · پست مقصد:{" "}
                              {node.link.to_post_id}
                            </p>
                          )}
                          {node.type === "details" && node.link && (
                            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-slate-400">
                              <span>پست مبدا: {node.link.from_post_id}</span>
                              <span>پست مقصد: {node.link.to_post_id}</span>
                              <span>نوع کابل: {node.link.cable_type}</span>
                              <span>سطح مقطع: {node.link.cross_section}</span>
                              <span>
                                جریان مجاز: {node.link.allowed_current}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      {node.type === "link" && node.link && (
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="flat"
                            isIconOnly
                            title="مشاهده جزئیات"
                            aria-label="مشاهده جزئیات"
                            startContent={<Eye size={16} />}
                            children={null}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary"
                            onClick={() => navigate(`/links/${node.link!.id}`)}
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="flat"
                            isIconOnly
                            title="ویرایش"
                            aria-label="ویرایش"
                            startContent={<Edit3 size={16} />}
                            children={null}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary"
                            isLoading={isDeleteLinksPending}
                            onClick={() => handleUpdateLinks(node.link!.id)}
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="flat"
                            color="danger"
                            isIconOnly
                            title="حذف"
                            aria-label="حذف"
                            startContent={<Trash2 size={16} />}
                            children={null}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-rose-500 transition hover:bg-rose-100"
                            isLoading={isDeleteLinksPending}
                            onClick={() => handleDeleteLinks(node.link!.id)}
                          />
                        </div>
                      )}
                    </div>
                  )}
                />
              ))}
            </div>
          </div>
        )}

        <ConfirmationModal
          isOpen={deleteModalState.isOpen}
          title="آیا از حذف لینک انتخاب شده مطمئن هستید؟"
          isPending={isDeleteLinksPending}
          onClose={({ didSucceed }) => {
            if (didSucceed) {
              handleConfirmDelete();
            } else {
              toggleDeleteModalState();
            }
          }}
        />
      </div>
    </div>
  );
}
