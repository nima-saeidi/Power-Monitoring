import type { Control, Path, FieldValues } from "react-hook-form"
export interface IDatePickerProps<TData extends FieldValues> {
  control: Control<TData>
  name: Path<TData>
  value?: string | Date | null
  format?: string
  onChange?: (date: Date | string) => void
  className?:
    | "rmdp-prime"
    | "rmdp-mobile"
    | "green"
    | "red"
    | "yellow"
    | "purple"
    | "teal"
    | "bg-dark"
    | "bg-gray"
  minDate?: Date
  maxDate?: Date
  zIndex?: number
  buttons?: boolean
  isDisabled?: boolean
  isRequired?: boolean
  shadow?: boolean
  fullYear?: boolean
  displayWeekNumbers?: boolean
  weekNumber?: string
  weekPicker?: boolean
  style?: React.CSSProperties
  inputClass?: string
  title?: string
  label?: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  validate?: (value: any, values: TData) => boolean | string
  render?: (
    value?: string,
    openCalendar?: () => void,
    handleValueChange?: (e: React.ChangeEvent) => void
  ) => React.ReactNode
  hideOnScroll?: boolean
  calendarPosition?: "top" | "bottom" | "left" | "right" | "bottom-center"
  portal?: boolean
  numberOfMonths?: number
  closeOnDatePick?: boolean
}
