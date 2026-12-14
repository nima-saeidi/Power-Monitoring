import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  useResetPassword,
  useSendForgetPasswordCodeByEmail,
  useVerifyForgetPasswordCode,
} from "../services/mutation";
import {
  IResetPasswordDto,
  ISendForgetPassCodeByEmailDto,
  IVerifyCodeDto,
} from "../services/interface";
import { AddToast } from "@/core/components/ui";
import { IForgetPasswordFormValues } from "./interface";

export const useForgetPassword = (onBack?: () => void) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [codeExpireMinute, setCodeExpireMinute] = useState(2);
  const [sessionToken, setSessionToken] = useState("");
  const [resetToken, setResetToken] = useState("");

  const { control, handleSubmit, reset, watch } =
    useForm<IForgetPasswordFormValues>({
      defaultValues: {
        email: "",
        verificationCode: "",
        password: "",
        confrimPassword: "",
      },
    });

  const { mutate: sendCode, isPending: isSendCodeByEmailPending } =
    useSendForgetPasswordCodeByEmail();
  const { mutate: verifyCode, isPending: isVerifyCodePending } =
    useVerifyForgetPasswordCode();
  const { mutate: resetPasswordMutate, isPending: isResetPasswordPending } =
    useResetPassword();

  const handleForgetPassword = (values: IForgetPasswordFormValues) => {
    if (step === 1) {
      const dto: ISendForgetPassCodeByEmailDto = { email: values.email };

      sendCode(dto, {
        onSuccess: (data) => {
          if (!data?.session_token) {
            AddToast({
              title: "خطا",
              description: "توکن نشست از سرور دریافت نشد.",
              color: "danger",
            });
            return;
          }

          setSessionToken(data.session_token);
          setCodeExpireMinute(data.expireMinute ?? data.expire_minute ?? 2);
          setStep(2);

          AddToast({
            title: "کد تأیید ارسال شد",
            description: data?.message || "کد تأیید به ایمیل شما ارسال شد.",
            color: "secondary",
          });
        },
      });
      return;
    }

    if (step === 2) {
      const dto: IVerifyCodeDto = {
        code: values.verificationCode,
        session_token: sessionToken,
      };

      verifyCode(dto, {
        onSuccess: (data) => {
          if (!data?.reset_token) {
            AddToast({
              title: "خطا",
              description: "توکن تغییر رمز از سرور دریافت نشد.",
              color: "danger",
            });
            return;
          }

          setResetToken(data.reset_token);
          setStep(3);
          AddToast({
            title: "کد تأیید شد",
            description: data?.message || "کد تأیید با موفقیت بررسی شد.",
            color: "success",
          });
        },
      });
      return;
    }

    if (values.password !== values.confrimPassword) {
      AddToast({
        title: "خطا",
        description: "رمز عبور و تکرار رمز عبور یکسان نیستند.",
        color: "danger",
      });
      return;
    }

    const dto: IResetPasswordDto = {
      reset_token: resetToken,
      new_password: values.password,
    };

    resetPasswordMutate(dto, {
      onSuccess: (data) => {
        AddToast({
          title: "تغییر رمز عبور",
          description: data?.message || "رمز عبور شما با موفقیت تغییر کرد.",
          color: "success",
        });
        reset();
        setStep(1);
        setSessionToken("");
        setResetToken("");
        setCodeExpireMinute(2);
        onBack?.();
      },
    });
  };

  const resendCode = (email: string, onSuccess?: (minute: number) => void) => {
    sendCode(
      { email },
      {
        onSuccess: (data) => {
          if (data?.session_token) setSessionToken(data.session_token);
          const minute = data?.expireMinute ?? data?.expire_minute ?? 2;
          setCodeExpireMinute(minute);
          onSuccess?.(minute);
        },
      },
    );
  };

  const resetForm = () => {
    reset();
    setStep(1);
    setSessionToken("");
    setResetToken("");
    setCodeExpireMinute(2);
  };

  return {
    forgetPasswordControl: control,
    forgetPasswordHandler: handleSubmit(handleForgetPassword),
    isLoading:
      isSendCodeByEmailPending || isVerifyCodePending || isResetPasswordPending,
    isSendCodeByEmailPending,
    isVerifyCodePending,
    codeExpireMinute,
    resendCode,
    step,
    setStep,
    email: watch("email"),
    resetForm,
  };
};
