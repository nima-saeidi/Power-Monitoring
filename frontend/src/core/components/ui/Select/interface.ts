import type { ReactNode, Ref } from "react";
import type {
  ActionMeta,
  ClassNamesConfig,
  GroupBase,
  MenuPlacement,
  MultiValue,
  SelectComponentsConfig,
  SingleValue,
} from "react-select";
import type { Control, FieldValues, Path, PathValue } from "react-hook-form";
import type { direction } from "@/core/types/types";
import Select from "react-select/base";

export interface ISelectProps<
  TData extends FieldValues,
  TOption extends { label?: string; value?: string | number } = ISelectOption,
> {
  id?: string;
  ref?: Ref<Select<TOption, boolean, GroupBase<TOption>>>;
  control?: Control<TData>;
  name?: Path<TData>;
  isDisabled?: boolean;
  isRequired?: boolean;
  isDefaultOpen?: boolean;
  autoFocus?: boolean;
  isReadOnly?: boolean;
  isClearable?: boolean;
  isLoading?: boolean;
  isMultiple?: boolean;
  searchMinimumOptionCount?: number;
  isSearchable?: boolean;
  label?: string;
  fontSize?: string | number;
  endIcon?: ReactNode;
  placeholder?: string;
  options?: TOption[];
  direction?: direction;
  menuPlacement?: MenuPlacement | undefined;
  className?: string;
  containerClassName?: string;
  backspaceRemovesValue?: boolean;
  classNames?: ClassNamesConfig<TOption, boolean, GroupBase<TOption>>;
  components?: SelectComponentsConfig<TOption, boolean, GroupBase<TOption>>;
  virtualize?: boolean;
  getOptionLabel?: (option: TOption) => string;
  getOptionValue?: (option: TOption) => string;
  validate?: (
    value: PathValue<TData, Path<TData>>,
    values: TData,
  ) => string | boolean;
  isOptionDisabled?: (option: TOption) => boolean;
  onSideEffectChange?: (
    newValue: MultiValue<TOption> | SingleValue<TOption>,
    actionMeta?: ActionMeta<TOption>,
  ) => void;
  formatOptionLabel?: (option: TOption) => ReactNode;
  startContent?: ReactNode;
  endContent?: ReactNode;
  value?: TOption | TOption[] | null;
  onChange?: (
    newValue: MultiValue<TOption> | SingleValue<TOption>,
    actionMeta?: ActionMeta<TOption>,
  ) => void;
}

export interface ISelectOption {
  label: string;
  value: string | number;
  tags?: string[];
}
