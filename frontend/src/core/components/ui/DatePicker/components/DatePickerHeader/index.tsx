import { DateObject } from "react-multi-date-picker";
import { Typography } from "../../../Typography";
import { X } from "lucide-react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const DatePickerHeader = ({ onClose, selectedDate }: any) => {
  return (
    <div className="DatePicker-Header">
      <div className="flex gap-1 items-center">
        <Typography>
          {selectedDate ? new DateObject(selectedDate).format("D MMMM") : ""}
        </Typography>
        <Typography className="text-secondary" size="xs">
          تاریخ انتخابی‌‌:
        </Typography>
      </div>

      <X
        onClick={onClose}
        className="bg-transparent border-none cursor-pointer"
        size={18}
      />
    </div>
  );
};

export { DatePickerHeader };
