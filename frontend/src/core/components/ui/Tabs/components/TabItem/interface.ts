import type { ReactNode } from "react"

export interface ITabItemProps {
  key?: string | number
  title?: ReactNode
  id?: string
  href?: string
  isDisabled?: boolean
  children?: ReactNode
}
