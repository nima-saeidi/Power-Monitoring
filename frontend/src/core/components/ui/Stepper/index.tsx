import { Button } from "@/core/components/ui";
import { StepperItem } from "./components";
import type { IStepperProps } from "./interface";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Stepper = ({
  steps,
  activeStepId,
  onNext,
  onPrevious,
  isLoading = false,
  nextStepButtomTilte,
}: IStepperProps) => {
  const lastIndex = steps.length - 1;
  const lastItem = steps[lastIndex];

  const content = steps.find((step) => step.stepId === activeStepId)?.children;

  const isFirstStep = activeStepId === steps[0]?.stepId;
  const isLastStep = activeStepId === lastItem?.stepId;

  return (
    <div className="flex h-full w-full flex-col">
      <div className="mb-8 flex w-full flex-wrap items-center gap-2 px-5">
        {steps.slice(0, lastIndex).map((step, index) => (
          <div key={step.stepId} className="flex flex-1 items-center">
            <StepperItem
              isFirstStep={index === 0}
              isLastStep={false}
              stepId={step.stepId}
              title={step.title}
              activeStepId={activeStepId}
            />

            <hr
              className={`ms-2 w-full border-small border-dashed border-primary ${
                step.stepId >= activeStepId && "border-solid! border-secondary!"
              }`}
            />
          </div>
        ))}

        <StepperItem
          isFirstStep={false}
          isLastStep={true}
          stepId={lastItem.stepId}
          title={lastItem.title}
          activeStepId={activeStepId}
        />
      </div>

      <div className="flex w-full flex-1 flex-col rounded-2xl bg-gray-50 mt-5">
        <div className="flex-1 ">{content}</div>

        <div className="flex items-center justify-end gap-3 border-t-2 border-gray-100 px-6 py-5 mt-5">
          <div>
            {!isFirstStep && (
              <Button
                type="button"
                variant="flat"
                size="sm"
                onClick={onPrevious}
                isDisabled={isLoading}
              >
                <ChevronRight size={16} />
                مرحله قبل
              </Button>
            )}
          </div>

          <Button
            type="button"
            color="primary"
            size="sm"
            isLoading={isLoading}
            onClick={onNext}
          >
            {nextStepButtomTilte
              ? nextStepButtomTilte[activeStepId-1]
              : isLastStep
                ? "ثبت"
                : "مرحله بعد"}
            {!isLastStep && <ChevronLeft size={16} />}
          </Button>
        </div>
      </div>
    </div>
  );
};

Stepper.displayName = "Stepper";

export { Stepper };
