import { useQuery } from "@tanstack/react-query";
import { getUserById, getUserRoles, getUsers } from "../api";

export const useUsersQuery = () =>
  useQuery({ queryKey: ["users"], queryFn: getUsers });

export const useUserQuery = (userId: number, enabled = true) =>
  useQuery({
    queryKey: ["users", userId],
    queryFn: () => getUserById(userId),
    enabled,
  });

export const useUserRolesQuery = (enabled = true) =>
  useQuery({
    queryKey: ["user-roles"],
    queryFn: getUserRoles,
    enabled,
  });

