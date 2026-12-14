import { useEffect } from "react";
import { useForm } from "react-hook-form";
import type { ICampusForm, IUseCampusFormProps } from "../interface";
import {
  useCreatecampusMutation,
  useUpdatecampusMutation,
} from "../../services/mutation";
import {
  useGetCampusByIdQuery,
  useGetcampusesListQuery,
} from "../../services/query";
import { AddToast } from "@/core/components/ui";
import { useQueryClient } from "@tanstack/react-query";

const EMPTY_CAMPUS_FORM: ICampusForm = {
  campus_name: "",
  campus_parent: "",
  description: "",
};

export const useCampusForm = ({
  mode,
  campusId,
  onSuccess,
}: IUseCampusFormProps) => {
  const queryClient = useQueryClient();

  const { data: campusesListData, isFetching: iscampusesListFetching } =
    useGetcampusesListQuery();

  const { data: campusData, isLoading: isGetCampusLoading } =
    useGetCampusByIdQuery(campusId!, {
      enabled: mode === "edit" && !!campusId,
    });

  const campusForm = useForm<ICampusForm>({
    defaultValues: EMPTY_CAMPUS_FORM,

    mode: "onBlur",
  });

  const {
    control: campusControl,
    register: campusRegister,
    handleSubmit: campusHandleSubmit,
    reset: campusReset,
    formState: { errors: campusErrors, isDirty: campusIsDirty },
  } = campusForm;

  const { mutateAsync: createcampus, isPending: isCreatecampusPending } =
    useCreatecampusMutation();

  const { mutateAsync: updatecampus, isPending: isUpdatecampusPending } =
    useUpdatecampusMutation();

  const campusesubmit = async ({ campus_parent, ...data }: ICampusForm) => {
    const submitData = {
      ...data,
      parent_id: (typeof campus_parent === "object" && campus_parent?.value) || null,
    };

    if (mode === "create") {
      createcampus(submitData, {
        onSuccess: () => {
          AddToast({
            description: "تعریف پردیس با موفقیت انجام شد.",
            color: "success",
            title: "",
          });

          campusReset();
          onSuccess?.();
        },
      });

      return;
    }

    if (mode === "edit") {
      if (!campusId) {
        throw new Error("شناسه پردیس برای ویرایش مشخص نشده است");
      }

      await updatecampus({
        campusId: campusId,
        dto: submitData,
      });

      AddToast({
        description: "ویرایش پردیس با موفقیت انجام شد.",
        color: "success",
        title: "",
      });
      await queryClient.invalidateQueries({
        queryKey: ["getcampusesList"],
      });

      onSuccess?.();
    }
  };

  useEffect(() => {
    if (mode === "create") {
      campusReset(EMPTY_CAMPUS_FORM);
      return;
    }

    if (mode === "edit" && campusData) {
      const parentCampus = campusesListData?.find(
        (campus) => campus.id === campusData.parent_id,
      );

      campusReset({
        campus_name: campusData.campus_name ?? "",
        campus_parent: parentCampus
          ? { label: parentCampus.campus_name, value: parentCampus.id }
          : null,
        description: campusData.description ?? "",

      });
    }
  }, [mode, campusData, campusesListData, campusReset]);

  const campusIsSubmitting = isCreatecampusPending || isUpdatecampusPending;

  return {
    campusForm,
    campusControl,
    campusRegister,
    campusHandleSubmit,
    campusErrors,
    campusIsDirty,
    campusIsSubmitting,
    campusData,
    isGetCampusLoading,

    campusesListData,
    iscampusesListFetching,
    campusesubmit,
  };
};
