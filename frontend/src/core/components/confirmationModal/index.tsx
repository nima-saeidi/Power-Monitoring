
import { CircularProgress } from "@heroui/progress";
import { IConfirmationModalProps } from "./interface";
import { Modal } from "../ui/Modal";
import { CircleAlert } from "lucide-react";
import { Button } from "../ui/Button";

const ConfirmationModal = ({
  title = "آیا از انجام عملیات مطمئن هستید؟",
  isOpen,
  isPending,
  onClose,
}: IConfirmationModalProps) => {
  return (
    <Modal isOpen={isOpen} onClose={() => onClose({ didSucceed: false })}>
      <Modal.Body>
        <div className="flex flex-col items-center justify-center gap-4 mt-8 mb-6">
          <CircleAlert color="hsl(var(--heroui-danger-500))" size={60} />
          <p className="text-xl font-semibold">{title}</p>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button
          isDisabled={isPending}
          color="danger"
          onClick={() => onClose({ didSucceed: false })}
        >
          انصراف
        </Button>
        <Button
          isDisabled={isPending}
          onClick={() => onClose({ didSucceed: true })}
        >
          تایید {isPending ? <CircularProgress size="sm" /> : null}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export { ConfirmationModal };
