import { type JSX, useRef, useState } from "react";
import ReactSelect, {
  type ActionMeta,
  type GroupBase,
  type MenuListProps,
  type MultiValue,
  type OptionProps,
  type SelectInstance,
  type SingleValue,
  components as Components,
} from "react-select";
import { List } from "react-window";
import { Controller, type FieldValues } from "react-hook-form";
import { Search } from "lucide-react";

import type { ISelectProps } from "./interface";
import { Typography } from "../Typography";
import "./style.css";

const Select = <
  TData extends FieldValues,
  TOption extends { label?: string; value?: string | number },
>({
  id,
  ref,
  control,
  name,
  label,
  options = [],
  placeholder = "",
  isMultiple = false,
  isDisabled = false,
  autoFocus = false,
  isReadOnly = false,
  isRequired = false,
  isLoading = false,
  isClearable = false,
  isSearchable = true,
  direction = "rtl",
  fontSize =13,
  isDefaultOpen = false,
  virtualize = false,
  menuPlacement = "auto",
  backspaceRemovesValue = false,
  className = "",
  containerClassName = "",
  classNames,
  components,
  startContent,
  endContent,
  getOptionLabel = (option) => option?.label ?? String(option?.value ?? ""),
  getOptionValue = (option) => String(option?.value ?? ""),
  validate,
  isOptionDisabled,
  onSideEffectChange,
  formatOptionLabel,
  value: standaloneValue,
  onChange: standaloneOnChange,
}: ISelectProps<TData, TOption>): JSX.Element => {
  const selectRef = useRef<SelectInstance<TOption> | null>(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const contentClassName =
    "text-secondary-400 transition-colors group-focus-within:text-primary group-focus-within:[&_*]:!text-primary";
  const selectFontSize =
    fontSize === undefined
      ? undefined
      : typeof fontSize === "number"
        ? `${fontSize}px`
        : fontSize;

  const selectStyles = {
    ...(selectFontSize
      ? {
        control: (base: object) => ({ ...base, fontSize: selectFontSize }),
        input: (base: object) => ({ ...base, fontSize: selectFontSize }),
        menu: (base: object) => ({ ...base, fontSize: selectFontSize }),
        menuPortal: (base: object) => ({ ...base, fontSize: selectFontSize }),
        multiValue: (base: object) => ({ ...base, fontSize: selectFontSize }),
        multiValueLabel: (base: object) => ({
          ...base,
          fontSize: selectFontSize,
        }),
        option: (base: object) => ({ ...base, fontSize: selectFontSize }),
        placeholder: (base: object) => ({
          ...base,
          fontSize: selectFontSize,
        }),
        singleValue: (base: object) => ({
          ...base,
          fontSize: selectFontSize,
        }),
        valueContainer: (base: object) => ({
          ...base,
          fontSize: selectFontSize,
        }),
        }
      : {}),
    menuPortal: (base: object) => ({ ...base, zIndex: 99999 }),
    menu: (base: object) => ({ ...base, zIndex: 99999 }),
  };

  const MenuList = <
    Option,
    IsMulti extends boolean,
    Group extends GroupBase<Option>,
  >(
    props: MenuListProps<Option, IsMulti, Group>,
  ) => {
    const { maxHeight, children } = props;
    return Array.isArray(children) ? (
      <List
        overscanCount={30}
        rowCount={children.length}
        rowHeight={40}
        rowProps={{}}
        rowComponent={({ index, style }) => {
          const child = children[index];
          return (
            <div
              style={{ ...style, padding: "0 5px" }}
              key={child?.props?.data?.value}
            >
              {child}
            </div>
          );
        }}
        style={{ maxHeight, minHeight: 100 }}
      />
    ) : (
      <div>{children}</div>
    );
  };

  const Option = <OptionType, IsMulti extends boolean = false>(
    props: OptionProps<OptionType, IsMulti>,
  ) => {
    const { children, innerProps, ...rest } = props;
    const { onMouseMove, onMouseOver, ...cleanedInnerProps } = innerProps;
    void onMouseMove;
    void onMouseOver;
    return (
      <Components.Option
        className="heroui-select__option"
        {...rest}
        innerProps={cleanedInnerProps}
      >
        {children}
      </Components.Option>
    );
  };

  const selectComponents = { ...components };
  if (virtualize) {
    selectComponents.MenuList = MenuList;
    selectComponents.Option = Option;
  }

  const isSelectDisabled = isDisabled || isReadOnly || isLoading;

  const renderSelect = (
    fieldName: string | undefined,
    fieldValue:
      | TOption
      | MultiValue<TOption>
      | SingleValue<TOption>
      | null
      | undefined,
    fieldOnChange: (value: unknown) => void,
    invalid = false,
    errorMessage?: string,
  ) => (
    <div
      className={`flex flex-col ${containerClassName} ${isSelectDisabled ? "pointer-events-none opacity-50" : ""}`}
    >
      <div
        className={`
          w-full flex items-center justify-between border-medium border-secondary-200 rounded-medium px-3
          text-secondary-200 cursor-pointer! relative group hover:border-primary focus-within:border-primary
          transition-all duration-500 ${invalid ? "focus-within:border-danger! hover:border-danger!" : ""}
          ${isMultiple ? "h-fit" : "h-12"}
        `}
      >
        {startContent && (
          <div
            className={`flex shrink-0 items-center pe-2 ${contentClassName}`}
          >
            {startContent}
          </div>
        )}

        <div className="flex flex-1 min-w-0 flex-col">
          {label && (
            <label
              id={`heroui-select__id-${id ?? fieldName ?? "standalone"}`}
              data-slot="label"
              data-select-label
              className={`
                text-small! text-secondary absolute top-1/2 transition-all duration-200 -translate-y-1/2!
                group-focus-within:top-0! group-focus-within:scale-85! group-focus-within:bg-background
                bg-background group-focus-within:translate-x-3 p-1 group-focus-within:text-primary
                dark:group-focus-within:text-primary-200
                ${fieldValue ? "scale-85! translate-x-3! top-0! text-primary! dark:text-primary-200!" : ""}
                ${invalid ? "group-focus-within:text-danger!" : ""}
              `}
            >
              {isRequired ? (
                <>
                  {label}
                  <span className="text-danger"> *</span>
                </>
              ) : (
                label
              )}
            </label>
          )}

          <ReactSelect
            id={id}
            name={fieldName}
            ref={ref ?? selectRef}
            options={options}
            value={fieldValue as any}
            getOptionLabel={getOptionLabel}
            getOptionValue={getOptionValue}
            formatOptionLabel={formatOptionLabel}
            menuPortalTarget={document.body}
            menuPosition="fixed"
            menuPlacement={menuPlacement}
            maxMenuHeight={250}
            backspaceRemovesValue={backspaceRemovesValue}
            placeholder={
              isSearchFocused && isSearchable ? "جستجو کنید" : placeholder
            }
            defaultMenuIsOpen={isDefaultOpen}
            blurInputOnSelect={false}
            openMenuOnFocus
            isRtl={direction === "rtl"}
            isSearchable={isSearchable}
            isClearable={isClearable}
            isDisabled={isSelectDisabled}
            isLoading={isLoading}
            isMulti={isMultiple}
            required={isRequired}
            autoFocus={autoFocus}
            closeMenuOnSelect={!isMultiple}
            classNamePrefix="heroui-select"
            className={`w-full mousetrap h-full text-small ${invalid ? "error" : ""} ${className}`}
            styles={selectStyles}
            noOptionsMessage={() => "موردی پیدا نشد"}
            loadingMessage={() => "در حال دریافت"}
            classNames={{
              control: () =>
                "border-none! cursor-pointer! shadow-none! bg-transparent! ring-0! text-small! py-1!",
              menu: () => "-start-0",
              valueContainer: () => "p-0!",
              ...classNames,
            }}
            components={selectComponents}
            isOptionDisabled={isOptionDisabled}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            onMenuOpen={() => {
              setTimeout(() => {
                const selectedEl = document.getElementsByClassName(
                  "heroui-select__option--is-selected",
                )[0];
                if (selectedEl && !isMultiple)
                  selectedEl.scrollIntoView({ behavior: "instant" });
              }, 100);
            }}
            onChange={(
              newValue: MultiValue<TOption> | SingleValue<TOption>,
              actionMeta: ActionMeta<TOption>,
            ) => {
              fieldOnChange(newValue);
              onSideEffectChange?.(newValue, actionMeta);
              standaloneOnChange?.(newValue, actionMeta);
            }}
          />
        </div>

        {(isSearchable || endContent) && (
          <div
            className={`flex shrink-0 items-center gap-2 ps-2 ${contentClassName}`}
          >
            {isSearchable && (
              <button
                type="button"
                aria-label="جستجو"
                className={`flex shrink-0 cursor-pointer items-center transition-colors ${
                  isSearchFocused ? "text-primary" : "text-secondary-400"
                }`}
                onMouseDown={(event) => {
                  event.preventDefault();
                  selectRef.current?.focus();
                  selectRef.current?.openMenu("first");
                }}
              >
                <Search size={18} aria-hidden="true" />
              </button>
            )}
            {endContent}
          </div>
        )}
      </div>

      {invalid && errorMessage && (
        <Typography size="xs" className="p-1 text-danger!">
          {errorMessage}
        </Typography>
      )}
    </div>
  );

  if (!control || !name) {
    return renderSelect(id, standaloneValue, () => undefined, false);
  }

  return (
    <Controller
      name={name}
      control={control}
      rules={{
        validate: (value, formValues) => {
          if (isRequired && (!value || Object.keys(value).length === 0))
            return "فیلد اجباری";
          if (validate) return validate(value, formValues);
          return true;
        },
      }}
      render={({
        field: { name: fieldName, onChange, value },
        fieldState: { invalid, error },
      }) => renderSelect(fieldName, value, onChange, invalid, error?.message)}
    />
  );
};

Select.displayName = "Select";

export { Select };
