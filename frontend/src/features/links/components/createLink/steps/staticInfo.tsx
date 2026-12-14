import { Container, Input } from "@/core/components/ui";
import { Network } from "lucide-react";

import { ILinkStepsProps } from "../interface";

const LinkStaticinfo = ({ control }: ILinkStepsProps) => {
  return (
    <div className="w-full px-6">
      <div className="flex items-center justify-between">
        <div className="py-5">
          <h1 className="text-lg font-bold text-gray-800">
            اطلاعات ثابت لینک
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            مشخصات ثابت و فنی لینک را وارد کنید
          </p>
        </div>

        <img
          src="/images/links/link.png"
          alt="link"
          className="mt-4 hidden opacity-20 sm:block"
          style={{
            width: "220px",
          }}
        />
      </div>

      <hr className="my-1 border-gray-100" />

      <Container className="mt-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:py-15 xl:grid-cols-3">
          <Input control={control} name="name" label="عنوان" isRequired />
          <Input
            control={control}
            name="cross_section"
            label="سطح مقطع لینک"
            isRequired
            maskType="floatingNumber"
            endContent={
              <span className="text-sm text-secondary-400 ms-2">mm²</span>
            }
          />

          <Input
            control={control}
            name="allowed_current"
            label="جریان مجاز"
            isRequired
            maskType="current"
            endContent={
              <span className="text-sm text-secondary-400 ms-2">A</span>
            }
          />

          <Input
            control={control}
            name="cable_type"
            label="نوع کابل"
            isRequired
            endContent={
              <Network size={19} className="text-secondary-400 ms-2" />
            }
          />
        </div>
      </Container>
    </div>
  );
};

export default LinkStaticinfo;
