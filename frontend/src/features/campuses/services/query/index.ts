import { IQueryOptions } from "@/core/types/interface";
import { useQuery } from "@tanstack/react-query";
import { getCampusById, getCampusesList, getLocationsFlat } from "../api";

export const useGetcampusesListQuery = (queryOptions?: IQueryOptions) => {
  return useQuery({
    queryKey: ["getcampusesList"],
    queryFn: () => getCampusesList(),
    ...queryOptions,
  });
};

export const useGetLocationsFlatQuery = (queryOptions?: IQueryOptions) => {
  return useQuery({
    queryKey: ["getLocationsFlat"],
    queryFn: getLocationsFlat,
    ...queryOptions,
  });
};

export const useGetCampusByIdQuery = (
  compusId: number,
  queryOptions?: IQueryOptions,
) => {
  return useQuery({
    queryKey: ["getCampusById", compusId],
    queryFn: () => getCampusById(compusId),
    ...queryOptions,
  });
};
