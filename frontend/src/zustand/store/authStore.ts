import { IUserInfo } from "@/features/auth/services/interface";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const UserRole = {
  ADMIN: "admin",
  OPERATOR: "operator",
  VIEWER: "viewer",
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

interface AuthState {
  accessToken: string | null;
  tokenType: string | null;
  user: IUserInfo | null;

  setAuthData: (data: {
    access_token: string;
    token_type: string;
    user: IUserInfo;
  }) => void;

  setAccessToken: (token: string) => void;
  setUser: (user: IUserInfo) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      tokenType: null,
      user: null,

      setAuthData: ({ access_token, token_type, user }) => {
        set({
          accessToken: access_token,
          tokenType: token_type,
          user,
        });
      },

      setAccessToken: (token) => {
        set({
          accessToken: token,
        });
      },

      setUser: (user) => {
        set({
          user,
        });
      },

      logout: () => {
        set({
          accessToken: null,
          tokenType: null,
          user: null,
        });
      },
    }),
    {
      name: "monitoring-user-data",
      storage: createJSONStorage(() => localStorage),

      partialize: (state) => ({
        accessToken: state.accessToken,
        tokenType: state.tokenType,
        user: state.user,
      }),
    },
  ),
);
