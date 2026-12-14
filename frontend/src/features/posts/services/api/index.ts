import { http } from "@/core/lib/http";
import { API_ROUTES } from "@/core/routes/apiRoutes";
import {
  ICreateUpdatePostDto,
  IUpdatePostDto,
  TGetPostsResult,
} from "../interface";

export const getPostsList = async () => {
  const { data } = await http.get<TGetPostsResult[]>(API_ROUTES.posts.main);
  return data;
};

export const getPostById = async (postId: number) => {
  const { data } = await http.get<TGetPostsResult>(
    API_ROUTES.posts.item(postId),
  );
  return data;
};

export const createPost = async (dto: ICreateUpdatePostDto | any) => {
  const { data } = await http.post(API_ROUTES.posts.main, dto);
  return data;
};

export const updatePost = async ({ postId, dto }: IUpdatePostDto | any) => {
  const { data } = await http.put(API_ROUTES.posts.item(postId), dto);
  return data;
};

export const deletePost = async (postId: number) => {
  const { data } = await http.delete(API_ROUTES.posts.item(postId));
  return data;
};

export const uploadPostExelFile = async (file: File) => {
  const formData = new FormData();

  formData.append("file", file);

  console.log("FILE:", file);
  console.log("FORM DATA:", [...formData.entries()]);

  const response = await http.post(API_ROUTES.feeders.importExel, formData);

  return response.data;
};

export const getPostTemplateFile = async () => {
  const response = await http.get(API_ROUTES.feeders.downLoadTemplate, {
    responseType: "blob",
  });

  return response.data;
};

export const getPostFeedersList = async (postId?: number) => {
  const { data } = await http.get(API_ROUTES.feeders.main, { params: { post_id: postId } });
  return data;
};

export const getPostFeedersById = async (feederId: number) => {
  const { data } = await http.get(API_ROUTES.feeders.item(feederId));
  return data;
};

export const createPostFeeder = async (dto: ICreateUpdatePostDto | any) => {
  const { data } = await http.post(API_ROUTES.feeders.main, dto);
  return data;
};

export const updatePostFeeder = async ({ postId, dto }: IUpdatePostDto | any) => {
  const { data } = await http.put(API_ROUTES.feeders.item(postId), dto);
  return data;
};

export const deletePostFeeder = async (postId: number) => {
  const { data } = await http.delete(API_ROUTES.feeders.item(postId));
  return data;
};
