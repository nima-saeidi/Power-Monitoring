import { Stepper } from "@/core/components/ui";
import { usePostCreateUpdate } from "../../hooks/useCreateUpdatePost.ts";
import PostBasicInfo from "./steps/PostBasicInfo";
import PostFeaders from "./steps/PostFeaders";
import PostLocation from "./steps/PostLocation";

const CreatePost = () => {
  const {
    compusList,
    isCompusFetching,
    isEditMode,

    activeStepId,

    postControl,
    postErrors,
    postIsSubmitting,
    postWatch,

    customFields,
    addCustomField,
    removeCustomField,

    feederFields,
    addFeeder,
    removeFeeder,

    nextStep,
    previousStep,
  } = usePostCreateUpdate();

  const steps = [
    {
      stepId: 1,
      title: "اطلاعات پایه",
      children: (
        <PostBasicInfo
          control={postControl}
          customFields={customFields}
          addCustomField={addCustomField}
          removeCustomField={removeCustomField}
          compusList={compusList}
          isCompusFetching={isCompusFetching}
        />
      ),
    },

    {
      stepId: 2,
      title: "موقعیت",
      children: <PostLocation control={postControl} errors={postErrors} />,
    },
    {
      stepId: 3,
      title: "تعریف فیدرها",
      children: (
        <PostFeaders
          control={postControl}
          feederFields={feederFields}
          watch={postWatch}
          addFeeder={addFeeder}
          removeFeeder={removeFeeder}
        />
      ),
    },
  ];

  return (
    <div className="w-full p-2 sm:p-10">
      <Stepper
        steps={steps}
        activeStepId={activeStepId}
        onNext={nextStep}
        onPrevious={previousStep}
        isLoading={postIsSubmitting}
        nextStepButtomTilte={[
          "مرحله بعدی",
          isEditMode ? "ویرایش پست و ادامه" : "ثبت پست و ادامه",
          isEditMode ? "ذخیره فیدر های پست" : "ثبت فیدر های پست",
        ]}
      />
    </div>
  );
};

export default CreatePost;
