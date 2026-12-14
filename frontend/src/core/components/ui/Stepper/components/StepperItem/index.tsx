import { Check } from "lucide-react";
import type { IStepperItemProps } from "./interface";

const StepperItem = ({
  stepId,
  title,
  activeStepId,
  isFirstStep,
  isLastStep,
}: IStepperItemProps) => {
  return (
    <div
      className={`bg-primary relative p-2 w-8 h-8 rounded-full text-white! text-small flex
        items-center justify-center cursor-default
         ${stepId === activeStepId && `bg-primary!`}
         ${stepId > activeStepId && `bg-secondary!`}
         `}
    >
      {activeStepId > stepId ? <Check /> : stepId}
      <span
        className={`text-xs text-secondary mb-2 whitespace-nowrap absolute -bottom-8 font-bold!
        ${(stepId === activeStepId || stepId < activeStepId) && `text-primary!`}

        ${isLastStep && "end-0"}
        ${isFirstStep && "start-0"}
        `}
      >
        {title}
      </span>
    </div>
  );
};

export { StepperItem };
