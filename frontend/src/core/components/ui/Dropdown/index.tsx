import {
  Dropdown as HeroUiDropdown,
  DropdownTrigger,
  DropdownMenu,
} from "@heroui/dropdown"
import { DropdownItem } from "./components"
import type { IDropdownProps } from "./interface"

const Dropdown = ({
  dropdownTrigger,
  items,
  onClose,
  variant,
  color,
  selectedKeys,
  selectionMode,
  className,
  classNames,
  itemClasses,
  defaultSelectedKeys,
  disableAnimation,
  disallowEmptySelection,
  onSelectionChange,
}: IDropdownProps) => {
  return (
    <HeroUiDropdown onClose={onClose}>
      <DropdownTrigger>{dropdownTrigger}</DropdownTrigger>
      <DropdownMenu
        variant={variant}
        color={color}
        selectedKeys={selectedKeys}
        selectionMode={selectionMode}
        defaultSelectedKeys={defaultSelectedKeys}
        disableAnimation={disableAnimation}
        disallowEmptySelection={disallowEmptySelection}
        onSelectionChange={onSelectionChange}
        className={className}
        classNames={{
          list: "p-1",
          ...classNames,
        }}
        itemClasses={{
          base: `rounded-md text-foreground
            data-[hover=true]:bg-secondary-200
            data-[selected=true]:bg-secondary-200
            dark:data-[hover=true]:bg-secondary-200
            dark:data-[hover=true]:text-white
            dark:data-[selected=true]:bg-secondary-900
            dark:data-[selected=true]:text-foreground
          `,
          ...itemClasses,
        }}
      >
        {items.map((props) => DropdownItem(props))}
      </DropdownMenu>
    </HeroUiDropdown>
  )
}

export { Dropdown }
