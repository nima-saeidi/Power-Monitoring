import type { Control, FieldValues, Path } from "react-hook-form"
import type { colorType, sizeType } from "@/core/types/types"
import type { SlotsToClasses } from "@heroui/theme"

export interface IRadioOptionProps {
  label: string
  value: string | number
}

export interface IRadioProps<TData extends FieldValues> {
  control?: Control<TData>
  name?: Path<TData>
  options: IRadioOptionProps[]
  color?: colorType
  size?: sizeType
  defaultValue?: IRadioOptionProps
  isDisabled?: boolean
  groupLabel?: string
  value?: string
  onValueChange?: (value: string) => void
  classNames?: SlotsToClasses<
    "base" | "label" | "description" | "errorMessage" | "wrapper"
  >
}
