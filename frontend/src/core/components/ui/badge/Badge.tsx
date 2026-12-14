import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "solid" | "light" | "bordered";
  color?: "info" | "success" | "error";
  size?: "sm" | "md";
}

export default function Badge({ children, variant = "light", color = "info", size = "sm" }: BadgeProps) {
  const colorClasses = {
    info: "bg-blue-100 text-blue-700",
    success: "bg-green-100 text-green-700",
    error: "bg-red-100 text-red-700",
  };

  const variantClasses = variant === "solid" ? "text-white" : "";
  const sizeClasses = size === "sm" ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-sm";

  return (
    <span className={`inline-flex rounded-full font-medium ${colorClasses[color]} ${variantClasses} ${sizeClasses}`}>
      {children}
    </span>
  );
}
