import type { ForwardedRef, ReactNode } from "react";
import type { colorType, radiusType, sizeType } from "@/core/types/types";

export interface IButtonProps {
  id?: string;
  title?: string;
  ref?: ForwardedRef<HTMLButtonElement | null>;
  radius?: radiusType;
  size?: sizeType;
  color?: colorType;
  isDisabled?: boolean;
  variant?:
    | "solid"
    | "bordered"
    | "light"
    | "flat"
    | "faded"
    | "shadow"
    | "ghost";
  isLoading?: boolean;
  spinnerPlacement?: "start" | "end";
  endContent?: ReactNode;
  startContent?: ReactNode;
  children: ReactNode;
  type?: "submit" | "button" | "reset";
  className?: string;
  disableAnimation?: boolean;
  onClick?: () => void;
  gradianted?: boolean;
  isIconOnly?: boolean;
}
