export interface IConfirmationModalProps {
  isPending?: boolean;
  title?: string;
  isOpen: boolean;
  onClose: ({ didSucceed }: { didSucceed: boolean }) => void;
}
