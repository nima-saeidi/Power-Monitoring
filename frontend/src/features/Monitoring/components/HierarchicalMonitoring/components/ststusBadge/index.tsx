import { TreeNode } from "@/features/Monitoring/hooks/interface";
import { Circle } from "lucide-react";

interface IStatusBadgeProps {
  status: TreeNode["status"];
}

const StatusBadge = ({ status }: IStatusBadgeProps) => {
  const isOnline = status === "online";

  return (
    <span
      className={`
        inline-flex
        items-center
        gap-1
        whitespace-nowrap
        rounded-md
        border
        px-2
        py-1
        text-[10px]

        ${
          isOnline
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border-rose-200 bg-rose-50 text-rose-700"
        }
      `}
    >
      <Circle size={7} fill="currentColor" />

      {isOnline ? "متصل" : "قطع"}
    </span>
  );
};

export default StatusBadge;
