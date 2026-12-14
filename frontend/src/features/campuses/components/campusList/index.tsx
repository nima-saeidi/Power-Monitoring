import PageLoader from "@/core/components/common/PageLoader";
import HierarchicalTree, {
  type HierarchicalTreeNode,
} from "@/core/components/common/HierarchicalTree";
import { Building2, ChevronDown, ChevronLeft, Edit3, Eye, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";

import { Button } from "@/core/components/ui";
import NoData from "@/core/components/common/NoData";
import PageHeader from "@/core/components/common/PageHeader";
import { ConfirmationModal } from "@/core/components/confirmationModal";
import { Routes } from "@/core/routes/appRoutes";
import { usecampusesList } from "../../hooks/useCampusesList";
import type { TGetCompusResult } from "../../services/interface";

type CampusTreeNode = HierarchicalTreeNode & {
  label: string;
  type: "root" | "campus" | "subLocation";
  campus?: TGetCompusResult;
  locationId?: number;
};

const getSubLocationLabel = (section: unknown, index: number) => {
  if (typeof section === "object" && section !== null) {
    const name = (section as { campus_name?: unknown }).campus_name;
    return name ? String(name) : `زیر بخش ${index + 1}`;
  }

  return section ? String(section) : `زیر بخش ${index + 1}`;
};

const buildCampusTree = (campuses: TGetCompusResult[]): CampusTreeNode[] =>
  campuses.map((campus, index) => ({
    id: `campus-${campus.id}`,
    label: campus.campus_name || `پردیس ${index + 1}`,
    type: "campus",
    campus,
    locationId: campus.id,
    children: (campus.sub_locations ?? []).map((section, sectionIndex) => ({
      id: `campus-${campus.id}-section-${sectionIndex}`,
      label: getSubLocationLabel(section, sectionIndex),
      type: "subLocation",
      locationId:
        typeof section === "object" && section !== null && "id" in section
          ? Number(section.id)
          : undefined,
    })),
  }));

export default function CampusesList() {
  const {
    campuses,
    iscampusesLoading,
    handleCreateCompus,
    handleUpdatecampus,
    handleDeleteCumpus,
    handleConfirmDelete,
    isDeletePending,
    deleteModalState,
    toggleDeleteModalState,
  } = usecampusesList();
  const navigate = useNavigate();

  const campusTree = useMemo(() => buildCampusTree(campuses), [campuses]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        <PageHeader
          title="پردیس‌ها"
          description="مدیریت و سازمان‌دهی پردیس‌های ثبت شده"
          icon={<Building2 size={27} strokeWidth={1.8} />}
          actionLabel="ایجاد پردیس جدید"
          actionIcon={<Plus size={19} />}
          onAction={handleCreateCompus}
        />
        <div
          className="
            rounded-3xl
            border
            border-gray-100
            bg-white
            p-4
            shadow-sm
            sm:p-6
          "
        >
          {!iscampusesLoading && campuses.length > 0 && (
            <div
              className="
                mb-5
                flex
                flex-col
                gap-3
                border-b
                border-gray-100
                pb-5
                sm:flex-row
                sm:items-center
                sm:justify-between
              "
            >
              <div>
                <h2 className="text-sm font-bold text-gray-800">
                  لیست پردیس‌ها
                </h2>

              </div>

              <div
                className="
                  flex
                  w-fit
                  items-center
                  gap-2
                  rounded-full
                  bg-gray-50
                  px-3
                  py-1.5
                  text-xs
                  font-medium
                  text-gray-500
                "
              >
                <span
                  className="
                    h-2
                    w-2
                    rounded-full
                    bg-primary

                  "
                />
                {campuses.length} پردیس
              </div>
            </div>
          )}

          {iscampusesLoading && (
            <PageLoader compact title="در حال دریافت پردیس‌ها" message="لطفاً صبر کنید، اطلاعات پردیس‌ها در حال دریافت است..." />
          )}

          {!iscampusesLoading && campuses.length === 0 && (
            <NoData
              title="هنوز پردیسی ثبت نشده است"
              description="برای شروع، اولین پردیس را ایجاد کنید و ساختار دانشگاه را در سامانه مدیریت کنید."
              actionLabel="ایجاد اولین پردیس"
              onAction={handleCreateCompus}
              icon={<Building2 size={28} strokeWidth={1.8} />}
            />
          )}

          {!iscampusesLoading && campuses.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-gray-100 pt-1">
              {campusTree.map((campusNode) => (
                <HierarchicalTree
                  key={campusNode.id}
                  node={campusNode}
                  expanded={expanded}
                  onToggle={(id) =>
                    setExpanded((current) => ({
                      ...current,
                      [id]: !current[id],
                    }))
                  }
                  renderNode={({ node, depth, hasChildren, isExpanded, toggle }) => (
                    <div
                      dir="rtl"
                      className="flex min-h-14 items-center justify-between gap-4 border-b border-slate-100 bg-white px-4 py-3 text-right text-[11px] text-slate-700 last:border-b-0 hover:bg-slate-50"
                      style={{ paddingRight: `${14 + depth * 34}px` }}
                    >
                    <div className="flex min-w-0 items-center gap-2">
                      {hasChildren ? (
                        <button
                          type="button"
                          onClick={toggle}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-50"
                        >
                          {isExpanded ? <ChevronDown size={16} /> : <ChevronLeft size={16} />}
                        </button>
                      ) : (
                        <span className="w-7 shrink-0" />
                      )}

                      <Building2 size={16} className="shrink-0 text-primary" />
                      <div className="min-w-0">
                        <p className={`truncate ${node.type === "root" ? "font-bold text-slate-800" : node.type === "campus" ? "font-semibold text-slate-700" : "font-medium text-slate-700"}`}>
                          {node.label}
                        </p>
                        {node.type === "campus" && (
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            {node.children?.length ?? 0} زیر بخش
                          </p>
                        )}
                      </div>
                    </div>

                    {node.type !== "root" && node.locationId && (
                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="flat"
                          isIconOnly
                          title="مشاهده جزئیات"
                          aria-label="مشاهده جزئیات"
                          startContent={<Eye size={15} />}
                          children={null}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary"
                          onClick={() => {
                            navigate(
                              `${Routes.CAMPUS_DETAILS.replace(":campusId", String(node.locationId))}`,
                            );
                          }}
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="flat"
                          startContent={<Edit3 size={14} />}
                          isIconOnly
                          title="ویرایش"
                          aria-label="ویرایش"
                          children={null}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary"
                          onClick={() => {
                            handleUpdatecampus(node.locationId!);
                          }}
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="flat"
                          color="danger"
                          startContent={<Trash2 size={14} />}
                          isIconOnly
                          title="حذف"
                          aria-label="حذف"
                          children={null}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-500 transition hover:bg-red-100"
                          isLoading={isDeletePending}
                          onClick={() => {
                            handleDeleteCumpus(node.locationId!);
                          }}
                        />
                      </div>
                    )}
                    </div>
                  )}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={deleteModalState.isOpen}
        title="آیا از حذف پردیس انتخاب شده مطمئن هستید؟"
        isPending={isDeletePending}
        onClose={({ didSucceed }) => {
          if (didSucceed) {
            handleConfirmDelete();
          } else {
            toggleDeleteModalState();
          }
        }}
      />
    </div>
  );
}
