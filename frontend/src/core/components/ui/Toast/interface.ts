import type { ReactNode } from "react"
import type { colorType } from "@/core/types/types"

export interface IToastProps {
  color: colorType
  title: string
  description?: string
  endContent?: ReactNode
  timeout?: number
}
