import { useMutation } from "@tanstack/react-query";
import { createLink, deleteLink, updateLinks } from "../api";

export const useCreateLinkMutation = () => {
  return useMutation({
    mutationFn: createLink,
  });
};

export const useUpdateLinkMutation = () => {
  return useMutation({
    mutationFn: updateLinks,
  });
};

export const useDeleteLinkMutation = () => {
  return useMutation({
    mutationFn: deleteLink,
  });
};
