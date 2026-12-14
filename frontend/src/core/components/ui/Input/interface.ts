import type {
  FocusEventHandler,
  KeyboardEvent,
  KeyboardEventHandler,
  ReactNode,
} from "react";
import type { Control, FieldValues, Path } from "react-hook-form";
import type {
  colorType,
  direction,
  radiusType,
  sizeType,
} from "@/core/types/types";
import type { SlotsToClasses } from "@heroui/theme";

export const types = ["text", "password"] as const;

export interface IInputProps<TData extends FieldValues> {
  id?: string;
  name?: Path<TData>;
  control?: Control<TData>;
  labelPlacement?: "inside" | "outside" | "outside-left";
  description?: string;
  startContent?: ReactNode;
  endContent?: ReactNode;
  placeholder?: string;
  label?: string;
  fontSize?: string | number;
  radius?: radiusType;
  size?: sizeType;
  variant?: "flat" | "faded" | "bordered" | "underlined";
  color?: colorType;
  labelColor?: string;
  direction?: direction;
  disableAutosize?: boolean;
  type?: (typeof types)[number];
  kind?: "input" | "textarea";
  readOnly?: boolean;
  maskType?:
    | "cardNumber"
    | "number"
    | "email"
    | "floatingNumber"
    | "time"
    | "currency"
    | "nationalCode"
    | "mobile"
    | "phoneNumber"
    | "percent"
    | "weight"
    | "ip"
    | "port"
    | "port"
    | "voltage"
    | "current"
    | "powerFactor";
  isDisabled?: boolean;
  isReadOnly?: boolean;
  isRequired?: boolean;
  isClearable?: boolean;
  autoComplete?: "on" | "off" | string;
  minLength?: number;
  maxLength?: number;
  maxRows?: number;
  minRows?: number;
  exactLength?: number;
  min?: number;
  max?: number;
  focus?: boolean;
  className?: string;
  classNames?: SlotsToClasses<
    | "base"
    | "input"
    | "label"
    | "description"
    | "errorMessage"
    | "mainWrapper"
    | "inputWrapper"
    | "innerWrapper"
    | "clearButton"
    | "helperWrapper"
  >;
  value?: string | number;
  onChange?: (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onReady?: (ref: HTMLInputElement | HTMLTextAreaElement) => void;
  // eslint-disable-next-line
  onSideEffectChange?: (value: string, ...event: any) => void;
  validate?: (
    // eslint-disable-next-line
    value: any,
    values: TData,
    target: HTMLInputElement | HTMLTextAreaElement | null,
  ) => boolean | string;
  onKeyUp?: (
    keyCode: string,
    value: string,
    event:
      | KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>
      | KeyboardEvent,
  ) => void;
  onKeyDown?: KeyboardEventHandler<HTMLInputElement | HTMLTextAreaElement> &
    ((e: KeyboardEvent) => void);
  onBlur?: FocusEventHandler<HTMLInputElement | HTMLTextAreaElement> &
    ((e: FocusEvent) => void);
  onFocus?: React.FocusEventHandler<HTMLInputElement> &
    ((e: React.FocusEvent<HTMLInputElement, Element>) => void);
}
