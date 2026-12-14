import type { ReactNode } from "react"
import type { direction } from "@/core/types/types"
import type { PressEvent } from "@heroui/button"

export interface IAccordionItemProps {
  key: string | number
  title: string | ReactNode
  startContent?: ReactNode
  direction?: direction
  subtitle?: string
  isDisabled?: boolean
  children?: ReactNode
  indicator?: ReactNode
  hideIndicator?: boolean
  onPress?: (e: PressEvent) => void
}
