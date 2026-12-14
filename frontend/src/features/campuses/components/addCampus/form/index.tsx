import { Button, Container, Input, Select } from "@/core/components/ui";
import { useNavigate } from "react-router";

import { IUseCampusFormProps } from "@/features/campuses/hooks/interface";
import { useCampusForm } from "@/features/campuses/hooks/useCampusCreateUpdate";

export default function CreateUpdateCampusForm({
  mode,
  campusId,
  onSuccess,
}: IUseCampusFormProps) {
  const navigate = useNavigate();
  const {
    campusControl,
    campusHandleSubmit,
    campusIsSubmitting,
    campusesListData,
    iscampusesListFetching,
    campusesubmit,
  } = useCampusForm({
    mode,
    campusId,
    onSuccess: () => {
      onSuccess?.();
      navigate("/campuses");
    },
  });

  const campusOptions =
    campusesListData?.map((item) => ({
      label: item.campus_name,
      value: item.id,
    })) ?? [];

  return (
    <form
      onSubmit={campusHandleSubmit(campusesubmit)}
      className="flex flex-col h-full"
    >
      <div className="mb-8">
        <h2
          className="
            text-lg
            font-bold
            text-gray-800
          "
        >
          اطلاعات پردیس
        </h2>

      </div>

      <Container
        className="
          grid
          grid-cols-1
          md:grid-cols-2
          gap-6
          flex-1
        "
      >
        <Input
          control={campusControl}
          name="campus_name"
          label="نام پردیس"
          isRequired
        />

        <Select
          name="campus_parent"
          control={campusControl}
          label="پردیس والد"
          isLoading={iscampusesListFetching}
          options={campusOptions}
          getOptionLabel={(option) => option.label}
          getOptionValue={(option) => String(option.value)}
          virtualize={false}
        />

        <div className="md:col-span-2">
          <Input
            control={campusControl}
            name="description"
            label="توضیحات"
            isRequired
          />
        </div>
      </Container>

      <div
        className="
          mt-10
          flex
          justify-end
          border-t
          border-gray-200
          pt-6
        "
      >
        <Button
          type="submit"
          color="primary"
          isLoading={campusIsSubmitting}

          className="
          text-sm
            min-w-56
            rounded-2xl
            shadow-lg
          "
        >
          {mode === "create" ? "ثبت پردیس" : "ویرایش پردیس"}
        </Button>
      </div>
    </form>
  );
}
