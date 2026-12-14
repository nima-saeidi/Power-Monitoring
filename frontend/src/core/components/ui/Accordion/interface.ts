import type { Key } from "react"
import type { SlotsToClasses } from "@heroui/theme"
import type { IAccordionItemProps } from "./components/AccordionItem/interface"

export interface IAccordionProps {
  selectedKeys?: "all" | Iterable<string | number>
  defaultSelectedKeys?: "all" | Iterable<string | number>
  defaultExpandedKeys?: "all" | Iterable<string | number>
  variant?: "bordered" | "light" | "shadow" | "splitted"
  selectionMode?: "none" | "single" | "multiple"
  isCompact?: boolean
  showDivider?: boolean
  isDisabled?: boolean
  disableAnimation?: boolean
  disableIndicatorAnimation?: boolean
  fullWidth?: boolean
  items: IAccordionItemProps[]
  itemClasses?: SlotsToClasses<
    | "title"
    | "subtitle"
    | "startContent"
    | "indicator"
    | "base"
    | "content"
    | "heading"
    | "trigger"
    | "titleWrapper"
  >
  className?: string
  onSelectionChange?: (keys: "all" | Set<Key>) => void
}
