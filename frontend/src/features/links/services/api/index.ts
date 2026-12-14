import { http } from "@/core/lib/http";
import { API_ROUTES } from "@/core/routes/apiRoutes";
import { DATA_WINDOW } from "@/core/config/dataWindow";
import {
  ICreateUpdateLinkDto,
  IUpdateLinkParams,
  TGetLinkResult,
} from "../interface";

export const getLinksList = async () => {
  const { data } = await http.get<TGetLinkResult[]>(API_ROUTES.links.main);
  return data;
};

export const getLinksById = async (linkId: number) => {
  const { data } = await http.get<TGetLinkResult>(
    API_ROUTES.links.item(linkId),
  );
  return data;
};

export const getLinkChart = async (linkId: number) => {
  const { data } = await http.get<Record<string, unknown>>(API_ROUTES.links.chart(linkId), {
    params: { start: DATA_WINDOW.start, stop: DATA_WINDOW.stop, window: "5m" },
  });
  return data;
};

export const createLink = async (dto: ICreateUpdateLinkDto) => {
  const { data } = await http.post(API_ROUTES.links.main, dto);
  return data;
};

export const updateLinks = async ({ linkId, dto }: IUpdateLinkParams) => {
  const { data } = await http.put(API_ROUTES.links.item(linkId), dto);
  return data;
};

export const deleteLink = async (linkId: number) => {
  const { data } = await http.delete(API_ROUTES.links.item(linkId));
  return data;
};
