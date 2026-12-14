import type { ReactNode } from "react";

export interface IStepperItem {
  stepId: number;
  title: string;
  children: ReactNode;
}

export interface IStepperProps {
  steps: IStepperItem[];
  activeStepId: number;

  onNext: () => boolean | void | Promise<boolean | void>;
  onPrevious: () => void;

  isLoading?: boolean;
  nextStepButtomTilte?: string[];
}
