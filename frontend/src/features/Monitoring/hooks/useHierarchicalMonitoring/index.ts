import { useMemo, useState } from "react";

import type { StatusFilter } from "../interface";
import { buildRoot, filterTree } from "../monitoringTree/monitoringTree";
import { useGetPostsQuery } from "../../services/query";

const EMPTY_ROOT = buildRoot([]);

export const useHierarchicalMonitoring = () => {
  const { data: posts = [], isLoading, isFetching, refetch, isError } =
    useGetPostsQuery({
      staleTime: 30_000,
    });

  const root = useMemo(() => buildRoot(posts), [posts]);

  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    root: true,
  });
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const filteredRoot = useMemo(
    () =>
      filterTree(root, query, status) ?? {
        ...root,
        children: [],
      },
    [root, query, status],
  );

  const toggle = (id: string) => {
    setExpanded((current) => ({
      ...current,
      [id]: !current[id],
    }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};

    const walk = (node: typeof root) => {
      next[node.id] = true;
      node.children?.forEach(walk);
    };

    walk(root);
    setExpanded(next);
  };

  const collapseAll = () => {
    setExpanded({ root: true });
  };

  return {
    root: posts.length ? root : EMPTY_ROOT,
    filteredRoot: posts.length ? filteredRoot : EMPTY_ROOT,
    expanded,
    query,
    status,
    isLoading,
    isFetching,
    isError,
    refetch,
    setQuery,
    setStatus,
    toggle,
    expandAll,
    collapseAll,
  };
};
