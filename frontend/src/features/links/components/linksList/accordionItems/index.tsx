import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/core/components/ui";
import { ILinkAccordionItemProps } from "./interface";

const LinkAccordionItem = ({
  link,
  index,
  onEdit,
  onDelete,
  isDeletePending,
  isUpdateLinksPending,
}: ILinkAccordionItemProps) => {
  return {
    key: String(link?.id),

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

          <div className="flex flex-col gap-2">
            <span className="font-bold text-gray-800">{link.name}</span>

            <span className="text-xs text-gray-400 ">
              پست {link.from_post_id} ← پست {link.to_post_id}
            </span>
          </div>
        </div>
      </div>
    ),

    children: (
      <div className="space-y-5 px-2 py-4">
        <div className="grid grid-cols-1 gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">پست مبدا : </span>

            <p className="mt-1 text-sm font-medium text-gray-700">
              {link.from_post_id}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">پست مقصد : </span>

            <p className="mt-1 text-sm font-medium text-gray-700">
              {link.to_post_id}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">نوع کابل : </span>

            <p className="mt-1 text-sm font-medium text-gray-700">
              {link.cable_type}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">سطح مقطع :</span>

            <p className="mt-1 text-sm font-medium text-gray-700">
              {link.cross_section}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">جریان مجاز :</span>

            <p className="mt-1 text-sm font-medium text-gray-700">
              {link.allowed_current}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-100 pt-5">
          <Button
            type="button"
            variant="flat"
            startContent={<Pencil size={16} />}
            isLoading={isDeletePending || isUpdateLinksPending}
            onClick={() => onEdit(link.id)}
          >
            ویرایش
          </Button>

          <Button
            type="button"
            variant="flat"
            color="danger"
            startContent={<Trash2 size={16} />}
            isLoading={isDeletePending || isUpdateLinksPending}
            onClick={() => onDelete(link.id)}
          >
            حذف
          </Button>
        </div>
      </div>
    ),
  };
};

export default LinkAccordionItem;
