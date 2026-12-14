import { useMutation } from "@tanstack/react-query";
import {
  createPost,
  createPostFeeder,
  deletePost,
  deletePostFeeder,
  updatePost,
  updatePostFeeder,
  uploadPostExelFile,
} from "../api";

export const useCreatePostMutation = () => {
  return useMutation({
    mutationFn: createPost,
  });
};

export const useCreatePostWithTemplateMutation = () => {
  return useMutation({
    mutationFn: uploadPostExelFile,
  });
};

export const useUpdatePostMutation = () => {
  return useMutation({
    mutationFn: updatePost,
  });
};

export const useDeletePostMutation = () => {
  return useMutation({
    mutationFn: deletePost,
  });
};

export const useCreatePostFeedersMutation = () => {
  return useMutation({
    mutationFn: createPostFeeder,
  });
};

export const useUpdatePostFeedersMutation = () => {
  return useMutation({
    mutationFn: updatePostFeeder,
  });
};

export const useDeletePostFeedersMutation = () => {
  return useMutation({
    mutationFn: deletePostFeeder,
  });
};
