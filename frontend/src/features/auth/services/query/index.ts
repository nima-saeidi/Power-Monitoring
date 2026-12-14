import { useQuery } from "@tanstack/react-query";
import { getCurrentProfile } from "../api";

export const useCurrentProfileQuery = () =>
  useQuery({
    queryKey: ["current-profile"],
    queryFn: getCurrentProfile,
  });
