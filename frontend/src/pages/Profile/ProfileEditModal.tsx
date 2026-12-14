import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { Button, Input } from "@/core/components/ui";
import { Modal } from "@/core/components/ui/Modal";
import { useUpdateCurrentProfileMutation } from "@/features/auth/services/mutation";

type ProfileEditModalProps = {
  isOpen: boolean;
  onClose: () => void;
  name: string;
  phoneNumber: string;
  email: string;
};

export default function ProfileEditModal({
  isOpen,
  onClose,
  name: initialName,
  phoneNumber: initialPhoneNumber,
  email,
}: ProfileEditModalProps) {
  const queryClient = useQueryClient();
  const { mutateAsync: updateProfile, isPending: isSaving } =
    useUpdateCurrentProfileMutation();
  const [name, setName] = useState(initialName);
  const [phoneNumber, setPhoneNumber] = useState(initialPhoneNumber);

  useEffect(() => {
    if (!isOpen) return;
    setName(initialName);
    setPhoneNumber(initialPhoneNumber);
  }, [initialName, initialPhoneNumber, isOpen]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !phoneNumber.trim()) return;

    try {
      await updateProfile({
        name: name.trim(),
        phone_number: phoneNumber.trim(),
      });
      await queryClient.invalidateQueries({ queryKey: ["current-profile"] });
      onClose();
      toast.success("اطلاعات پروفایل به‌روزرسانی شد.");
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
          <h2 className="text-lg font-bold text-gray-800">
            ویرایش اطلاعات تماس
          </h2>
          <p className="mt-1 text-sm font-normal text-gray-500">
            نام و شماره تماس حساب را تغییر دهید.
          </p>
        </div>
      </Modal.Header>
      <form onSubmit={handleSubmit}>
        <Modal.Body className="space-y-4 px-6 pb-6">
          <Input
            label="نام و نام خانوادگی"
            value={name}
            onChange={(event) => setName(event.target.value)}
            isRequired
          />
          <Input
            label="شماره تماس"
            value={phoneNumber}
            onChange={(event) => setPhoneNumber(event.target.value)}
            direction="ltr"
            isRequired
          />
          <Input label="ایمیل" value={email} isDisabled direction="ltr" />
        </Modal.Body>
        <Modal.Footer className="border-t border-gray-100 px-6 py-4">
          <Button
            type="button"
            variant="flat"
            onClick={onClose}
            isDisabled={isSaving}
          >
            انصراف
          </Button>
          <Button type="submit" isLoading={isSaving}>
            ذخیره اطلاعات
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
