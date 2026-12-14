import { useRef, useState } from "react"
import { useMaskito } from "@maskito/react"
import type { MaskitoOptions } from "@maskito/core"
import { maskitoWithPlaceholder } from "@maskito/kit"
import ReactDatePicker from "react-multi-date-picker"
import "react-multi-date-picker/styles/backgrounds/bg-dark.css"
import { type FieldValues, Controller } from "react-hook-form"
import weekends from "react-multi-date-picker/plugins/highlight_weekends"
import persian from "react-date-object/calendars/persian"
import persian_fa from "react-date-object/locales/persian_fa"
import DateObject from "react-date-object"
import type { IDatePickerProps } from "./interface"
import { DatePickerButton, DatePickerHeader } from "./components"
import { Button, Input, Tooltip } from ".."
import { DateTool, isJalaliDateValid } from "@/core/utils/date"
import { assignRefs, toEnDigit } from "@/core/utils/common"
import "./style.css"
import { useTheme } from "next-themes"
import { Calendar, X } from "lucide-react"

type DatePickerType = typeof ReactDatePicker

const DatePicker = <TData extends FieldValues>({
  control,
  name,
  format = "YYYY/MM/DD",
  className,
  minDate,
  maxDate,
  zIndex,
  buttons,
  isDisabled,
  isRequired,
  shadow,
  fullYear,
  displayWeekNumbers,
  weekNumber,
  weekPicker,
  style,
  inputClass,
  title,
  label,
  render,
  hideOnScroll,
  portal,
  calendarPosition,
  numberOfMonths = 1,
  validate,
}: IDatePickerProps<TData>) => {
  const weekDays = ["ش", "ی", "د", "س", "چ", "پ", "ج"]
  const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]
  const [selectedDate, setSelectedDate] = useState<DateObject>()
  const datePickerRef = useRef<DatePickerType | null>(null)

  const handleCorrectDate = (index: number, value: string) => {
    const valueInArray = value.split("")
    const valueInNumberArray = valueInArray.map(Number)
    const numberOfDaysInMonth = DateTool(value.slice(0, 7), "jYYYY/jMM")
      .endOf("jMonth")
      .jDate()

    const replaceIfGreaterThan = (position: number, limit: number) => {
      if (valueInNumberArray[position] > limit) {
        valueInArray[position] = "_"
      }
    }

    const replaceIfInvalidDay = () => {
      if (valueInNumberArray[5] === 0 && valueInNumberArray[6] === 0) {
        valueInArray[6] = "_"
      } else if (valueInNumberArray[5] === 1 && valueInNumberArray[6] > 2) {
        valueInArray[6] = "_"
      }
    }

    const replaceIfInvalidDate = () => {
      if (
        valueInNumberArray[8] > 3 ||
        (numberOfDaysInMonth < 30 && valueInNumberArray[8] === 3)
      ) {
        valueInArray[8] = "_"
      } else if (
        Number(valueInArray[8] + valueInArray[9]) > numberOfDaysInMonth
      ) {
        valueInArray[9] = "_"
      }
    }
    switch (index) {
      case 1:
        replaceIfGreaterThan(0, 1)
        break
      case 2:
        replaceIfGreaterThan(1, 4)
        break
      case 6:
        replaceIfGreaterThan(5, 1)
        break
      case 7:
        replaceIfInvalidDay()
        break
      case 9:
        replaceIfInvalidDate()
        break
      case 10:
        replaceIfInvalidDate()
        break
    }
    return valueInArray.join("")
  }

  const maskOptions: MaskitoOptions = {
    ...maskitoWithPlaceholder("____/__/__"),
    mask: Array.from("yyyy/mm/dd".split("/").join("/")).map((char) =>
      char === "/" ? char : /\d/
    ),
    overwriteMode: "replace",
    preprocessors: [
      ({ elementState, data }) => {
        const { value, selection } = elementState

        return {
          elementState: {
            selection,
            value: handleCorrectDate(selection[0], value).replace(".", ","),
          },
          data: data.replace(".", ","),
        }
      },
    ],
  }

  const validator = (value: string, values: TData) => {
    if (isRequired && !value) {
      return "فیلد اجباری"
    }

    if (value && (value.includes("_") || !isJalaliDateValid({ date: value }))) {
      return "تاریخ نامعتبر"
    }

    if (validate) {
      return validate(value, values)
    }

    return true
  }

  const dateMaskitoRef = useMaskito({
    options: maskOptions,
  })

  const { resolvedTheme } = useTheme()

  return (
    <Controller
      name={name}
      control={control}
      rules={{
        validate: validator,
      }}
      render={({ field: { value, onChange } }) => {
        return (
          <div style={{ direction: "rtl" }}>
            <ReactDatePicker
              className={`${
                resolvedTheme == "dark" ? "bg-dark" : null
              } ${className}`}
              // @ts-expect-error this part is set intentionally it is used apply multiple refs
              ref={assignRefs(dateMaskitoRef, datePickerRef)}
              onClose={() => true}
              // eslint-disable-next-line
              mapDays={({ date, selectedDate, isSameDate, today }: any) => {
                const props = { style: {} }
                if (isSameDate(date, today))
                  props.style = { backgroundColor: "#8193b8" }
                if (isSameDate(date, selectedDate))
                  props.style = {
                    color: "white",
                    backgroundColor: "#4a6193",
                    fontWeight: "bold",
                  }

                return props
              }}
              portal={portal}
              calendar={persian}
              locale={persian_fa}
              digits={digits}
              plugins={[
                weekends(),
                <DatePickerHeader
                  position='top'
                  // @ts-expect-error intentional
                  onClose={() => datePickerRef.current?.closeCalendar()}
                  selectedDate={selectedDate}
                />,
              ]}
              minDate={minDate}
              maxDate={maxDate}
              zIndex={zIndex}
              buttons={buttons}
              format={format}
              value={value}
              onOpenPickNewDate={false}
              calendarPosition={
                calendarPosition ? calendarPosition : "bottom-center"
              }
              // eslint-disable-next-line
              onChange={(date: any) => {
                const dateObj =
                  date instanceof DateObject ? date : new DateObject(date)
                const formattedDate = dateObj.format(format)
                setSelectedDate(date)
                onChange(formattedDate)
              }}
              weekDays={weekDays}
              renderButton={<DatePickerButton />}
              disabled={isDisabled}
              shadow={shadow}
              fullYear={fullYear}
              displayWeekNumbers={displayWeekNumbers}
              weekNumber={weekNumber}
              weekPicker={weekPicker}
              style={style}
              inputClass={inputClass}
              title={title}
              hideOnScroll={hideOnScroll}
              numberOfMonths={numberOfMonths}
              render={(value, openCalendar) =>
                render ? (
                  render(value, openCalendar)
                ) : (
                  <Input
                    endContent={
                      <div
                        onClick={openCalendar}
                        className='cursor-pointer hover:bg-secondary-100 rounded-md p-1.5 transition-all duration-200 ms-2'
                      >
                        <Calendar />
                      </div>
                    }
                    startContent={
                      (value || value === "____/__/__") && (
                        <Tooltip content='حذف تاریخ' placement='top'>
                          <div
                            className='p-1 flex items-center justify-center hover:bg-secondary-100 cursor-pointer rounded-full'
                            onClick={() => onChange(null)}
                          >
                            <X size={16} />
                          </div>
                        </Tooltip>
                      )
                    }
                    control={control}
                    name={name}
                    label={label}
                    validate={validator}
                    direction='ltr'
                    isRequired={isRequired}
                    onBlur={() => {
                      const date = new DateObject({
                        date: value,
                        calendar: persian,
                        locale: persian_fa,
                      })
                      setSelectedDate(date)
                    }}
                  />
                )
              }
            >
              <div className='DatePicker-Footer'>
                <Button
                  onClick={() => {
                    const today = new DateObject({
                      calendar: persian,
                      locale: persian_fa,
                      date: Date.now(),
                    })
                    const formattedDate = today.format(format)
                    setSelectedDate(today)
                    onChange(toEnDigit(formattedDate))
                    // @ts-expect-error intentional
                    datePickerRef.current?.closeCalendar()
                  }}
                  className='h-8! w-full'
                >
                  برو به امروز
                </Button>
              </div>
            </ReactDatePicker>
          </div>
        )
      }}
    />
  )
}

export { DatePicker }
