import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { ISignInForm } from "./interface";
import { useSigninMutation } from "../services/mutation";
import { Routes } from "@/core/routes/appRoutes";
import { useAuthStore } from "@/zustand/store/authStore";

export const useSignIn = () => {
  const navigate = useNavigate();

  const { control, handleSubmit } = useForm<ISignInForm>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { mutate: signInMutate, isPending: isSignInPending } =
    useSigninMutation();

  const setAuthData = useAuthStore((state) => state.setAuthData);

  const handleSignIn = (values: ISignInForm) => {
    signInMutate(values, {
      onSuccess: (data) => {
        setAuthData({
          access_token: data.access_token,
          token_type: data.token_type,
          user: data.user,
        });

        navigate(Routes.MAIN);
      },
    });
  };

  return {
    signInControl: control,
    handleSignIn: handleSubmit(handleSignIn),
    isSignInPending,
  };
};
