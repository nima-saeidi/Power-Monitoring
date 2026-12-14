import { Modal } from "@/core/components/ui/Modal";
import { useModal } from "@/core/hooks/useModal";
import CreateUpdateCampusForm from "../../../addCampus/form";

interface IUpdateCompusModalProps {
  modalState: ReturnType<typeof useModal<number>>["modalState"];
  toggleModalState: ReturnType<typeof useModal<number>>["toggleModalState"];
}

const UpdateCompusModal = ({
  modalState,
  toggleModalState,
}: IUpdateCompusModalProps) => {
  return (
    <div dir="rtl">
      <Modal
        isOpen={modalState.isOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            toggleModalState();
          }
        }}
        size="3xl"
        scrollBehavior="inside"
        isDismissable={false}
        classNames={{ base: "p-2" }}
      >
        <Modal.Header>
          <div className="p-4">
            <h2 className="text-xl font-bold text-gray-800">ویرایش پردیس</h2>

            <p className="mt-1 text-sm font-normal text-gray-500">
              اطلاعات پردیس و زیر بخش‌های آن را ویرایش کنید.
            </p>
          </div>
        </Modal.Header>

        <Modal.Body className="p-6">
          {modalState.data && (
            <CreateUpdateCampusForm
              mode="edit"
              campusId={modalState.data}
              onSuccess={() => {
                toggleModalState();
              }}
            />
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default UpdateCompusModal;
