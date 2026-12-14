import { useState } from "react";
import type { FormEvent } from "react";
import { toast } from "react-toastify";

import { Button, Input } from "@/core/components/ui";
import { Modal } from "@/core/components/ui/Modal";
import { useChangePasswordMutation } from "@/features/auth/services/mutation";

type ChangePasswordModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function ChangePasswordModal({
  isOpen,
  onClose,
}: ChangePasswordModalProps) {
  const { mutateAsync: changePassword, isPending: isChangingPassword } =
    useChangePasswordMutation();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError("");

    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordError("همه فیلدهای رمز عبور را تکمیل کنید.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("رمز عبور جدید باید حداقل ۸ کاراکتر باشد.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("رمز عبور جدید و تکرار آن یکسان نیستند.");
      return;
    }

    try {
      await changePassword({
        old_password: oldPassword,
        new_password: newPassword,
      });
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onClose();
      toast.success("رمز عبور با موفقیت تغییر کرد.");
    } catch {
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      size="2xl"
      isDismissable
      isKeyboardDismissDisabled={false}
      classNames={{ base: "p-2" }}
    >
      <Modal.Header>
        <div className="p-4">
          <h2 className="text-lg font-bold text-gray-800">تغییر رمز عبور</h2>
          <p className="mt-1 text-sm font-normal text-gray-500">
            برای تغییر رمز، رمز فعلی را وارد کنید.
          </p>
        </div>
      </Modal.Header>
      <form onSubmit={handleSubmit}>
        <Modal.Body className="space-y-4 px-6 pb-6">
          <Input
            label="رمز عبور فعلی"
            type="password"
            value={oldPassword}
            onChange={(event) => setOldPassword(event.target.value)}
            direction="ltr"
            isRequired
          />
          <Input
            label="رمز عبور جدید"
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            direction="ltr"
            isRequired
          />
          <Input
            label="تکرار رمز عبور جدید"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            direction="ltr"
            isRequired
          />
          {passwordError && (
            <p role="alert" className="text-sm text-danger">
              {passwordError}
            </p>
          )}
        </Modal.Body>
        <Modal.Footer className="border-t border-gray-100 px-6 py-4">
          <Button
            type="button"
            variant="flat"
            onClick={onClose}
            isDisabled={isChangingPassword}
          >
            انصراف
          </Button>
          <Button type="submit" isLoading={isChangingPassword}>
            تغییر رمز عبور
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
