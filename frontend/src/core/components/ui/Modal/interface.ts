import type { ReactNode } from "react";

export interface IModalProps {
  children: ReactNode;
  size?:
    | "xs"
    | "sm"
    | "md"
    | "lg"
    | "xl"
    | "2xl"
    | "3xl"
    | "4xl"
    | "5xl"
    | "full";
  radius?: "none" | "sm" | "md" | "lg";
  shadow?: "none" | "sm" | "md" | "lg";
  scrollBehavior?: "normal" | "inside" | "outside";
  placement?:
    | "auto"
    | "center"
    | "bottom"
    | "top"
    | "top-center"
    | "bottom-center";
  isOpen?: boolean;
  defaultOpen?: boolean;
  isDismissable?: boolean;
  isKeyboardDismissDisabled?: boolean;
  shouldBlockScroll?: boolean;
  hideCloseButton?: boolean;
  closeButton?: ReactNode;
  disableAnimation?: boolean;
  className?: string;
  classNames?: Partial<
    Record<
      | "wrapper"
      | "base"
      | "backdrop"
      | "header"
      | "body"
      | "footer"
      | "closeButton",
      string
    >
  >;
  onOpenChange?: (isOpen: boolean) => void;
  onClose?: () => void;
}
