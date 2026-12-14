import type { UserRole } from "@/zustand/store/authStore";

export interface ILoginDto {
  email: string;
  password: string;
}

export interface IRefreshTokenDto {
  refreshToken: string;
}

export interface IUserInfo {
  id: number;
  name: string;
  email: string;
  phone_number: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface IUserProfile {
  id: number;
  name: string;
  email: string;
  phone_number: string;
  role: string;
  is_active: boolean;
  sms_notification_enabled: boolean;
  failed_login_attempts: number;
  locked_until: string | null;
  created_at: string;
}

export interface IUpdateProfileDto {
  name: string;
  phone_number: string;
}

export interface IChangePasswordDto {
  old_password: string;
  new_password: string;
}

export type TLoginResult = {
  access_token: string;
  token_type: string;
  userName: string;
  user: IUserInfo;
};

export interface IForgotPasswordForm {
  verificationCode: string;
  password: string;
  confrimPassword: string;
  emailAddress: string;
}

export interface IVerifyCodeDto {
  code: string;
  session_token: string;
}

export interface IVerifyCodeResult {
  message: string;
  reset_token: string;
}

export interface IResetPasswordDto {
  reset_token: string;
  new_password: string;
}

export interface ISendForgetPassCodeByEmailDto {
  email: string;
}

export interface IForgetPassResult {
  message?: string;
  session_token?: string;
  expireMinute?: number;
  expire_minute?: number;
  data?: unknown;
  messagesList?: unknown[];
}
