import { Controller, Control, FieldValues, Path } from "react-hook-form";
import OtpInput from "react-otp-input";

interface VerificationCodeInputProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  footer?: React.ReactNode;
}

function VerificationCodeInput<T extends FieldValues>({
  control,
  name,
  label,
  footer,
}: VerificationCodeInputProps<T>) {
  return (
    <div className="flex flex-col gap-2">
      {label && <label className="text-sm text-gray-700">{label}</label>}

      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <OtpInput
            value={field.value ?? ""}
            onChange={field.onChange}
            numInputs={4}
            shouldAutoFocus
            containerStyle={{
              display: "flex",
              justifyContent: "center",
              gap: "12px",
              direction: "ltr",
            }}
            renderInput={(props) => (
              <>
                <input
                  {...props}
                  type="number"
                  className="
                    w-12! h-12!
                    rounded-xl
                    border
                    border-gray-300
                    text-center
                    text-xl
                    font-semibold
                    outline-none
                    transition-colors
                    focus:border-(--mui-palette-primary-main)"
                />
              </>
            )}
          />
        )}
      />
      {footer}
    </div>
  );
}

export default VerificationCodeInput;
