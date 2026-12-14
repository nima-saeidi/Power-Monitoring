import { useEffect, useRef, useState } from "react";
import { useFieldArray, useForm, type FieldPath } from "react-hook-form";
import type { IPostCreateUpdateForm, IPostFeeder } from "./interface";
import { useGetLocationsFlatQuery } from "@/features/campuses/services/query";
import {
  useCreatePostMutation,
  useCreatePostFeedersMutation,
  useUpdatePostMutation,
  useUpdatePostFeedersMutation,
  useDeletePostFeedersMutation,
} from "../../services/mutation";
import { useGetPostsByIdQuery } from "../../services/query";
import { AddToast } from "@/core/components/ui";
import { buildPostPayload, buildFeederPayload } from "./payload";
import { useNavigate, useParams } from "react-router";
import { Routes } from "@/core/routes/appRoutes";

const emptyForm: IPostCreateUpdateForm = {
  name: "",
  supply_source: "",
  campus: null,
  unit: null,
  location: { latitude: 0, longitude: 0 },
  transformer_specs: "",
  ip_address: "",
  port: null,
  is_active: true,
  consecutive_failures: 0,
  metadata_info: { additionalProp1: {} },
  customFields: [],
  feeders: [],
};

const toNumber = (value: unknown, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const toFeederForm = (feeder: any): IPostFeeder => ({
  id: feeder.id,
  name: feeder.name ?? "",
  maxCurrent: feeder.max_current == null ? "" : String(feeder.max_current),
  type: feeder.feeder_type === "producer" ? "producer" : "consumer",
  ip: feeder.ip_address ?? "",
  port: feeder.port == null ? "" : String(feeder.port),
  dynamic: {
    activePowerRegister: feeder.active_power_register == null ? "" : String(feeder.active_power_register),
    reactivePowerRegister: feeder.reactive_power_register == null ? "" : String(feeder.reactive_power_register),
    voltageRegister: feeder.voltage_register == null ? "" : String(feeder.voltage_register),
    currentRegister: feeder.current_register == null ? "" : String(feeder.current_register),
    powerFactorRegister: feeder.power_factor_register == null ? "" : String(feeder.power_factor_register),
    predictedActivePowerRegister: feeder.predicted_active_power_register == null ? "" : String(feeder.predicted_active_power_register),
    predictedReactivePowerRegister: feeder.predicted_reactive_power_register == null ? "" : String(feeder.predicted_reactive_power_register),
  },
});

const findLocationInCampus = (campuses: any[] | undefined, locationId: number | null) => {
  if (!Array.isArray(campuses) || !locationId) return { campus: null, unit: null };

  for (const campus of campuses) {
    if (Number(campus.id) === Number(locationId)) {
      return {
        campus: { label: campus.campus_name, value: campus.id },
        unit: null,
      };
    }

    const sections = Array.isArray(campus.sub_sections)
      ? campus.sub_sections
      : Array.isArray(campus.sub_locations)
        ? campus.sub_locations
        : [];

    const section = sections.find((item: any) => Number(item?.id) === Number(locationId));
    if (section) {
      return {
        campus: { label: campus.campus_name, value: campus.id },
        unit: {
          label: section.name ?? section.campus_name ?? String(section.id),
          value: section.id,
        },
      };
    }
  }

  return { campus: null, unit: null };
};

export const usePostCreateUpdate = () => {
  const navigate = useNavigate();
  const { postId: postIdParam } = useParams();
  const editPostId = Number(postIdParam);
  const isEditMode = Number.isInteger(editPostId) && editPostId > 0;

  const [activeStepId, setActiveStepId] = useState(1);
  const [postId, setPostId] = useState<number | null>(isEditMode ? editPostId : null);
  const [initialFeederIds, setInitialFeederIds] = useState<number[]>([]);
  const hydrated = useRef(false);

  const { data: compusList, isFetching: isCompusFetching } = useGetLocationsFlatQuery();
  const { data: existingPost, isFetching: isPostFetching } = useGetPostsByIdQuery(editPostId, {
    enabled: isEditMode,
  });

  const { mutateAsync: createPostMutate, isPending: isCreatePostPending } = useCreatePostMutation();
  const { mutateAsync: updatePostMutate, isPending: isUpdatePostPending } = useUpdatePostMutation();
  const { mutateAsync: createFeederMutate, isPending: isCreateFeederPending } = useCreatePostFeedersMutation();
  const { mutateAsync: updateFeederMutate, isPending: isUpdateFeederPending } = useUpdatePostFeedersMutation();
  const { mutateAsync: deleteFeederMutate, isPending: isDeleteFeederPending } = useDeletePostFeedersMutation();

  const postForm = useForm<IPostCreateUpdateForm>({
    mode: "onBlur",
    defaultValues: emptyForm,
  });

  const {
    control: postControl,
    watch: postWatch,
    register: postRegister,
    trigger: postTrigger,
    getValues: postGetValues,
    setValue: postSetValue,
    reset: postReset,
    formState: { errors: postErrors, isSubmitting: postIsSubmitting, isDirty: postIsDirty },
  } = postForm;

  const { fields: customFields, append: appendCustomField, remove: removeCustomField } = useFieldArray({
    control: postControl,
    name: "customFields",
  });

  const { fields: feederFields, append: appendFeeder, remove: removeFeeder } = useFieldArray({
    control: postControl,
    name: "feeders",
  });

  useEffect(() => {
    if (!isEditMode || !existingPost || hydrated.current) return;

    const location = existingPost.location as any;
    const locationId = existingPost.location_id == null ? null : Number(existingPost.location_id);
    const { campus, unit } = findLocationInCampus(compusList as any[], locationId);

    const customFields = existingPost.metadata_info
      ? Object.entries(existingPost.metadata_info).map(([name, item]) => ({
          name,
          value: typeof item === "object" && item !== null && "value" in item ? String((item as any).value ?? "") : String(item ?? ""),
        }))
      : [];

    const feeders = Array.isArray(existingPost.feeders) ? existingPost.feeders.map(toFeederForm) : [];
    setInitialFeederIds(feeders.map((item: any) => Number(item.id)).filter(Boolean));

    postReset({
      ...emptyForm,
      name: existingPost.name ?? "",
      supply_source: existingPost.supply_source ?? "",
      campus,
      unit,
      transformer_specs: existingPost.transformer_specs ?? "",
      ip_address: existingPost.ip_address ?? "",
      port: existingPost.port == null ? null : Number(existingPost.port),
      location: {
        latitude: toNumber(existingPost.latitude),
        longitude: toNumber(existingPost.longitude),
      },
      is_active: Boolean(existingPost.is_active),
      consecutive_failures: toNumber(existingPost.consecutive_failures),
      customFields,
      feeders,
      metadata_info: existingPost.metadata_info as any,
    });

    hydrated.current = true;
  }, [isEditMode, existingPost, compusList, postReset]);

  const totalSteps = 3;
  const isFirstStep = activeStepId === 1;
  const isLastStep = activeStepId === totalSteps;

  const stepFields: Record<number, FieldPath<IPostCreateUpdateForm>[]> = {
    1: ["name", "supply_source", "campus", "unit", "location", "transformer_specs", "is_active"],
    2: ["location"],
    3: ["feeders", "ip_address", "port"],
  };

  const validateStep = async () => postTrigger(stepFields[activeStepId] ?? []);

  const nextStep = async () => {
    const isValid = await validateStep();
    if (!isValid) return false;

    if (activeStepId === 2) {
      const data = postGetValues();
      const payload = buildPostPayload(data);

      try {
        if (isEditMode && postId) {
          await updatePostMutate({ postId, dto: payload as any });
          AddToast({ title: "ویرایش موفق", color: "success", description: "اطلاعات پست با موفقیت بروزرسانی شد" });
        } else {
          const response = await createPostMutate(payload);
          setPostId(response.id);
          AddToast({ title: "ثبت موفق", color: "success", description: "پست مورد نظر با موفقیت افزوده شد" });
        }
      } catch {
        return false;
      }
    }

    if (activeStepId === 3) {
      if (!postId) {
        AddToast({ title: "خطا", color: "danger", description: "شناسه پست پیدا نشد" });
        return false;
      }

      const postData = postGetValues();
      const feeders = postData.feeders ?? [];
      const currentExistingIds = feeders.map((item) => Number(item.id)).filter(Boolean);
      const removedIds = isEditMode
        ? initialFeederIds.filter((id) => !currentExistingIds.includes(id))
        : [];

      try {
        if (removedIds.length) {
          await Promise.all(removedIds.map((id) => deleteFeederMutate(id)));
        }

        const existing = feeders.filter((feeder) => Number(feeder.id) > 0);
        const created = feeders.filter((feeder) => !Number(feeder.id));

        if (existing.length) {
          await Promise.all(existing.map((feeder) => updateFeederMutate({
            postId: Number(feeder.id),
            dto: buildFeederPayload(feeder, postId, postData),
          } as any)));
        }

        if (created.length) {
          await createFeederMutate(created.map((feeder) => buildFeederPayload(feeder, postId, postData)));
        }

        AddToast({ title: isEditMode ? "ویرایش موفق" : "ثبت موفق", color: "success", description: isEditMode ? "اطلاعات پست و فیدرها با موفقیت بروزرسانی شد" : "فیدرها با موفقیت ثبت شدند" });
        postReset(emptyForm);
        navigate(isEditMode ? `/posts/${postId}` : Routes.MAIN);
        return true;
      } catch {
        return false;
      }
    }

    setActiveStepId((prev) => prev + 1);
    return true;
  };

  const previousStep = () => {
    if (!isFirstStep) setActiveStepId((prev) => prev - 1);
  };

  const addCustomField = () => appendCustomField({ name: "", value: "" });
  const addFeeder = () => appendFeeder({
    name: "",
    maxCurrent: "",
    type: "consumer",
    ip: "",
    port: "",
    dynamic: {
      activePowerRegister: "",
      reactivePowerRegister: "",
      voltageRegister: "",
      currentRegister: "",
      powerFactorRegister: "",
      predictedActivePowerRegister: "",
      predictedReactivePowerRegister: "",
    },
  });

  const postIsBusy = postIsSubmitting || isCreatePostPending || isUpdatePostPending || isCreateFeederPending || isUpdateFeederPending || isDeleteFeederPending || isPostFetching;

  return {
    compusList,
    isCompusFetching,
    isEditMode,
    isPostFetching,
    postForm,
    postControl,
    postRegister,
    postErrors,
    postIsSubmitting: postIsBusy,
    postIsDirty,
    postGetValues,
    postSetValue,
    postReset,
    postWatch,
    activeStepId,
    setActiveStepId,
    totalSteps,
    isFirstStep,
    isLastStep,
    nextStep,
    previousStep,
    customFields,
    addCustomField,
    removeCustomField,
    feederFields,
    addFeeder,
    removeFeeder,
    isCreatePostPending,
    isCreateFeederPending,
    postId,
  };
};
