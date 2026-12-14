import {
  Modal as HeroUiModal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@heroui/modal";
import type { IModalProps } from "./interface";

const Modal = ({
  children,
  isOpen,
  defaultOpen,
  radius,
  placement = "center",
  shadow,
  size,
  isDismissable = false,
  isKeyboardDismissDisabled = true,
  disableAnimation,
  scrollBehavior = "inside",
  shouldBlockScroll,
  className,
  classNames,
  closeButton,
  hideCloseButton,
  onClose,
  onOpenChange,
}: IModalProps) => {
  return (
    <HeroUiModal
      isOpen={isOpen}
      defaultOpen={defaultOpen}
      placement={placement}
      shadow={shadow}
      size={size}
      radius={radius}
      isDismissable={isDismissable}
      isKeyboardDismissDisabled={isKeyboardDismissDisabled}
      scrollBehavior={scrollBehavior}
      shouldBlockScroll={shouldBlockScroll}
      closeButton={closeButton}
      disableAnimation={disableAnimation}
      hideCloseButton={hideCloseButton}
      className={className ?? "custom-modal"}
      classNames={{
        closeButton: "cursor-pointer hover:bg-secondary-100",
        ...classNames,
      }}
      onOpenChange={onOpenChange}
      onClose={onClose}
    >
      <ModalContent>{children}</ModalContent>
    </HeroUiModal>
  );
};

Modal.Header = ModalHeader;
Modal.Body = ModalBody;
Modal.Footer = ModalFooter;

export { Modal };
