import { useMutation } from "@tanstack/react-query";
import { createUser, deleteUser, updateUser } from "../api";

export const useCreateUserMutation = () =>
  useMutation({ mutationFn: createUser });

export const useUpdateUserMutation = () =>
  useMutation({ mutationFn: updateUser });

export const useDeleteUserMutation = () =>
  useMutation({ mutationFn: deleteUser });
