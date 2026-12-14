import { IQueryOptions } from "@/core/types/interface";
import { useQuery } from "@tanstack/react-query";
import { getPostById, getPostsList, getPostTemplateFile } from "../api";

export const useGetPostsListQuery = (queryOptions?: IQueryOptions) => {
  return useQuery({
    queryKey: ["getPostsList"],
    queryFn: () => getPostsList(),
    ...queryOptions,
  });
};

export const useGetPostsByIdQuery = (
  postId: number,
  queryOptions?: IQueryOptions,
) => {
  return useQuery({
    queryKey: ["getPostById", postId],
    queryFn: () => getPostById(postId),
    ...queryOptions,
  });
};

export const useGetPostTemplateFileQuery = (queryOptions?: IQueryOptions) => {
  return useQuery({
    queryKey: ["getPostTemplateFile"],
    queryFn: getPostTemplateFile,
    enabled: false,
    ...queryOptions,
  });
};