import type { Key } from "react"
import type { SlotsToClasses } from "@heroui/theme"
import type { colorType, radiusType, sizeType } from "@/core/types/types"
import type { ITabItemProps } from "./components/TabItem/interface"

export interface ITabsProps {
  variant?: "solid" | "bordered" | "light" | "underlined"
  color?: colorType
  size?: sizeType
  radius?: radiusType
  fullWidth?: boolean
  selectedKey?: string | number
  defaultSelectedKey?: string | number
  disabledKeys?: "all" | Iterable<string | number>
  disableAnimation?: boolean
  disableCursorAnimation?: boolean
  classNames?: SlotsToClasses<
    | "base"
    | "tabList"
    | "tab"
    | "tabContent"
    | "cursor"
    | "panel"
    | "tabWrapper"
  >
  placement?: "top" | "bottom" | "start" | "end"
  isVertical?: boolean
  isDisabled?: boolean
  tabs: ITabItemProps[]
  onSelectionChange?: (key: Key) => void
}
