import { Button as HeroUiButton } from "@heroui/button";
import type { IButtonProps } from "./interface";
import { CircularProgress } from "@heroui/progress";

const Button = ({
  id,
  ref,
  type = "button",
  size = "md",
  radius = "sm",
  color = "primary",
  variant = "solid",
  isLoading = false,
  isDisabled = false,
  isIconOnly = false,
  spinnerPlacement = "start",
  endContent,
  startContent,
  children,
  disableAnimation = false,
  className = "",
  gradianted = false,
  onClick = () => null,
}: IButtonProps) => {
  const btnGhostVariantClasses = variant === "ghost" ? "dark:text-white!" : "";

  const iconOnlyClasses = isIconOnly
    ? `
      !min-w-10
      !w-10
      !h-10
      !p-0
      !gap-0
      flex
      items-center
      justify-center
    `
    : "";

  return (
    <HeroUiButton
      id={id}
      ref={ref}
      className={`
        ${iconOnlyClasses}

        ${
          isDisabled
            ? "opacity-40! cursor-not-allowed!"
            : isLoading
              ? "cursor-wait"
              : "opacity-100! cursor-pointer"
        }

        pointer-events-auto!
        ${btnGhostVariantClasses}
        ${className}

        ${
          gradianted
            ? `
              rounded-2xl
              bg-gradient-to-r
              from-[#3d6dcc]
              to-[#1746A2]
              text-white
              shadow-lg
              hover:scale-[1.01]
              hover:shadow-xl
              transition-all
              duration-300
            `
            : ""
        }
      `}
      color={color}
      startContent={startContent}
      endContent={endContent}
      isDisabled={isDisabled || isLoading}
      isLoading={isLoading}
      disableRipple
      radius={radius}
      size={size}
      spinnerPlacement={spinnerPlacement}
      spinner={<CircularProgress size="sm" />}
      type={type}
      variant={variant}
      disableAnimation={disableAnimation}
      isIconOnly={isIconOnly}
      onPress={onClick}
    >
      {!isLoading && children}
    </HeroUiButton>
  );
};

Button.displayName = "Button";

export { Button };
