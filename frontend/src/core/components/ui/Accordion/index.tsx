import { Accordion as HeroUiAccordion } from "@heroui/accordion"
import { AccordionItem } from "./components"
import type { IAccordionProps } from "./interface"

const Accordion = ({
  selectedKeys,
  defaultSelectedKeys,
  defaultExpandedKeys,
  variant = "bordered",
  selectionMode = "multiple",
  isCompact,
  isDisabled,
  fullWidth = true,
  showDivider = true,
  disableAnimation,
  disableIndicatorAnimation,
  items,
  className,
  itemClasses,
  onSelectionChange,
}: IAccordionProps) => {
  return (
    <HeroUiAccordion
      selectedKeys={selectedKeys}
      defaultSelectedKeys={defaultSelectedKeys}
      defaultExpandedKeys={defaultExpandedKeys}
      variant={variant}
      selectionMode={selectionMode}
      isCompact={isCompact}
      isDisabled={isDisabled}
      showDivider={showDivider}
      fullWidth={fullWidth}
      disableAnimation={disableAnimation}
      disableIndicatorAnimation={disableIndicatorAnimation}
      onSelectionChange={onSelectionChange}
      className={className}
      itemClasses={{
        indicator:
          "rtl:data-[open=true]:-rotate-90 rtl:rotate-0 cursor-pointer",
        trigger: "cursor-pointer!",
        ...itemClasses,
      }}
    >
      {items.map((props) => {
        return AccordionItem(props)
      })}
    </HeroUiAccordion>
  )
}

Accordion.displayName = "Accordion"

export { Accordion }
