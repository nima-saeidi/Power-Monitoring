import type { IContainerProps } from "./interface";

const Container = ({ children, width, className = "" }: IContainerProps) => {
  return (
    <div
      style={{
        width:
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
                      : width === "full"
                        ? " w-[calc(100%-5px)]"
                        : "100%",
      }}
      className={`
        mx-auto
        rounded-2xl
        bg-white
        p-6
        m-2
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export { Container };
