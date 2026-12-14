import { Button, Input } from "@/core/components/ui";
import { CircularProgress } from "@heroui/progress";
import { useSignIn } from "../../hooks/useSignIn";

interface ISignInFormProps {
  onForgotPassword: () => void;
}

export default function SignInForm({ onForgotPassword }: ISignInFormProps) {
  const {
    signInControl,
    isSignInPending,
    handleSignIn,
  } = useSignIn();

  return (
    <form
      onSubmit={handleSignIn}
      className="relative z-10 w-full max-w-xl flex flex-col gap-6"
      dir="rtl"
    >
      <div className="flex flex-col gap-2 ">
        <h1 className="text-xl font-extrabold text-gray-900 sm:text-2xl dark:text-white">ورود به سامانه</h1>

        <p className="text-sm text-gray-500">
          برای ورود اطلاعات حساب کاربری خود را وارد کنید
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <Input
          control={signInControl}
          name="email"
          label="ایمیل"
          maskType="email"
          direction="ltr"
          isRequired
        />

        <Input
          control={signInControl}
          name="password"
          label="رمز عبور"
          type="password"
          direction="ltr"
          isRequired
        />
      </div>
      <div className="flex flex-col gap-2">
        <Button
          type="submit"
          size="lg"
          className="rounded-xl!"
          isDisabled={isSignInPending}
        >
          ورود
          {isSignInPending && <CircularProgress size="sm" />}
        </Button>

        <Button
          variant="light"
          className="px-0 opacity-70"
          onClick={onForgotPassword}
        >
          رمز خود را فراموش کرده‌ام!
        </Button>
      </div>
    </form>
  );
}
