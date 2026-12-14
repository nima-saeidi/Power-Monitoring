import { useMutation } from "@tanstack/react-query";
import {
  changePassword,
  login,
  resetPassword,
  sendForgetPasswordCodeByEmail,
  updateCurrentProfile,
  verifyForgetPasswordCode,
} from "../api";

export const useSigninMutation = () => {
  return useMutation({
    mutationFn: login,
  });
};

export const useUpdateCurrentProfileMutation = () =>
  useMutation({ mutationFn: updateCurrentProfile });

export const useChangePasswordMutation = () =>
  useMutation({ mutationFn: changePassword });

export const useSendForgetPasswordCodeByEmail = () => {
  return useMutation({
    mutationFn: sendForgetPasswordCodeByEmail,
  });
};

export const useResetPassword = () => {
  return useMutation({
    mutationFn: resetPassword,
  });
};
export const useVerifyForgetPasswordCode = () => {
  return useMutation({
    mutationFn: verifyForgetPasswordCode,
  });
};
