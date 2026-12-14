import moment from "moment-jalaali"

moment.loadPersian()

export const getPersianDayOfweek = (date: string) => {
  if ([null, undefined, "", "null"].includes(date?.trim())) return null
  const persianWeekDaysArray = [
    "یکشنبه",
    "دوشنبه",
    "سه شنبه",
    "چهارشنبه",
    "پنجشنبه",
    "جمعه",
    "شنبه",
  ]

  return persianWeekDaysArray[moment(date).weekday()]
}

export const gregorianDateToJalaliDate = ({
  date,
  inputDateFormat = "YYYY-MM-DD",
  outputDateFormat = "jYYYY/jMM/jDD",
}: {
  date: string
  inputDateFormat?: string
  outputDateFormat?: string
}) => {
  if ([null, undefined, "", "null"].includes(date?.trim())) return null
  return moment(date, inputDateFormat).format(outputDateFormat)
}

export const gregorianDateTimeToJalaliDateTime = ({
  dateTime,
  inputDateTimeFormat = "YYYY-MM-DDTHH:mm",
  outputDateTimeFormat = "jYYYY/jMM/jDD - HH:mm:ss",
}: {
  dateTime: string
  inputDateTimeFormat?: string
  outputDateTimeFormat?: string
}) => {
  if ([null, undefined, "", "null"].includes(dateTime?.trim())) return null
  return moment(dateTime, inputDateTimeFormat).format(outputDateTimeFormat)
}

export const jalaliDateToGregorianDate = ({
  date,
  inputDateFormat = "jYYYY/jMM/jDD",
  outputDateFormat = "YYYY-MM-DD",
}: {
  date: string
  inputDateFormat?: string
  outputDateFormat?: string
}) => {
  if ([null, undefined, "", "null"].includes(date?.trim())) return null
  return isJalaliDateValid({ date: date, inputDateFormat })
    ? moment(date, inputDateFormat).format(outputDateFormat)
    : ""
}

export const jalaliDateTimeToGregorianDateTime = ({
  dateTime,
  inputDateTimeFormat = "jYYYY/jMM/jDD HH:mm",
  outputDateTimeFormat = "YYYY-MM-DDTHH:mm:ss",
}: {
  dateTime: string
  inputDateTimeFormat?: string
  outputDateTimeFormat?: string
}) => {
  if ([null, undefined, "", "null"].includes(dateTime?.trim())) return null
  return moment(dateTime, inputDateTimeFormat).format(outputDateTimeFormat)
}

export const getCurrentDate = (outputDateFormat?: string) => {
  return moment().format(outputDateFormat ?? "jYYYY/jMM/jDD")
}

export const getCurrentDateTime = (outputDateTimeFormat?: string) => {
  return moment().format(outputDateTimeFormat ?? "jYYYY/jMM/jDD - HH:mm")
}

export const getStartOfJalaliMonth = ({
  date,
  outputDateFormat = "jYYYY/jMM/jDD",
}: {
  date: string
  outputDateFormat?: string
}) => {
  if ([null, undefined, "", "null"].includes(date?.trim())) return null
  return moment(date).startOf("jMonth").format(outputDateFormat)
}

export const getStartOfJalaliYear = (outputDateFormat?: string) => {
  return moment()
    .startOf("jYear")
    .format(outputDateFormat ?? "jYYYY/jMM/jDD")
}

export const getCurrentTime = (outputTimeFormat?: string) => {
  return moment().format(outputTimeFormat ?? "HH:mm")
}

export const getTimeFromTimeString = ({
  timeString,
  inputTimeStringFormat = "YYYY-MM-DDTHH:mm",
  outputTimeStringFormat = "HH:mm",
}: {
  timeString: string
  inputTimeStringFormat?: string
  outputTimeStringFormat?: string
}) => {
  if ([null, undefined, "", "null"].includes(timeString?.trim())) return null
  return moment(timeString, inputTimeStringFormat).format(
    outputTimeStringFormat
  )
}

export const isJalaliDateValid = ({
  date,
  inputDateFormat = "jYYYY/jMM/jDD",
  isStrict = true,
}: {
  date: string
  inputDateFormat?: string
  isStrict?: boolean
}) => {
  if (date) {
    return moment(date, inputDateFormat, isStrict).isValid()
  }
  return false
}

export const isTimeValid = ({
  time,
  inputTimeFormat = "HH:mm",
  isStrict = true,
}: {
  time: string
  inputTimeFormat?: string
  isStrict?: boolean
}) => {
  if (time) {
    return moment(time, inputTimeFormat, isStrict).isValid()
  }
  return false
}

export function getRemainingDays(targetDate: string | Date): number {
  const now = new Date();
  const target = new Date(targetDate);

  now.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);

  const diffTime = target.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
}
export const DateTool = moment
