import type { ReactNode } from "react"

export interface IDropdownItemProps {
  key: string | number
  title?: string
  textValue?: string
  startContent?: ReactNode
  endContent?: ReactNode
  isReadOnly?: boolean
  children: ReactNode
}
