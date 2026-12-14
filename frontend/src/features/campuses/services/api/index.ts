import { http } from "@/core/lib/http";
import { API_ROUTES } from "@/core/routes/apiRoutes";
import {
  ICreateUpdateCompusDto,
  IUpdatecampusParams,
  TGetLocationFlatResult,
  TGetCompusResult,
} from "../interface";

export const getCampusesList = async () => {
  const { data } = await http.get<TGetCompusResult[]>(API_ROUTES.campuses.main);
  return data;
};

export const getLocationsFlat = async () => {
  const { data } = await http.get<TGetLocationFlatResult[]>(API_ROUTES.campuses.flat);
  return data;
};

export const getCampusById = async (compusId: number) => {
  const { data } = await http.get<TGetCompusResult>(
    API_ROUTES.campuses.item(compusId),
  );
  return data;
};

export const createcampus = async (dto: ICreateUpdateCompusDto) => {
  const { data } = await http.post(API_ROUTES.campuses.main, dto);
  return data;
};

export const updatecampus = async ({ campusId, dto }: IUpdatecampusParams) => {
  const { data } = await http.put(API_ROUTES.campuses.item(campusId), dto);
  return data;
};

export const deleteCompus = async (campusId: number) => {
  const { data } = await http.delete(API_ROUTES.campuses.item(campusId));
  return data;
};
