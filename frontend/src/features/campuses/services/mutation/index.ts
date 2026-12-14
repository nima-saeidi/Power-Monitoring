import { useMutation } from "@tanstack/react-query";
import { createcampus, deleteCompus, updatecampus } from "../api";

export const useCreatecampusMutation = () => {
  return useMutation({
    mutationFn: createcampus,
  });
};

export const useUpdatecampusMutation = () => {
  return useMutation({
    mutationFn: updatecampus,
  });
};

export const useDeletecampusMutation = () => {
  return useMutation({
    mutationFn: deleteCompus,
  });
};
