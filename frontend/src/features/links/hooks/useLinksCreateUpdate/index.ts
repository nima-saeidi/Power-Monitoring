import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";

import type { ILinkCreateUpdateForm } from "../interface";
import { useGetPostsListQuery } from "@/features/posts/services/query";
import { useGetLinksByIdQuery } from "../../services/query";
import {
  useCreateLinkMutation,
  useUpdateLinkMutation,
} from "../../services/mutation";
import { AddToast } from "@/core/components/ui";
import { Routes } from "@/core/routes/appRoutes";
import { useNavigate } from "react-router";

const emptyLinkForm: ILinkCreateUpdateForm = {
  name: "",
  post1: "",
  post2: "",
  cable_type: "",
  cross_section: 0,
  allowed_current: 0,
  current: "",
  activePower: "",
  reactivePower: "",
};

export const useLinkCreateUpdate = (
  mode: "create" | "edit" = "create",
  linkId?: number,
  onSuccess?: () => void,
) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditMode = mode === "edit";

  const [activeStepId, setActiveStepId] = useState(1);
  const totalSteps = 3;
  const isFirstStep = activeStepId === 1;
  const isLastStep = activeStepId === totalSteps;

  const { data: postsList, isFetching: isGetPostsFetching } =
    useGetPostsListQuery();

  const { data: linkData, isFetching: isLinkFetching } = useGetLinksByIdQuery(
    linkId ?? 0,
    { enabled: isEditMode && !!linkId },
  );

  const { mutateAsync: createLink, isPending: isCreateLinkPending } =
    useCreateLinkMutation();

  const { mutateAsync: updateLink, isPending: isUpdateLinkPending } =
    useUpdateLinkMutation();

  const linkForm = useForm<ILinkCreateUpdateForm>({
    mode: "onBlur",
    defaultValues: emptyLinkForm,
  });

  const {
    control: linkControl,
    register: linkRegister,
    trigger: linkTrigger,
    getValues: linkGetValues,
    setValue: linkSetValue,
    watch: linkWatch,
    reset: linkReset,

    formState: {
      errors: linkErrors,
      isSubmitting: linkIsSubmitting,
      isDirty: linkIsDirty,
    },
  } = linkForm;

  const stepFields: Record<number, FieldPath<ILinkCreateUpdateForm>[]> = {
    1: ["name", "post1", "post2"],

    2: ["cable_type", "cross_section", "allowed_current"],

    3: ["current", "activePower", "reactivePower"],
  };

  useEffect(() => {
    if (!isEditMode) {
      linkReset(emptyLinkForm);
      setActiveStepId(1);
      return;
    }

    if (!linkData) {
      return;
    }

    const getPostOption = (postId: number) => {
      const post = postsList?.find((item) => Number(item.id) === Number(postId));

      return post
        ? { label: post.name, value: post.id }
        : { label: `پست ${postId}`, value: postId };
    };

    linkReset({
      name: linkData.name ?? "",
      post1: linkData.from_post_id == null ? "" : getPostOption(linkData.from_post_id),
      post2: linkData.to_post_id == null ? "" : getPostOption(linkData.to_post_id),
      cable_type: linkData.cable_type ?? "",
      cross_section: Number(linkData.cross_section) || 0,
      allowed_current: Number(linkData.allowed_current) || 0,
      current: linkData.current == null ? "" : String(linkData.current),
      activePower: linkData.active_power == null
        ? linkData.activePower == null
          ? ""
          : String(linkData.activePower)
        : String(linkData.active_power),
      reactivePower: linkData.reactive_power == null
        ? linkData.reactivePower == null
          ? ""
          : String(linkData.reactivePower)
        : String(linkData.reactive_power),
    });
  }, [mode, linkData, linkReset, postsList]);

  const validateStep = async () => {
    const fields = stepFields[activeStepId];

    if (!fields?.length) {
      return true;
    }

    return linkTrigger(fields);
  };

  const buildPayload = (data: ILinkCreateUpdateForm) => ({
    name: data.name,
    from_post_id: Number(
      (data.post1 as any)?.value ?? (data.post1 as any)?.id ?? data.post1,
    ),
    to_post_id: Number(
      (data.post2 as any)?.value ?? (data.post2 as any)?.id ?? data.post2,
    ),
    cable_type: data.cable_type,
    cross_section: Number(data.cross_section),
    allowed_current: Number(data.allowed_current),
    current: Number(data.current),
    active_power: Number(data.activePower),
    reactive_power: Number(data.reactivePower),
  });

  const submitLink = async () => {
    const data = linkGetValues();

    const payload = buildPayload(data);

    try {
      if (mode === "edit") {
        if (!linkId) {
          return false;
        }

        await updateLink(
          {
            linkId,
            dto: payload,
          },
          {
            onSuccess: () => {
              queryClient.invalidateQueries({
                queryKey: ["getLinksList"],
              });

              AddToast({
                title: "ویرایش موفق",
                color: "success",
                description: "لینک مورد نظر با موفقیت ویرایش شد",
              });
            },
          },
        );

        onSuccess?.();
        return true;
      }

      await createLink(payload, {
        onSuccess: () => {
          AddToast({
            title: "ثبت موفق",
            color: "success",
            description: "لینک مورد نظر با موفقیت ثبت شد",
          });
          linkReset();
          navigate(Routes.LINKS_LIST);
        },
      });

      return true;
    } catch (error) {
      return false;
    }
  };
  const nextStep = async () => {
    const isValid = await validateStep();

    if (!isValid) {
      return false;
    }

    if (isLastStep) {
      return submitLink();
    }

    setActiveStepId((prev) => prev + 1);

    return true;
  };

  const previousStep = () => {
    if (!isFirstStep) {
      setActiveStepId((prev) => prev - 1);
    }
  };

  const goToStep = async (stepId: number) => {
    if (stepId < 1 || stepId > totalSteps) {
      return;
    }

    if (stepId === activeStepId) {
      return;
    }

    if (stepId < activeStepId) {
      setActiveStepId(stepId);
      return;
    }

    const isValid = await validateStep();

    if (!isValid) {
      return;
    }

    setActiveStepId(stepId);
  };

  return {
    postsList,
    isGetPostsFetching,

    linkData,
    isLinkFetching,
    isEditMode,

    linkForm,

    linkControl,
    linkRegister,
    linkErrors,
    linkIsSubmitting,
    linkIsDirty,

    linkGetValues,
    linkSetValue,
    linkWatch,
    linkReset,
    linkTrigger,

    activeStepId,
    setActiveStepId,

    totalSteps,
    isFirstStep,
    isLastStep,

    validateStep,
    nextStep,
    previousStep,
    goToStep,

    isCreateLinkPending,
    isUpdateLinkPending,
    isSubmittingLink:
      isCreateLinkPending || isUpdateLinkPending || linkIsSubmitting,
  };
};
