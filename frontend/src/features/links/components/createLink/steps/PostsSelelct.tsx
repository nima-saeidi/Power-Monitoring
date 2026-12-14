import { Container, Select } from "@/core/components/ui";

import { Building2 } from "lucide-react";

import { ILinkStepsProps } from "../interface";
import BeetwenTwoinput from "@/core/components/Beetwen";
import { getPostDisplayName } from "@/features/posts/utils";

export default function PostsSelelct({
  control,
  postList,
  isPostListLoading,
}: ILinkStepsProps) {
  return (
    <div className="w-full px-2 sm:px-6 ">
      <div className="flex items-center justify-between">
        <div className="p-5">
          <h1 className="text-lg font-bold text-gray-800">انتخاب پست ها</h1>

          <p className="mt-2 text-xs text-gray-500">
            دو پست ابتدا و انتهای لینک را انتخاب کنید
          </p>
        </div>

        <img
          src="/images/posts/posts.png"
          alt="basicInfo"
          className="opacity-20 mt-4 hidden sm:block"
          style={{
            width: "220px",
          }}
        />
      </div>
      <hr className="my-1 border- border-gray-100 " />

      <Container className="mt-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 p-2 sm:p-5 sm:py-15">
          <Select
            control={control}
            name="post1"
            label="پست 1"
            isRequired
            isLoading={isPostListLoading}
            options={(postList ?? []).map((item) => ({
              label: getPostDisplayName(item.name),
              value: item.id,
            }))}
            startContent={
              <Building2 size={19} className="text-secondary-400" />
            }
          />
          <BeetwenTwoinput />
          <Select
            control={control}
            name="post2"
            label="پست 2"
            isRequired
            isLoading={isPostListLoading}
            options={(postList ?? []).map((item) => ({
              label: getPostDisplayName(item.name),
              value: item.id,
            }))}
            startContent={
              <Building2 size={19} className="text-secondary-400" />
            }
          />
        </div>
      </Container>
    </div>
  );
}
