import { http } from "@/core/lib/http";
import { API_ROUTES } from "@/core/routes/apiRoutes";
import type { TGetPostsResult } from "@/features/posts/services/interface";

export const getPosts = async (): Promise<Array<Partial<TGetPostsResult>>> => {
  const { data } = await http.get<unknown>(API_ROUTES.posts.main);

  if (!Array.isArray(data)) {
    return [];
  }

  return data.filter(
    (item): item is Partial<TGetPostsResult> =>
      Boolean(item) && typeof item === "object",
  );
};

