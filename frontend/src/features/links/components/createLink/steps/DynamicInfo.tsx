import { Container, Input } from "@/core/components/ui";
import { ILinkStepsProps } from "../interface";

const LinkDynamicInfo = ({ control }: ILinkStepsProps) => {
  return (
    <div className="w-full px-6">
      <div className="flex items-center justify-between">
        <div className="py-5">
          <h1 className="text-lg font-bold text-gray-800">
            اطلاعات دینامیک لینک
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            اطلاعات لحظه‌ای و اندازه‌گیری‌شده لینک را وارد کنید
          </p>
        </div>

        <img
          src="/images/links/link2.png"
          alt="link"
          className="mt-4 opacity-20 hidden sm:block"
          style={{
            width: "200px",
          }}
        />
      </div>

      <hr className="my-1 border-gray-100" />

      <Container className="mt-6">
        <div className="grid grid-cols-1 gap-5  sm:py-15 md:grid-cols-3">
          <Input
            control={control}
            name="current"
            label="جریان الکتریکی"
            maskType="current"
            isRequired
            endContent={<span className="text-sm text-secondary-400">A</span>}
          />

          <Input
            control={control}
            name="activePower"
            label="توان اکتیو"
            maskType="floatingNumber"
            isRequired
            endContent={<span className="text-sm text-secondary-400">kW</span>}
          />

          <Input
            control={control}
            name="reactivePower"
            label="توان ری‌اکتیو"
            maskType="floatingNumber"
            isRequired
            endContent={
              <span className="text-sm text-secondary-400">kW</span>
            }
          />
        </div>
      </Container>
    </div>
  );
};

export default LinkDynamicInfo;
