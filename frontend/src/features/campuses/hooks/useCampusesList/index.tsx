import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { useGetcampusesListQuery } from "../../services/query";
import {
  useUpdatecampusMutation,
  useDeletecampusMutation,
} from "../../services/mutation";

import { useModal } from "@/core/hooks/useModal";
import { Routes } from "@/core/routes/appRoutes";

export const usecampusesList = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    modalState: deleteModalState,
    toggleModalState: toggleDeleteModalState,
  } = useModal<number>();

  const {
    data: campusesData,
    isLoading: iscampusesLoading,
    isFetching: iscampusesFetching,
    isError: iscampusesError,
    refetch: refetchcampuses,
  } = useGetcampusesListQuery();

  const { mutateAsync: deletecampus, isPending: isDeletePending } =
    useDeletecampusMutation();

  const handleUpdatecampus = (id: number) => {
    navigate(Routes.CAMPUS_EDIT.replace(":campusId", String(id)));
  };

  const handleCreateCompus = () => {
    navigate(Routes.CAMPUS_CREATE);
  };

  const handleDeleteCumpus = (id: number) => {
    toggleDeleteModalState({
      type: "delete",
      data: id,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalState.data) return;

    await deletecampus(deleteModalState.data, {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ["getcampusesList"],
        });
        toggleDeleteModalState();
      },
    });
  };

  return {
    campuses: campusesData ?? [],

    iscampusesLoading,
    iscampusesFetching,
    iscampusesError,

    refetchcampuses,

    handleCreateCompus,
    handleUpdatecampus,
    handleDeleteCumpus,
    handleConfirmDelete,
    isDeletePending,

    deleteModalState,
    toggleDeleteModalState,
  };
};
