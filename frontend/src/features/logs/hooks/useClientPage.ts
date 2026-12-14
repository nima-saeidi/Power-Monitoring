import { useState } from "react";

export const useClientPage = <T>(rows: T[], pageSize: number, resetKey: unknown) => {
  const [state, setState] = useState({ page: 1, key: resetKey });
  const page = state.key === resetKey ? state.page : 1;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages);
  return {
    page: current,
    pages,
    rows: rows.slice((current - 1) * pageSize, current * pageSize),
    setPage: (p: number) => setState({ page: p, key: resetKey }),
  };
};
