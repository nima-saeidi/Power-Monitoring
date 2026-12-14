import { Control } from "react-hook-form";
import { ILinkCreateUpdateForm } from "../../hooks/interface";
import { TGetPostsResult } from "@/features/posts/services/interface";

export interface ICreateLinkProps {
  mode?: "create" | "edit";
  linkId?: number;
  onSuccess?: () => void;
}

export interface ILinkStepsProps {
  control: Control<ILinkCreateUpdateForm>;
  postList?: TGetPostsResult[];
  isPostListLoading?: boolean;
}

