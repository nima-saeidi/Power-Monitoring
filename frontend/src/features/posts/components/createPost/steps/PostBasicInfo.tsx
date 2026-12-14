import {
  Container,
  Input,
  Select,
  Button,
  ControlledCheckbox,
} from "@/core/components/ui";

import { FileText, MapPin, Plus, Trash2, Zap } from "lucide-react";

import { IPostBasicInfoProps } from "../interface";
import { useWatch } from "react-hook-form";

export default function PostBasicInfo({
  control,
  customFields,
  addCustomField,
  removeCustomField,
  compusList,
  isCompusFetching,
}: IPostBasicInfoProps) {
  const campusOptions = compusList?.map((item) => ({
    label: item.campus_name,
    value: item.id,
  }));

  return (
    <div className="w-full sm:px-6 ">
      <div className="flex items-center justify-between">
        <div className="px-5">
          <h1 className="text-lg font-bold text-gray-800">تعریف پست</h1>

          <p className="mt-2 text-xs text-gray-500">
            اطلاعات پایه پست را وارد کنید.
          </p>
        </div>

        <img
          src="/images/posts/postsBasicInfo.png"
          alt="basicInfo"
          className="opacity-20 mt-4 hidden sm:block"
          style={{
            width: "220px",
          }}
        />
      </div>
      <hr className="my-1 border- border-gray-100 " />

      <Container className="mt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 gap-y-8 ">
          <Input
            control={control}
            name="name"
            label="نام پست"
            isRequired
            endContent={
              <FileText size={19} className="text-secondary-400 ms-2" />
            }
          />

          <Select
            name="campus"
            control={control}
            label="پردیس"
            isLoading={isCompusFetching}
            options={campusOptions}
            getOptionLabel={(option) => option.label}
            getOptionValue={(option) => String(option.value)}
            virtualize={false}
          />

          <Input
            control={control}
            name="supply_source"
            label="محل تغذیه"
            isRequired
            endContent={
              <MapPin size={19} className="text-secondary-400 ms-2" />
            }
          />

          <Input
            control={control}
            name="transformer_specs"
            label="مشخصات جریان"
            isRequired
            maskType="current"
            endContent={<Zap size={19} className="text-secondary-400 ms-2" />}
          />

          <ControlledCheckbox
            control={control}
            name="is_active"
            color="primary"
            size="sm"
            classNames={{ base: "mt-1" }}
          >
            فعال
          </ControlledCheckbox>
        </div>
      </Container>

      <hr className="my-5  border-gray-100 " />

      <div className="mt-8 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-800">
            تعریف فیلدهای سفارشی
          </h1>
          <p className="mt-2 text-xs text-gray-500">
            فیلدهای دلخواه خود را اضافه کنید.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          startContent={<Plus size={18} />}
          onClick={addCustomField}
          variant="flat"
        >
          افزودن فیلد
        </Button>
      </div>

      <Container className="mt-6 p-10 grid xl:grid-cols-2 gap-10 ">
        {customFields?.length ? (
          customFields.map((field, index) => (
            <div key={field.id} className=" flex items-center gap-2">
              <span
                className="
          flex
          h-10
          w-10
          shrink-0
          items-center
          justify-center
          rounded-lg
          bg-primary-50
          text-sm
          font-bold
          text-primary
        "
              >
                {index + 1}
              </span>

              <Input
                control={control}
                name={`customFields.${index}.name`}
                label="نام فیلد"
                isRequired
              />

              <Input
                control={control}
                name={`customFields.${index}.value`}
                label="مقدار"
                isRequired
              />

              <Button
                type="button"
                isIconOnly
                color="danger"
                variant="flat"
                onClick={() => removeCustomField(index)}
              >
                <Trash2 size={18} />
              </Button>
            </div>
          ))
        ) : (
          <p className=" text-center text-sm pt-5">فیلد سفارشی تعریف نشده است</p>
        )}
      </Container>
    </div>
  );
}
