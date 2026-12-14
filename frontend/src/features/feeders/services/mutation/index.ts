import { useMutation } from "@tanstack/react-query";
import { createFeeder, deleteFeeder, updateFeeder } from "../api";

export const useCreateFeederMutation = () => useMutation({ mutationFn: createFeeder });
export const useUpdateFeederMutation = () => useMutation({ mutationFn: updateFeeder });
export const useDeleteFeederMutation = () => useMutation({ mutationFn: deleteFeeder });
