import { useCallback, useState } from "react";

interface IModalState<TData = any> {
  isOpen: boolean;
  type?: "create" | "update" | "delete" | "view";
  data?: TData;
}

interface IToggleFunctionParams<TData = any> {
  type?: IModalState["type"];
  data?: IModalState<TData>["data"];
}

const useModal = <TData>() => {
  const [modalState, setModalState] = useState<IModalState<TData>>({
    isOpen: false,
    type: undefined,
    data: undefined,
  });

  const toggleModalState = useCallback((data?: IToggleFunctionParams<TData> | unknown) => {
    const modalData = (data as IToggleFunctionParams<TData> | undefined)?.data;
    const modalType = (data as IToggleFunctionParams<TData> | undefined)?.type;

    setModalState((prevState) => ({
      ...prevState,
      isOpen: !prevState.isOpen,
      type: modalType ?? prevState.type,
      data: modalData ?? prevState.data,
    }));
  }, []);

  const setData = useCallback((data: IModalState<TData>["data"]) => {
    setModalState((prevState) => ({
      ...prevState,
      data,
    }));
  }, []);

  const openModal = useCallback((data?: IToggleFunctionParams<TData> | unknown) => {
    const modalData = (data as IToggleFunctionParams<TData> | undefined)?.data;
    const modalType = (data as IToggleFunctionParams<TData> | undefined)?.type;

    setModalState((prevState) => ({
      ...prevState,
      isOpen: true,
      type: modalType ?? prevState.type,
      data: modalData ?? prevState.data,
    }));
  }, []);

  const closeModal = useCallback(() => {
    setModalState((prevState) => ({
      ...prevState,
      isOpen: false,
    }));
  }, []);

  return { modalState, setData, toggleModalState, isOpen: modalState.isOpen, openModal, closeModal };
};

export { useModal };
