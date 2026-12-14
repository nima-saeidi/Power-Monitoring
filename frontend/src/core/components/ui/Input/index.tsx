import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties } from "react";

import {
  Input as HeroUiInput,
  Textarea as HeroUiTextarea,
} from "@heroui/input";

import { useMaskito } from "@maskito/react";

import { Controller, type FieldValues } from "react-hook-form";

import {
  currencyMaskitoOptions,
  floatingNumberMaskitoOptions,
  mobileMaskitoOptions,
  nationalCodeMaskitoOptions,
  numberMaskitoOptions,
  percentMaskitoOptions,
  phoneNumberMaskitoOptions,
  timeMaskitoOptions,
  cardNumberMaskitoOptions,
  ipMaskitoOptions,
  portMaskitoOptions,
  voltageMaskitoOptions,
  currentMaskitoOptions,
  powerFactorMaskitoOptions,
  emailValidationRegex,
} from "./masks";

import type { IInputProps } from "./interface";

import { Clock, Eye, EyeOff, Percent } from "lucide-react";

import { assignRefs } from "../../../utils/common";

const Input = <TData extends FieldValues>({
  id,
  control,
  name,

  labelPlacement = "inside",

  description = "",
  className,
  classNames,

  placeholder = "",
  label = "",
  fontSize = "13px",
  value,
  onChange,

  radius = "md",
  size = "sm",
  variant = "bordered",

  maxLength,
  minLength,
  max,
  min,

  maxRows,
  minRows,

  exactLength,

  isDisabled = false,
  isReadOnly = false,
  isRequired = false,
  isClearable = false,

  focus = false,

  type = "text",
  kind = "input",

  maskType,

  autoComplete = "off",
  readOnly = false,

  color = "primary",
  labelColor = "white",

  endContent,
  startContent = null,

  direction = type === "password" ||
  (maskType &&
    [
      "currency",
      "weight",
      "time",
      "nationalCode",
      "mobile",
      "number",
      "floatingNumber",
      "phoneNumber",
      "percent",
      "ip",
      "port",
      "voltage",
      "current",
      "powerFactor",
    ].includes(maskType))
    ? "ltr"
    : "rtl",

  validate,
  onReady,
  onSideEffectChange,
  onKeyUp,
  onBlur,
  onFocus,
}: IInputProps<TData>) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const resolvedType = type === "password" && isPasswordVisible ? "text" : type;

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const validatorHandler = (value: string, values: TData) => {
    if (isRequired && !value) {
      return "فیلد اجباری";
    }

    if (value) {
      if (minLength && value.length < minLength) {
        return `حداقل ${minLength} حرف`;
      }

      if (exactLength && value.length !== exactLength) {
        return `دقیقا ${exactLength} رقم`;
      }

      if (min !== undefined && Number(value) < min) {
        return `باید بزرگتر از ${min} باشد`;
      }

      if (max !== undefined && Number(value) > max) {
        return `باید کوچکتر از ${max} باشد`;
      }
      if (maskType === "email" && !emailValidationRegex.test(value)) {
        return "ایمیل وارد شده معتبر نیست";
      }

      if (maskType === "ip") {
        const parts = value.split(".");

        if (parts.length !== 4) {
          return "فرمت IP صحیح نیست";
        }

        const valid = parts.every((part) => {
          if (!/^\d{1,3}$/.test(part)) {
            return false;
          }

          const number = Number(part);

          return number >= 0 && number <= 255;
        });

        if (!valid) {
          return "آدرس IP صحیح نیست";
        }
      }

      if (maskType === "port") {
        const port = Number(value);

        if (!/^\d{1,4}$/.test(value)) {
          return "پورت باید حداکثر ۴ رقم باشد";
        }

        if (port < 1 || port > 65535) {
          return "شماره پورت باید بین ۱ تا ۶۵۵۳۵ باشد";
        }
      }
    }

    if (validate) {
      return validate(value, values, inputRef.current || textareaRef.current);
    }

    return true;
  };

  useEffect(() => {
    if (inputRef.current) {
      onReady?.(inputRef.current);
    }
  }, [onReady]);

  useEffect(() => {
    if (focus && inputRef.current) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 300);

      return () => {
        clearTimeout(timer);
      };
    }
  }, [focus]);

  const ref = useMaskito({
    options:
      maskType === "cardNumber"
        ? cardNumberMaskitoOptions
        : maskType === "ip"
          ? ipMaskitoOptions
          : maskType === "port"
            ? portMaskitoOptions
            : maskType === "voltage"
              ? voltageMaskitoOptions
              : maskType === "current"
                ? currentMaskitoOptions
                : maskType === "powerFactor"
                  ? powerFactorMaskitoOptions
                  : maskType === "currency" || maskType === "weight"
                    ? currencyMaskitoOptions
                    : maskType === "time"
                      ? timeMaskitoOptions
                      : maskType === "nationalCode"
                        ? nationalCodeMaskitoOptions
                        : maskType === "mobile"
                          ? mobileMaskitoOptions
                          : maskType === "number"
                            ? numberMaskitoOptions
                            : maskType === "floatingNumber"
                              ? floatingNumberMaskitoOptions
                              : maskType === "phoneNumber"
                                ? phoneNumberMaskitoOptions
                                : maskType === "percent"
                                  ? percentMaskitoOptions
                                  : null,
  });

  const contentClassName =
    "text-secondary-400 transition-colors group-focus-within:text-primary group-focus-within:[&_*]:!text-primary";
  const inputFontSizeClass =
    fontSize !== undefined ? "[font-size:var(--input-font-size)]!" : "";
  const inputStyle:
    | (CSSProperties & { "--input-font-size": string })
    | undefined =
    fontSize !== undefined
      ? {
          "--input-font-size":
            typeof fontSize === "number" ? `${fontSize}px` : fontSize,
        }
      : undefined;
  const finalStartContent = startContent ? (
    <span className={contentClassName}>{startContent}</span>
  ) : null;
  const finalEndContent = (
    <span className={contentClassName}>
      {maskType === "time" && <Clock size={20} />}

      {maskType === "percent" && <Percent size={20} />}

      {maskType === "weight" && <span className="text-sm">کیلوگرم</span>}

      {type === "password" && (
        <button
          type="button"
          aria-label={
            isPasswordVisible ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"
          }
          title={isPasswordVisible ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setIsPasswordVisible((visible) => !visible)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
        >
          {isPasswordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      )}

      {endContent}
    </span>
  );

  const getClassNames = (
    invalid: boolean,
    currentValue: string | number = "",
  ) => {
    const borderedVariantClasses = {
      base: "shadow-none! relative!",
      inputWrapper: `relative! duration-500! transition-all! border-medium! border-secondary-200! hover:border-primary! focus-within:border-primary! shadow-none! ${
        invalid ? "focus-within:border-danger! hover:border-danger!" : ""
      }`,
      innerWrapper: "items-center!",
      input: `text-medium! px-1! placeholder:text-secondary! placeholder:text-sm! ${inputFontSizeClass}`,
      label: `transform! px-1! text-secondary! text-sm! pointer-events-none! rtl:right-3! rtl:left-auto! ${
        labelPlacement === "inside"
          ? `group-focus-within:text-primary! dark:bg-gray-900! dark:text-secondary-300! dark:group-focus-within:text-primary-200! bg-${labelColor ?? "white!"} ${
              placeholder || currentValue
                ? "absolute! -top-1! right-3! left-auto! z-20! -translate-y-1/2!"
                : "group-focus-within:absolute! group-focus-within:-top-1! group-focus-within:right-3! group-focus-within:left-auto! group-focus-within:z-20! group-focus-within:-translate-y-1/2!"
            }`
          : "text-secondary! group-focus-within:text-primary!"
      } ${invalid ? "group-focus-within:text-danger!" : ""}`,
      errorMessage: "text-danger!",
    };

    const otherVariantClasses = {
      base: "shadow-none! relative!",
      innerWrapper: variant !== "underlined" ? "items-center!" : "",
      inputWrapper: variant === "underlined" ? "border-b-medium" : "",
      input: `text-medium! px-1! placeholder:text-secondary! ${inputFontSizeClass}`,
      label:
        labelPlacement === "inside"
          ? "absolute! top-0! right-3! left-auto! z-20! -translate-y-1/2! transform! bg-white! px-1! text-primary! text-sm! pointer-events-none!"
          : "text-primary! dark:text-secondary-700!",
      errorMessage: "text-danger!",
    };

    return {
      ...(variant === "bordered"
        ? borderedVariantClasses
        : otherVariantClasses),
      ...classNames,
    };
  };

  const standaloneClassNames = getClassNames(false, value);

  if (!control || !name) {
    const commonProps = {
      id: id ?? undefined,
      readOnly: readOnly || isReadOnly,
      value: String(value ?? ""),
      onChange: onChange as
        | ((event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void)
        | undefined,
      autoComplete,
      placeholder,
      className,
      style: { direction, ...inputStyle },
      disabled: isDisabled,
      required: isRequired,
      minLength,
      maxLength,
      min,
      max,
      type: resolvedType,
    };

    if (kind === "textarea") {
      return (
        <HeroUiTextarea
          {...commonProps}
          ref={textareaRef}
          maxRows={maxRows}
          minRows={minRows}
          aria-label={label || `form-field`}
          classNames={standaloneClassNames}
          color={color}
          description={description}
          isClearable={isClearable}
          isDisabled={isReadOnly || isDisabled}
          isInvalid={false}
          isReadOnly={isReadOnly}
          isRequired={isRequired}
          label={label}
          labelPlacement={labelPlacement}
          radius={radius}
          size={size}
          startContent={finalStartContent}
          endContent={finalEndContent}
          style={inputStyle}
        />
      );
    }

    return (
      <HeroUiInput
        {...commonProps}
        ref={inputRef}
        aria-label={label || `form-field`}
        classNames={standaloneClassNames}
        color={color}
        description={description}
        endContent={finalEndContent}
        errorMessage={undefined}
        isClearable={isClearable}
        isDisabled={isReadOnly || isDisabled}
        isInvalid={false}
        isReadOnly={isReadOnly}
        isRequired={isRequired}
        label={label}
        labelPlacement={labelPlacement}
        maxLength={maxLength}
        minLength={minLength}
        min={min}
        max={max}
        placeholder={placeholder}
        radius={radius}
        size={size}
        startContent={finalStartContent}
        style={inputStyle}
        type={resolvedType}
        variant={variant}
      />
    );
  }

  return (
    <Controller
      name={name}
      control={control}
      rules={{
        validate: validatorHandler,
      }}
      render={({
        field: { onChange, value },
        fieldState: { invalid, error },
      }) => {
        const normalizedValue = String(value ?? "");
        const inputClassNames = getClassNames(invalid, value);

        if (kind === "textarea") {
          return (
            <HeroUiTextarea
              id={id ?? `textarea_${String(name)}`}
              ref={textareaRef}
              name={name}
              maxRows={maxRows}
              minRows={minRows}
              readOnly={readOnly}
              value={normalizedValue}
              autoComplete={autoComplete}
              aria-label={`form ${String(name)}`}
              className={
                variant === "bordered"
                  ? `bordered textarea ${className ?? ""}`
                  : className
              }
              classNames={
                variant === "bordered" ? inputClassNames : inputClassNames
              }
              color={color}
              description={description}
              errorMessage={error?.message}
              isClearable={isClearable}
              isDisabled={isReadOnly || isDisabled}
              isInvalid={invalid}
              isReadOnly={isReadOnly}
              isRequired={isRequired}
              label={label}
              labelPlacement={labelPlacement}
              minLength={minLength}
              maxLength={maxLength}
              min={min}
              max={max}
              placeholder={placeholder}
              radius={radius}
              size={size}
              startContent={finalStartContent}
              endContent={finalEndContent}
              style={{
                direction,
                ...inputStyle,
              }}
              variant={variant}
              onChange={(e) => {
                onChange(e.target.value);

                onSideEffectChange?.(e.target.value, e);
              }}
              onKeyUp={(e) => {
                onKeyUp?.(e.key, value, e);
              }}
              onBlur={onBlur}
            />
          );
        }

        return (
          <HeroUiInput
            id={id ?? `input_${String(name)}`}
            name={name}
            ref={assignRefs(ref, inputRef)}
            value={normalizedValue}
            type={resolvedType}
            inputMode={
              maskType === "email" ? "email" : maskType ? "numeric" : "text"
            }
            autoComplete={autoComplete}
            aria-label={`form ${String(name)}`}
            className={
              variant === "bordered" ? `bordered ${className ?? ""}` : className
            }
            classNames={
              variant === "bordered" ? inputClassNames : inputClassNames
            }
            color={color}
            description={description}
            errorMessage={error?.message}
            isClearable={isClearable}
            isDisabled={isReadOnly || isDisabled}
            isInvalid={invalid}
            isReadOnly={isReadOnly}
            isRequired={isRequired}
            label={label}
            labelPlacement={labelPlacement}
            minLength={minLength}
            maxLength={maxLength}
            min={min}
            max={max}
            placeholder={placeholder}
            radius={radius}
            size={size}
            startContent={finalStartContent}
            endContent={finalEndContent}
            style={{
              direction,
              ...inputStyle,
            }}
            variant={variant}
            onChange={(e) => {
              onChange(e.target.value);

              onSideEffectChange?.(e.target.value, e);
            }}
            onKeyUp={(e) => {
              onKeyUp?.(e.key, value, e);
            }}
            onBlur={onBlur}
            onFocus={onFocus}
          />
        );
      }}
    />
  );
};

Input.displayName = "Input";

export { Input };
export default Input;
