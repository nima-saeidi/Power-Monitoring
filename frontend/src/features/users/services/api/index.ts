import { http } from "@/core/lib/http";
import { API_ROUTES } from "@/core/routes/apiRoutes";
import type {
  IUser,
  IUserCreateDto,
  IUserFormPayload,
  IUserRoleOption,
  IUserUpdateDto,
} from "../interface";

export const getUsers = async () => {
  const { data } = await http.get<IUser[]>(API_ROUTES.users.main);
  return data;
};

export const getUserById = async (userId: number) => {
  const { data } = await http.get<IUser>(API_ROUTES.users.item(userId));
  return data;
};

export const getUserRoles = async () => {
  const { data } = await http.get<{ roles?: IUserRoleOption[] }>(
    API_ROUTES.users.roles,
  );
  return data.roles ?? [];
};

export const createUser = async (dto: IUserCreateDto) => {
  const { data } = await http.post<IUser>(API_ROUTES.users.main, dto);
  return data;
};

export const updateUser = async ({ userId, dto }: IUserFormPayload) => {
  const { data } = await http.put<IUser>(API_ROUTES.users.item(userId), dto);
  return data;
};

export const deleteUser = async (userId: number) => {
  const { data } = await http.delete<string>(API_ROUTES.users.item(userId));
  return data;
};

export type { IUserUpdateDto };
