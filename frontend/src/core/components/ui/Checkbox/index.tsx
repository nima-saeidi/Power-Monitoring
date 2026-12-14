import { Checkbox as HeroUiCheckbox } from "@heroui/checkbox"
import { Controller, type FieldValues } from "react-hook-form"
import type { ICheckBoxProps, IControlledCheckBoxProps } from "./interface"
import { Typography } from "../Typography"

const ControlledCheckbox = <TData extends FieldValues>({
  control,
  name,
  children,
  disableAnimation = false,
  color = "primary",
  isDisabled = false,
  isReadOnly = false,
  isRequired = false,
  lineThrough = false,
  radius,
  size = "md",
  classNames,
  onValueChange,
}: IControlledCheckBoxProps<TData>) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({
        fieldState: { invalid, error },
        field: { value, onChange },
      }) => {
        return (
          <div className='flex flex-col'>
            <HeroUiCheckbox
              name={name}
              isSelected={value}
              size={size}
              color={color}
              radius={radius}
              lineThrough={lineThrough}
              isRequired={isRequired}
              isReadOnly={isReadOnly}
              isDisabled={isDisabled}
              isInvalid={invalid}
              disableAnimation={disableAnimation}
              classNames={{
                ...classNames,
                wrapper: `border border-secondary-200 group-data-[hover=true]:before:bg-secondary-100! ${
                  classNames?.wrapper ?? ""
                }`,
              }}
              onValueChange={onValueChange}
              // eslint-disable-next-line
              onChange={({ target }: any) => {
                onChange(target?.checked)
              }}
            >
              {children}
            </HeroUiCheckbox>
            {error?.message ? (
              <Typography size='xs' className='text-danger! p-1'>
                {error?.message}
              </Typography>
            ) : null}
          </div>
        )
      }}
    />
  )
}

const Checkbox = ({
  name,
  isChecked,
  children,
  disableAnimation = false,
  color = "primary",
  isDisabled = false,
  isReadOnly = false,
  isRequired = false,
  lineThrough = false,
  isInvalid = false,
  errorMessage,
  radius,
  size = "md",
  classNames,
  onValueChange,
  onChange,
}: ICheckBoxProps) => {
  return (
    <div className='flex flex-col'>
      <HeroUiCheckbox
        name={name}
        isSelected={isChecked}
        size={size}
        color={color}
        radius={radius}
        lineThrough={lineThrough}
        isRequired={isRequired}
        isReadOnly={isReadOnly}
        isDisabled={isDisabled}
        isInvalid={isInvalid}
        disableAnimation={disableAnimation}
        classNames={{
          ...classNames,
          wrapper: `border border-secondary-200 group-data-[hover=true]:before:bg-secondary-100! ${
            classNames?.wrapper ?? ""
          }`,
        }}
        onValueChange={onValueChange}
        onChange={({ target }: any) => {
          onChange(target?.checked)
        }}
      >
        {children}
      </HeroUiCheckbox>
      {errorMessage ? (
        <Typography size='xs' className='text-danger! p-1'>
          {errorMessage}
        </Typography>
      ) : null}
    </div>
  )
}

Checkbox.displayName = "Checkbox"
ControlledCheckbox.displayName = "ControlledCheckbox"

export { ControlledCheckbox, Checkbox }
