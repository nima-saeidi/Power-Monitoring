import type { ReactNode } from "react"
import type { Control, FieldValues, Path } from "react-hook-form"
import type { SlotsToClasses } from "@heroui/theme"
import type { colorType, radiusType, sizeType } from "@/core/types/types"

export interface ICheckBoxProps {
  name?: string
  children: ReactNode
  disableAnimation?: boolean
  isChecked?: boolean
  size?: sizeType
  radius?: radiusType
  color?: colorType
  lineThrough?: boolean
  isRequired?: boolean
  isReadOnly?: boolean
  isDisabled?: boolean
  isInvalid?: boolean
  errorMessage?: string
  classNames?: SlotsToClasses<
    "base" | "label" | "icon" | "wrapper" | "hiddenInput"
  >
  onValueChange?: (isSelected: boolean) => void
  onChange: React.ChangeEventHandler<HTMLInputElement>
}

export interface IControlledCheckBoxProps<TData extends FieldValues>
  extends Omit<
    ICheckBoxProps,
    "isChecked" | "onChange" | "name" | "isInvalid" | "errorMessage"
  > {
  name: Path<TData>
  control: Control<TData>
}
