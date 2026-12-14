import {
  Control,
  FieldErrors,
  UseFormRegister,
  UseFormWatch,
} from "react-hook-form";
import {
  ICustomPostField,
  IPostCreateUpdateForm,
  IPostFeeder,
} from "../../hooks/useCreateUpdatePost.ts/interface";
import { TGetLocationFlatResult } from "@/features/campuses/services/interface";

export interface IPostBasicInfoProps {
  control: Control<IPostCreateUpdateForm>;
  customFields: ICustomPostField[];
  addCustomField: () => void;
  removeCustomField: (index: number) => void;
  compusList?: TGetLocationFlatResult[];
  isCompusFetching: boolean;
}

export interface IPostFeadersProps {
  control: Control<IPostCreateUpdateForm>;
  feederFields: IPostFeeder[];
  addFeeder: () => void;
  removeFeeder: (index: number) => void;
  watch: UseFormWatch<IPostCreateUpdateForm>;
}
