import {
  Accordion,
  Container,
  Input,
  Button,
  Radio as RadioButton,
} from "@/core/components/ui";

import {
  Plus,
  Trash2,
  Zap,
  Gauge,
  Network,
  Server,
  Activity,
  Radio,
} from "lucide-react";
import { IPostFeadersProps } from "../interface";

const feederTypeOptions = [
  {
    label: "مصرف‌کننده",
    value: "consumer",
  },
  {
    label: "تولیدکننده",
    value: "producer",
  },
];

const PostFeaders = ({
  control,
  feederFields,
  watch,
  addFeeder,
  removeFeeder,
}: IPostFeadersProps) => {
  const feeders = watch("feeders");

  const accordionItems = feederFields.map((field, index) => ({
    key: String(field.id ?? `feeder-${index}`),
    title: (
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 ">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-sm font-bold text-primary">
            {index + 1}
          </div>

          <div className="flex flex-col">
            <span className="font-bold text-gray-800">
              {feeders?.[index]?.name || `فیدر ${index + 1}`}
            </span>

          </div>
        </div>
        <Button
          type="button"
          isIconOnly
          size="sm"
          color="danger"
          variant="flat"
          aria-label="حذف فیدر"
          onClick={() => removeFeeder(index)}
        >
          <Trash2 size={18} />
        </Button>
      </div>
    ),
    children: (
      <div className="px-2 py-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 xl:grid-cols-3">
          <Input
            control={control}
            name={`feeders.${index}.name`}
            label="نام فیدر"
            isRequired
            endContent={<Radio size={19} className="text-secondary-400 ms-2" />}
          />

          <Input
            control={control}
            name={`feeders.${index}.maxCurrent`}
            label="جریان مجاز"
            isRequired
            maskType="current"
            endContent={<Gauge size={19} className="text-secondary-400 ms-2" />}
          />
          <RadioButton
            control={control}
            name={`feeders.${index}.type`}
            groupLabel="نوع فیدر"
            options={feederTypeOptions}
            classNames={{
              base: "w-full  border-2 border-gray-200 shadow-xs rounded-xl px-4 pb-2 pt-3",
              label:
                "absolute -top-3 right-4 bg-white px-2 text-sm text-secondary",
              wrapper: "flex flex-row gap-6",
            }}
          />
        </div>

        <div className="mt-8 border-t border-gray-100 pt-7">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-gray-800">
              اطلاعات داینامیک
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              شماره رجیستر هر پارامتر را وارد کنید.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 xl:grid-cols-3">
            <Input
              control={control}
              name="transformer_specs"
              label="مشخصات جریان"
              isRequired
              maskType="number"
              endContent={<Zap size={19} className="text-secondary-400 ms-2" />}
            />
            <Input
              control={control}
              name={`feeders.${index}.dynamic.activePowerRegister`}
              label=" توان اکتیو"
              isRequired
              maskType="number"
              endContent={
                <Activity size={19} className="text-secondary-400 ms-2" />
              }
            />

            <Input
              control={control}
              name={`feeders.${index}.dynamic.reactivePowerRegister`}
              label="  توان ری‌اکتیو"
              isRequired
              maskType="number"
              endContent={
                <Activity size={19} className="text-secondary-400 ms-2" />
              }
            />

            <Input
              control={control}
              name={`feeders.${index}.dynamic.voltageRegister`}
              label="ولتاژ"
              isRequired
              maskType="number"
              endContent={
                <Gauge size={19} className="text-secondary-400 ms-2" />
              }
            />

            <Input
              control={control}
              name={`feeders.${index}.dynamic.currentRegister`}
              label=" جریان"
              isRequired
              maskType="number"
              endContent={<Zap size={19} className="text-secondary-400" />}
            />

            <Input
              control={control}
              name={`feeders.${index}.dynamic.powerFactorRegister`}
              label=" ضریب توان"
              isRequired
              maskType="number"
              endContent={
                <Gauge size={19} className="text-secondary-400 ms-2" />
              }
            />
          </div>
        </div>

        <div className="mt-8 border-t border-gray-100 pt-7">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-gray-800">
              اطلاعات نرم افزاری
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            <Input
              control={control}
              name={`feeders.${index}.dynamic.predictedActivePowerRegister`}
              label="  پیش‌بینی توان اکتیو"
              isRequired
              maskType="number"
              endContent={
                <Activity size={19} className="text-secondary-400 ms-2" />
              }
            />

            <Input
              control={control}
              name={`feeders.${index}.dynamic.predictedReactivePowerRegister`}
              label=" پیش‌بینی توان ری راکتیو"
              isRequired
              maskType="number"
              endContent={
                <Activity size={19} className="text-secondary-400 ms-2" />
              }
            />
          </div>
        </div>
      </div>
    ),
  }));

  return (
    <div className="w-full px-6">
      <div className="flex items-center justify-between">
        <div className="p-4">
          <h1 className="text-lg font-bold text-gray-800">تعریف فیدرها</h1>

          <p className="mt-2 text-xs text-gray-500">
            فیدرهای متصل به این پست را تعریف کنید.
          </p>
        </div>
        <img
          src="/images/posts/postFeaders.png"
          alt="feaderInfo"
          className="opacity-30 mt-4 hidden sm:block"
          style={{
            width: "250px",
          }}
        />
      </div>
      <hr className="my-1 border- border-gray-100 " />
      <div className="mt-6 flex justify-between">
        <div className="flex gap-5 mx-3">
          <Input
            control={control}
            name={`ip_address`}
            label="IP"
            maskType="ip"
            isRequired
            direction="ltr"
            labelColor="gray-50"
            endContent={
              <Network size={19} className="text-secondary-400 ms-2" />
            }
          />

          <Input
            control={control}
            name={`port`}
            label="Port"
            isRequired
            maskType="port"
            direction="ltr"
            labelColor="gray-50"
            endContent={
              <Server size={19} className="text-secondary-400 ms-2" />
            }
          />
        </div>
        <Button
          type="button"
          variant="flat"
          size="sm"
          color="primary"
          startContent={<Plus size={16} />}
          onClick={addFeeder}
        >
          افزودن فیدر
        </Button>
      </div>

      {feederFields.length === 0 ? (
        <Container className="mt-6 flex justify-center items-center">

          <p className=" text-sm text-gray-500 my-5">
            هنوز فیدری اضافه نشده است.
          </p>
        </Container>
      ) : (
        <div className="w-full mt-6">
          <Accordion
            variant="splitted"
            selectionMode="multiple"
            items={accordionItems.map((item) => ({
              ...item,
              key: String(item.key ?? Math.random()),
            }))}
          />
        </div>
      )}
    </div>
  );
};

export default PostFeaders;
