import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";

type Patch = Record<string, string | number | boolean | null | undefined>;

export const useUrlState = () => {
  const [params, setParams] = useSearchParams();

  const getString = useCallback((key: string) => params.get(key)?.trim() || undefined, [params]);

  const getInt = useCallback(
    (key: string, opts: { min?: number; max?: number } = {}) => {
      const raw = params.get(key);
      if (raw === null || raw.trim() === "" || !/^\d+$/.test(raw.trim())) return undefined;
      const value = Number(raw);
      if (opts.min !== undefined && value < opts.min) return undefined;
      if (opts.max !== undefined && value > opts.max) return undefined;
      return value;
    },
    [params],
  );

  const getBool = useCallback(
    (key: string) => {
      const raw = params.get(key);
      return raw === "true" ? true : raw === "false" ? false : undefined;
    },
    [params],
  );

  const update = useCallback(
    (patch: Patch, { push = false }: { push?: boolean } = {}) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            if (value === null || value === undefined || value === "") next.delete(key);
            else next.set(key, String(value));
          }
          return next;
        },
        { replace: !push },
      );
    },
    [setParams],
  );

  return { params, getString, getInt, getBool, update };
};

export const useDebouncedValue = <T,>(value: T, delayMs = 400) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
};

export const PAGE_SIZES = [10, 25, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 25;
