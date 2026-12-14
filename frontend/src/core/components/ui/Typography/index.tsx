import { type ITypographyProps, sizes } from "./interface"

const Typography = ({
  size = "base",
  children,
  className = "",
  isTruncate = false,
  direction = "rtl",
}: ITypographyProps) => {
  return (
    <p
      className={`${sizes[size]} ${className} ${isTruncate ? "truncate!" : ""}`}
      style={{ direction }}
      title={`${isTruncate ? children : ""}`}
    >
      {children}
    </p>
  )
}

Typography.displayName = "Typography"

export { Typography };
export default Typography;
