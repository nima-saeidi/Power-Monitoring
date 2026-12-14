import { AccordionItem as HeroUiAccordionItem } from "@heroui/accordion"
import type { IAccordionItemProps } from "./interface"

const AccordionItem = ({
  key,
  title,
  subtitle,
  startContent,
  indicator,
  hideIndicator = false,
  direction = "rtl",
  isDisabled,
  onPress,
  children,
}: IAccordionItemProps) => {
  return (
    <HeroUiAccordionItem
      key={key}
      title={title}
      subtitle={subtitle}
      onPress={onPress}
      dir={direction}
      startContent={startContent}
      isDisabled={isDisabled}
      indicator={indicator}
      hideIndicator={hideIndicator || !children}
      classNames={{
        content: !children && "p-0!",
      }}
    >
      {children}
    </HeroUiAccordionItem>
  )
}

export { AccordionItem }
