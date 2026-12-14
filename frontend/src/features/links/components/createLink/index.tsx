import { Stepper } from "@/core/components/ui";
import { useLinkCreateUpdate } from "../../hooks/useLinksCreateUpdate";
import PostsSelelct from "./steps/PostsSelelct";
import LinkStaticinfo from "./steps/staticInfo";
import LinkDynamicInfo from "./steps/DynamicInfo";
import { ICreateLinkProps } from "./interface";

const CreateLink = ({
  mode = "create",
  linkId,
  onSuccess,
}: ICreateLinkProps) => {

  const {
    activeStepId,
    linkControl,
    isSubmittingLink,
    nextStep,
    previousStep,
    postsList,
    isGetPostsFetching,
  } = useLinkCreateUpdate(mode, linkId, onSuccess);

  const steps = [
    {
      stepId: 1,
      title: "انتخاب پست‌ها",
      children: (
        <PostsSelelct
          control={linkControl}
          postList={postsList}
          isPostListLoading={isGetPostsFetching}
        />
      ),
    },
    {
      stepId: 2,
      title: "اطلاعات ثابت",
      children: <LinkStaticinfo control={linkControl} />,
    },
    {
      stepId: 3,
      title: "اطلاعات دینامیک",
      children: <LinkDynamicInfo control={linkControl} />,
    },
  ];

  return (
    <div className="w-full p-2 sm:p-10">
      <Stepper
        steps={steps}
        activeStepId={activeStepId}
        onNext={nextStep}
        onPrevious={previousStep}
        isLoading={isSubmittingLink}
        nextStepButtomTilte={["مرحله بعد", "مرحله بعد", "ثبت نهایی لینک"]}
      />
    </div>
  );
};

export default CreateLink;
