import type { ReactNode } from "react";
import {
  ChevronDown,
  ChevronLeft,
  Eye,
  RadioTower,
  Trash2,
  Zap,
} from "lucide-react";

import HierarchicalTree from "@/core/components/common/HierarchicalTree";
import type { TreeNode } from "@/features/Monitoring/hooks/interface";
import StatusBadge from "../ststusBadge";

interface IMonitoringTreeNodeProps {
  node: TreeNode;
  expanded: Record<string, boolean>;
  onToggle: (id: string) => void;
  onViewPost: (postId: number) => void;
  onDeletePost: (postId: number, postName: string) => void;
  onViewFeeder: (feederId: number) => void;
}

const value = (item: unknown) =>
  item === null || item === undefined || item === "" ? "—" : String(item);

const numberValue = (item: number | null | undefined, suffix = "") =>
  item === null || item === undefined || Number.isNaN(item)
    ? "—"
    : `${item.toLocaleString("fa-IR")}${suffix}`;

const MonitoringTreeNode = ({
  node,
  expanded,
  onToggle,
  onViewPost,
  onDeletePost,
  onViewFeeder,
}: IMonitoringTreeNodeProps): ReactNode => (
  <HierarchicalTree
    node={node}
    expanded={expanded}
    onToggle={onToggle}
    renderNode={({
      node: currentNode,
      depth,
      hasChildren,
      isExpanded,
      toggle,
    }) => {
      const rowClass = currentNode.type === "root" ? "bg-slate-50" : "bg-white";
      const postId =
        currentNode.type === "post"
          ? Number(currentNode.id.replace("post-", ""))
          : 0;

      return (
        <div
          dir="rtl"
          className={`grid w-full grid-cols-[55%_13%_17%_15%] items-center border-b border-slate-100 text-[11px] text-slate-700 transition-colors hover:bg-slate-50 ${rowClass}`}
        >
          <div
            className="px-3 py-2 text-right"
            style={{ paddingRight: `${14 + depth * 34}px` }}
          >
            <div className="flex min-w-0 items-center gap-2">
              {hasChildren ? (
                <button
                  type="button"
                  onClick={toggle}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
                >
                  {isExpanded ? (
                    <ChevronDown size={14} />
                  ) : (
                    <ChevronLeft size={14} />
                  )}
                </button>
              ) : (
                <span className="w-6 shrink-0" />
              )}
              {currentNode.type === "feeder" ? (
                <Zap size={13} className="shrink-0 text-slate-400" />
              ) : (
                <RadioTower size={13} className="shrink-0 text-slate-400" />
              )}
              <span
                className={`truncate ${currentNode.type === "root" ? "font-bold text-slate-800" : currentNode.type === "post" ? "font-semibold text-slate-700" : "font-medium text-slate-700"}`}
              >
                {currentNode.label}
              </span>
              {currentNode.dataComplete === false && (
                <span
                  title="بخشی از اطلاعات این مورد از API دریافت نشده است"
                  className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[9px] text-amber-600"
                >
                  ناقص
                </span>
              )}
            </div>
          </div>
          <div className="px-3 py-3 text-right">
            <StatusBadge status={currentNode.status} />
          </div>
          <div className="px-3 py-3 text-right">
            {currentNode.metricsAvailable ? (
              <span className="font-medium tabular-nums">
                {numberValue(currentNode.activePower, " kW")}
              </span>
            ) : (
              <span className="text-slate-400">داده ندارد</span>
            )}
          </div>
          <div className="px-2 py-2 text-right">
            {currentNode.type === "post" && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="مشاهده جزئیات پست"
                  onClick={() => onViewPost(postId)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary"
                >
                  <Eye size={14} />
                </button>
                <button
                  type="button"
                  title="حذف پست"
                  onClick={() => onDeletePost(postId, node.label)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-100 bg-rose-50 text-rose-500 transition hover:bg-rose-100"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
            {currentNode.type === "feeder" && (
              <button
                type="button"
                title="مشاهده جزئیات فیدر"
                onClick={() =>
                  onViewFeeder(Number(currentNode.id.replace("feeder-", "")))
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary"
              >
                <Eye size={14} />
              </button>
            )}
          </div>
        </div>
      );
    }}
  />
);

export default MonitoringTreeNode;
