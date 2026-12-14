import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/core/components/ui";
import { IcampusAccordionItemProps } from "./interface";

const campusAccordionItem = ({
  campus,
  index,
  onEdit,
  onDelete,
  isDeletePending,
}: IcampusAccordionItemProps) => {
  return {
    key: String(campus.id),

    title: (
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-lg
              bg-primary-100
              text-sm
              font-bold
              text-primary
            "
          >
            {index + 1}
          </div>

          <div className="flex flex-col">
            <span className="font-bold text-gray-800">
              {campus.campus_name}
            </span>

            <span className="text-xs text-gray-400">
              {campus?.sub_locations?.length || 0} زیر بخش
            </span>
          </div>
        </div>
      </div>
    ),

    children: (
      <div className="space-y-6 px-2 py-4">
        <div>
          <h3 className="mb-3 text-sm font-bold text-gray-700">
            زیر بخش‌ها :{" "}
          </h3>

          {campus?.sub_locations?.length ? (
            <div className="flex flex-wrap gap-2">
              {campus?.sub_locations.map((section: any, index: number) => {
                const sectionLabel = typeof section === "object" ? section?.campus_name : section;

                return (
                  <div key={`${sectionLabel ?? index}-${index}`} className="flex items-center gap-4">
                    <span
                      className="
                        rounded-lg
                        px-3
                        py-2
                        text-xs
                        font-medium
                        bg-primary-500
                        text-primary-50
                      "
                    >
                      {sectionLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-400">زیر بخشی ثبت نشده است</p>
          )}
        </div>
        <div className="flex items-center gap-3 mb-5">
          <h3 className="text-sm font-bold text-gray-700">توضیحات : </h3>

          <p className="text-sm leading-7 text-gray-600">
            {campus.description || "توضیحاتی ثبت نشده است"}
          </p>
        </div>
        <div className="flex justify-end gap-2 border-t border-gray-100 pt-5">
          <Button
            type="button"
            variant="flat"
            startContent={<Pencil size={16} />}
            onClick={() => onEdit(campus.id)}
          >
            ویرایش
          </Button>

          <Button
            type="button"
            variant="flat"
            color="danger"
            startContent={<Trash2 size={16} />}
            isLoading={isDeletePending}
            onClick={() => onDelete(campus.id)}
          >
            حذف
          </Button>
        </div>
      </div>
    ),
  };
};

export default campusAccordionItem;
