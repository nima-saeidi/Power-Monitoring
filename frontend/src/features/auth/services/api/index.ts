import { http } from "@/core/lib/http";
import type {
  IChangePasswordDto,
  IForgetPassResult,
  ILoginDto,
  IResetPasswordDto,
  IUpdateProfileDto,
  IUserProfile,
  IVerifyCodeDto,
  IVerifyCodeResult,
  ISendForgetPassCodeByEmailDto,
  TLoginResult,
} from "../interface";
import { API_ROUTES } from "@/core/routes/apiRoutes";

export const login = async (dto: ILoginDto) => {
  const { data } = await http.post<TLoginResult>(API_ROUTES.auth.login, dto);
  return data;
};

export const getCurrentProfile = async () => {
  const { data } = await http.get<IUserProfile>(API_ROUTES.auth.me);
  return data;
};

export const updateCurrentProfile = async (dto: IUpdateProfileDto) => {
  const { data } = await http.put<string>(API_ROUTES.auth.me, dto);
  return data;
};

export const changePassword = async (dto: IChangePasswordDto) => {
  const { data } = await http.post<string>(API_ROUTES.auth.changePassword, dto);
  return data;
};

export const sendForgetPasswordCodeByEmail = async (
  dto: ISendForgetPassCodeByEmailDto,
) => {
  const { data } = await http.post<IForgetPassResult>(
    API_ROUTES.users.forgetPass,
    dto,
  );
  return data;
};

export const verifyForgetPasswordCode = async (dto: IVerifyCodeDto) => {
  const { data } = await http.post<IVerifyCodeResult>(
    API_ROUTES.users.verifyCode,
    dto,
  );
  return data;
};

export const resetPassword = async (dto: IResetPasswordDto) => {
  const { data } = await http.post<IForgetPassResult>(
    API_ROUTES.users.resetPassword,
    dto,
  );
  return data;
};
