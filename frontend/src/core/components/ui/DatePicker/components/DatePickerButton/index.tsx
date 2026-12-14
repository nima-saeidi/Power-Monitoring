import { ArrowLeft, ArrowRight } from "lucide-react"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const DatePickerButton = ({ direction, handleClick }: any) => {
  return (
    <>
      <div className='custom-calendar'>
        <div className='calendar-header' onClick={handleClick}>
          {direction === "right" ? (
            <ArrowLeft size={18} className='me-3 cursor-pointer' />
          ) : (
            <ArrowRight size={18} className='ms-3 cursor-pointer' />
          )}
        </div>
      </div>
    </>
  )
}

export { DatePickerButton }
