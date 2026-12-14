import { Control, FieldValues } from "react-hook-form";

export interface IForgetPasswordFormProps {
  forgetPasswordControl: Control<FieldValues>;
  forgetPasswordHandler: (
    event?: React.BaseSyntheticEvent,
  ) => Promise<void> | void;
  step: number;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  isLoading: boolean;
  isSendCodeByEmailPending: boolean;
  codeExpireMinute: number;
  resendCode: (email: string, onSuccess?: (minute: number) => void) => void;
}

export interface IAuthCardProps {
  mode: "login" | "forgot";
  onChangeMode: (mode: "login" | "forgot") => void;
}

export interface IForgotPasswordProps {
  onBack: () => void;
}
