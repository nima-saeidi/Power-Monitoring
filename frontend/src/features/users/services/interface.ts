export interface IUser {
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

export interface IUserRoleOption {
  value: string;
  label: string;
}

export interface IUserCreateDto {
  name: string;
  email: string;
  phone_number: string;
  password: string;
  role: string;
  is_active: boolean;
  sms_notification_enabled: boolean;
}

export type IUserUpdateDto = Omit<IUserCreateDto, "password"> & {
  password?: string;
};

export interface IUserFormPayload {
  userId: number;
  dto: IUserUpdateDto;
}
