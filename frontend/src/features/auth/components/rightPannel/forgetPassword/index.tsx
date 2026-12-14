import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button, Input } from "@/core/components/ui";
import VerificationCodeInput from "@/core/components/ui/VerificationCodeInput";
import { CircularProgress } from "@heroui/progress";
import { Typography } from "@mui/material";
import { useWatch } from "react-hook-form";
import { useCountdown } from "@/core/utils/useCountDown";
import { useForgetPassword } from "@/features/auth/hooks/useForgetPassword";
import { IForgotPasswordProps } from "../interface";

export default function ForgotPassword({ onBack }: IForgotPasswordProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    forgetPasswordControl,
    forgetPasswordHandler,
    isLoading,
    isSendCodeByEmailPending,
    codeExpireMinute,
    resendCode,
    step,
    setStep,
    resetForm,
  } = useForgetPassword(onBack);

  const email = useWatch({ control: forgetPasswordControl, name: "email" });
  const { minutesLeft, secondsLeft, isFinished, restart } = useCountdown(
    codeExpireMinute,
    step === 2,
  );

  const handleBack = () => {
    resetForm();
    onBack();
  };

  const title =
    step === 1
      ? "فراموشی رمز عبور"
      : step === 2
        ? "تأیید کد ایمیل"
        : "رمز عبور جدید";

  const description =
    step === 1
      ? "آدرس ایمیل حساب کاربری خود را وارد کنید تا کد تأیید برای شما ارسال شود."
      : step === 2
        ? `کد تأیید ارسال‌شده به ${email || "ایمیل شما"} را وارد کنید.`
        : "رمز عبور جدید خود را وارد و برای تأیید دوباره تکرار کنید.";

  return (
    <form
      onSubmit={forgetPasswordHandler}
      className="relative z-10 flex w-full max-w-xl flex-col gap-4"
      dir="rtl"
    >
      <div className="mb-5 flex flex-col gap-3">
        <h1 className="text-xl font-extrabold text-gray-900 sm:text-2xl dark:text-white">{title}</h1>
        <p className="text-sm text-gray-500">{description}</p>
      </div>

      {step === 1 && (
        <Input
          control={forgetPasswordControl}
          name="email"
          maskType="email"
          label="آدرس ایمیل"
          radius="lg"
          direction="ltr"
          isRequired
        />
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <VerificationCodeInput
            control={forgetPasswordControl}
            name="verificationCode"
            label="کد تأیید"
            footer={
              !isFinished ? (
                <Typography
                  variant="body2"
                  className="text-center text-(--mui-palette-primary-main)"
                >
                  {minutesLeft}:{String(secondsLeft).padStart(2, "0")}
                </Typography>
              ) : (
                <Button
                  type="button"
                  variant="light"
                  onClick={() => resendCode(email, restart)}
                  isDisabled={isSendCodeByEmailPending}
                >
                  {isSendCodeByEmailPending && <CircularProgress size="sm" />}
                  دریافت مجدد کد
                </Button>
              )
            }
          />

          <Button type="button" variant="light" onClick={() => setStep(1)}>
            ویرایش آدرس ایمیل
          </Button>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-4">
          <Input
            control={forgetPasswordControl}
            name="password"
            label="رمز عبور جدید"
            radius="lg"
            type={showPassword ? "text" : "password"}
            direction="ltr"
            isRequired
            endContent={
              showPassword ? (
                <EyeOff
                  size={20}
                  className="cursor-pointer text-gray-400"
                  onClick={() => setShowPassword(false)}
                />
              ) : (
                <Eye
                  size={20}
                  className="cursor-pointer text-gray-400"
                  onClick={() => setShowPassword(true)}
                />
              )
            }
          />

          <Input
            control={forgetPasswordControl}
            name="confrimPassword"
            label="تکرار رمز عبور"
            radius="lg"
            type={showConfirmPassword ? "text" : "password"}
            direction="ltr"
            isRequired
            endContent={
              showConfirmPassword ? (
                <EyeOff
                  size={20}
                  className="cursor-pointer text-gray-400"
                  onClick={() => setShowConfirmPassword(false)}
                />
              ) : (
                <Eye
                  size={20}
                  className="cursor-pointer text-gray-400"
                  onClick={() => setShowConfirmPassword(true)}
                />
              )
            }
          />

          <Button type="button" variant="light" onClick={() => setStep(2)}>
            بازگشت به ورود کد تأیید
          </Button>
        </div>
      )}

      <Button type="submit" size="lg" className="rounded-xl!" isDisabled={isLoading}>
        {step === 1
          ? "ارسال کد تأیید"
          : step === 2
            ? "تأیید کد"
            : "تغییر رمز عبور"}
        {isLoading && <CircularProgress size="sm" />}
      </Button>

      <Button type="button" variant="light" onClick={handleBack}>
        بازگشت به صفحه ورود
      </Button>
    </form>
  );
}
