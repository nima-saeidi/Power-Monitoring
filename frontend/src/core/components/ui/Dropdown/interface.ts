
import { colorType } from "../../../types/types"
import type { IDropdownItemProps } from "./components/DropdownItem/interface"
import type { ReactNode } from "react"

export interface IDropdownProps {
  selectedKeys?: "all" | Iterable<string | number>
  defaultSelectedKeys?: "all" | Iterable<string | number>
  variant?: "solid" | "bordered" | "light" | "flat" | "faded" | "shadow"
  selectionMode?: "none" | "single" | "multiple"
  color?: colorType
  disableAnimation?: boolean
  disallowEmptySelection?: boolean
  items: IDropdownItemProps[]
  className?: string
  classNames?: Partial<Record<"base" | "list" | "emptyContent", string>>
  itemClasses?: Partial<
    Record<
      | "base"
      | "wrapper"
      | "title"
      | "description"
      | "shortcut"
      | "selectedIcon",
      string
    >
  >
  dropdownTrigger: ReactNode
  onSelectionChange?: (
    keys: "all" | (Set<React.Key> & { anchorKey?: string; currentKey?: string })
  ) => void
  onClose?: () => void
}
