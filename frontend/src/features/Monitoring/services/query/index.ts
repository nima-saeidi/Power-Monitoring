import { IQueryOptions } from "@/core/types/interface";
import { useQuery } from "@tanstack/react-query";
import { getPosts } from "../api";

export const useGetPostsQuery = (queryOptions?: IQueryOptions) => {
  return useQuery({
    queryKey: ["monitoring-posts"],
    queryFn: getPosts,
    ...queryOptions,
  });
};
