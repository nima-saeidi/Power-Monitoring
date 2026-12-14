import type { ReactNode } from "react"
import type { direction } from "@/core/types/types"

export const sizes = {
  xs: "text-xs",
  sm: "text-sm",
  base: "text-base",
  lg: "text-lg",
  xl: "text-xl",
  "2xl": "text-lg",
  "3xl": "text-sm",
  "4xl": "text-4xl",
  "5xl": "text-5xl",
  "6xl": "text-6xl",
  "7xl": "text-7xl",
  "8xl": "text-8xl",
  "9xl": "text-9xl",
}

export interface ITypographyProps {
  size?: keyof typeof sizes
  children: ReactNode
  className?: string
  isTruncate?: boolean
  direction?: direction
}
