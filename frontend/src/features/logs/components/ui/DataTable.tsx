import { useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { formatNumber } from "../../utils/format";
import { Skeleton } from "./States";

export interface Column<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number | boolean | null | undefined;
  className?: string;
  headerClassName?: string;
}

type SortState = { key: string; dir: "asc" | "desc" } | null;

interface DataTableProps<T> {
  label: string;
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string | number;
  onRowClick?: (row: T) => void;
  rowAriaLabel?: (row: T) => string;
  isLoading?: boolean;
  isFetching?: boolean;
  skeletonRows?: number;
  empty?: ReactNode;
  rowClassName?: (row: T) => string;
  defaultSort?: SortState;
}

const compare = (a: unknown, b: unknown) => {
  if (a === b) return 0;
  if (a === null || a === undefined || a === "") return 1;
  if (b === null || b === undefined || b === "") return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b);
  return String(a).localeCompare(String(b), "fa");
};

export default function DataTable<T>({
  label,
  columns,
  rows,
  getRowKey,
  onRowClick,
  rowAriaLabel,
  isLoading,
  isFetching,
  skeletonRows = 8,
  empty,
  rowClassName,
  defaultSort = null,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<SortState>(defaultSort);

  const sorted = useMemo(() => {
    const col = sort && columns.find((c) => c.key === sort.key);
    if (!sort || !col?.sortValue) return rows;
    const get = col.sortValue;
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...rows].sort((x, y) => {
      const a = get(x);
      const b = get(y);
      if (a === null || a === undefined || a === "") return b === null || b === undefined || b === "" ? 0 : 1;
      if (b === null || b === undefined || b === "") return -1;
      return compare(a, b) * factor;
    });
  }, [rows, sort, columns]);

  const toggleSort = (key: string) =>
    setSort((s) => (!s || s.key !== key ? { key, dir: "desc" } : s.dir === "desc" ? { key, dir: "asc" } : null));

  const onKey = (e: KeyboardEvent<HTMLTableRowElement>, row: T) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onRowClick?.(row);
    }
  };

  const showEmpty = !isLoading && rows.length === 0;

  return (
    <div className="relative">
      {isFetching && !isLoading && (
        <div className="absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden bg-primary-50" aria-hidden>
          <div className="h-full w-1/3 animate-[logsBar_1.1s_ease-in-out_infinite] bg-primary" />
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-separate border-spacing-0 text-right text-[13px]" aria-label={label} aria-busy={isLoading || isFetching}>
          <thead>
            <tr>
              {columns.map((col) => {
                const active = sort?.key === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
                    className={`sticky top-0 z-[1] whitespace-nowrap border-b border-secondary-200/70 bg-secondary-100/60 px-3 py-2.5 text-[11px] font-semibold text-secondary-600 first:ps-5 last:pe-5 ${
                      col.headerClassName ?? ""
                    }`}
                  >
                    {col.sortValue ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        title="مرتب‌سازی ردیف‌های همین صفحه"
                        className={`inline-flex items-center gap-1 transition hover:text-secondary-900 ${active ? "text-secondary-900" : ""}`}
                      >
                        {col.header}
                        {active ? (
                          sort.dir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                        ) : (
                          <ArrowUpDown size={12} className="opacity-50" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className={isFetching && !isLoading ? "opacity-70 transition-opacity" : "transition-opacity"}>
            {isLoading &&
              Array.from({ length: skeletonRows }).map((_, i) => (
                <tr key={`sk-${i}`}>
                  {columns.map((col, j) => (
                    <td key={col.key} className="border-b border-secondary-100 px-3 py-3.5 first:ps-5 last:pe-5">
                      <Skeleton className={`h-3.5 ${j === 0 ? "w-10" : j % 3 === 0 ? "w-28" : "w-20"}`} />
                    </td>
                  ))}
                </tr>
              ))}

            {!isLoading &&
              sorted.map((row) => (
                <tr
                  key={getRowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  onKeyDown={onRowClick ? (e) => onKey(e, row) : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  aria-label={rowAriaLabel?.(row)}
                  className={`group align-middle ${
                    onRowClick ? "cursor-pointer outline-none hover:bg-primary-50/40 focus-visible:bg-primary-50/60" : ""
                  } ${rowClassName?.(row) ?? ""}`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`border-b border-secondary-100 px-3 py-3 text-secondary-800 first:ps-5 last:pe-5 ${col.className ?? ""}`}
                    >
                      {col.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {showEmpty && empty}
      <style>{`@keyframes logsBar { 0% { transform: translateX(120%) } 100% { transform: translateX(-320%) } }`}</style>
    </div>
  );
}

interface PaginationProps {
  page: number;
  pages: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizes?: readonly number[];
  disabled?: boolean;
}

const PageBtn = ({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  label: string;
  children: ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    title={label}
    className="flex h-8 w-8 items-center justify-center rounded-lg text-secondary-700 ring-1 ring-secondary-200 transition hover:bg-secondary-100 disabled:cursor-not-allowed disabled:opacity-40"
  >
    {children}
  </button>
);

export function Pagination({ page, pages, total, pageSize, onPageChange, onPageSizeChange, pageSizes, disabled }: PaginationProps) {
  const lastPage = Math.max(pages, 1);
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-col gap-3 border-t border-secondary-200/60 px-5 py-3 text-xs text-secondary-600 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <span>
          نمایش <b className="tabular-nums text-secondary-900">{formatNumber(from)}</b> تا{" "}
          <b className="tabular-nums text-secondary-900">{formatNumber(to)}</b> از{" "}
          <b className="tabular-nums text-secondary-900">{formatNumber(total)}</b> رکورد
        </span>
        {onPageSizeChange && pageSizes && (
          <label className="inline-flex items-center gap-2">
            <span>تعداد در صفحه</span>
            <select
              value={pageSize}
              disabled={disabled}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-8 rounded-lg border border-secondary-200 bg-white px-2 text-xs text-secondary-900 outline-none focus:border-primary"
            >
              {pageSizes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <nav aria-label="صفحه‌بندی" className="flex items-center gap-1.5">
        <PageBtn label="صفحه اول" onClick={() => onPageChange(1)} disabled={disabled || page <= 1}>
          <ChevronsRight size={15} />
        </PageBtn>
        <PageBtn label="صفحه قبل" onClick={() => onPageChange(page - 1)} disabled={disabled || page <= 1}>
          <ChevronRight size={15} />
        </PageBtn>
        <span className="min-w-[84px] px-2 text-center tabular-nums">
          صفحه <b className="text-secondary-900">{formatNumber(page)}</b> از {formatNumber(lastPage)}
        </span>
        <PageBtn label="صفحه بعد" onClick={() => onPageChange(page + 1)} disabled={disabled || page >= lastPage}>
          <ChevronLeft size={15} />
        </PageBtn>
        <PageBtn label="صفحه آخر" onClick={() => onPageChange(lastPage)} disabled={disabled || page >= lastPage}>
          <ChevronsLeft size={15} />
        </PageBtn>
      </nav>
    </div>
  );
}
