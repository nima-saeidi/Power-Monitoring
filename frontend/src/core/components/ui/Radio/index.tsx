import {
  RadioGroup as HeroUiRadioGroup,
  Radio as HeroUiRadio,
} from "@heroui/radio"
import { Controller, type FieldValues } from "react-hook-form"
import type { IRadioProps } from "./interface"

function Radio<TData extends FieldValues>({
  control,
  name,
  options = [],
  color = "primary",
  size = "md",
  isDisabled,
  groupLabel,
  classNames,
  value: standaloneValue,
  onValueChange: standaloneOnValueChange,
}: IRadioProps<TData>) {
  const renderRadioGroup = (value?: string, onValueChange?: (value: string) => void) => (
    <HeroUiRadioGroup
      label={groupLabel}
      value={value}
      defaultValue={value}
      color={color}
      isDisabled={isDisabled}
      classNames={classNames}
      onValueChange={onValueChange}
    >
      {options?.map((option) => (
        <HeroUiRadio
          key={option.value}
          value={option.value as string}
          size={size}
          classNames={{
            labelWrapper: "ms-2",
            wrapper: `border border-secondary-200 group-data-[hover-unselected=true]:bg-secondary-100 ${
              classNames?.wrapper ?? ""
            }`,
          }}
        >
          {option.label}
        </HeroUiRadio>
      ))}
    </HeroUiRadioGroup>
  );

  if (!control || !name) {
    return renderRadioGroup(standaloneValue, standaloneOnValueChange);
  }

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange } }) => {
        return renderRadioGroup(value, onChange);
      }}
    />
  )
}

export { Radio }
