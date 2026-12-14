import { UserRole } from "@/zustand/store/authStore";
import type { ReactNode } from "react";

export interface ProtectedRouteProps {
  children: ReactNode;
  roles?: UserRole[];
}
