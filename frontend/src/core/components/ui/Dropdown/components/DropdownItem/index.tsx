import { DropdownItem as HeroUiDropdownItem } from "@heroui/dropdown"
import type { IDropdownItemProps } from "./interface"

const DropdownItem = ({
  title,
  key,
  textValue,
  startContent,
  endContent,
  children,
  isReadOnly,
}: IDropdownItemProps) => {
  return (
    <HeroUiDropdownItem
      key={key}
      title={title}
      startContent={startContent}
      endContent={endContent}
      textValue={textValue}
      isReadOnly={isReadOnly}
    >
      {children}
    </HeroUiDropdownItem>
  )
}

export { DropdownItem }
