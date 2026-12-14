import { IQueryOptions } from "@/core/types/interface";
import { useQuery } from "@tanstack/react-query";
import { getLinkChart, getLinksById, getLinksList } from "../api";

export const useGetLinksListQuery = (queryOptions?: IQueryOptions) => {
  return useQuery({
    queryKey: ["getLinksList"],
    queryFn: () => getLinksList(),
    ...queryOptions,
  });
};

export const useLinkChartQuery = (linkId: number) =>
  useQuery({
    queryKey: ["linkChart", linkId],
    queryFn: () => getLinkChart(linkId),
    enabled: Number.isInteger(linkId) && linkId > 0,
    staleTime: 60_000,
  });

export const useGetLinksByIdQuery = (
  linkId: number,
  queryOptions?: IQueryOptions,
) => {
  return useQuery({
    queryKey: ["getLinkById", linkId],
    queryFn: () => getLinksById(linkId),
    ...queryOptions,
  });
};
