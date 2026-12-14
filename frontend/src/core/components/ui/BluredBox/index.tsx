import { IBluredBoxProps } from "./interface";

const BluredBox = ({ children, width, className }: IBluredBoxProps) => {
  return (
    <div
      style={{
        maxWidth:
          width === "xs"
            ? "400px"
            : width === "sm"
              ? "640px"
              : width === "md"
                ? "768px"
                : width === "lg"
                  ? "1024px"
                  : width === "xl"
                    ? "1280px"
                    : width === "2xl"
                      ? "1536px"
                      : "100%",
      }}
      className={`
          flex flex-col mx-auto w-full
          rounded-3xl
          bg-white/10
          backdrop-blur-xl
          border
          border-white/10
          p-2
          ${className}`}
    >
      {children}
    </div>
  );
};

export { BluredBox };
