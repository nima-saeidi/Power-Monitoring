import { useState } from "react"
import { Tooltip as HeroUiTooltip } from "@heroui/tooltip"
import type { ITooltipProps } from "./interface"

const Tooltip = ({
  children,
  content,
  color = "primary",
  placement = "left",
}: ITooltipProps) => {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <HeroUiTooltip
      content={content}
      color={color}
      placement={placement}
      closeDelay={500}
      showArrow
      isOpen={isOpen}
    >
      <div
        onMouseLeave={() => {
          setIsOpen(false)
        }}
        onMouseEnter={() => {
          setIsOpen(true)
        }}
        onClick={() => {
          if (!isOpen) {
            setIsOpen(true)
          }
        }}
        onTouchStart={() => {
          setIsOpen(true)
        }}
        onTouchEnd={() => {
          setIsOpen(false)
        }}
        className={`cursor-pointer`}
      >
        {children}
      </div>
    </HeroUiTooltip>
  )
}

export { Tooltip }
