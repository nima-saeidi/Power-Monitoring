import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { useDeleteLinkMutation } from "../../services/mutation";

import { useModal } from "@/core/hooks/useModal";
import { Routes } from "@/core/routes/appRoutes";
import { useGetLinksListQuery } from "../../services/query";

export const useLinksList = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    modalState: deleteModalState,
    toggleModalState: toggleDeleteModalState,
  } = useModal<number>();

  const {
    data: linksData,
    isLoading: isLinksLoading,
    isFetching: isLinksFetching,
    isError: isLinksError,
    refetch: refetchLinks,
  } = useGetLinksListQuery();

  const { mutateAsync: deleteLinksMutate, isPending: isDeleteLinksPending } =
    useDeleteLinkMutation();

  const handleUpdateLinks = (id: number) => {
    navigate(Routes.LINKS_EDIT.replace(":linkId", String(id)));
  };

  const handleCreateLinks = () => {
    navigate(Routes.LINKS_CREATE);
  };

  const handleDeleteLinks = (id: number) => {
    toggleDeleteModalState({
      type: "delete",
      data: id,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalState.data) return;

    await deleteLinksMutate(deleteModalState.data, {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ["getLinksList"],
        });
        toggleDeleteModalState();
      },
    });
  };

  return {
    links: linksData ?? [],

    isLinksLoading,
    isLinksFetching,
    isLinksError,

    refetchLinks,

    handleCreateLinks,
    handleUpdateLinks,
    handleDeleteLinks,
    handleConfirmDelete,
    isDeleteLinksPending,

    deleteModalState,
    toggleDeleteModalState,
  };
};
