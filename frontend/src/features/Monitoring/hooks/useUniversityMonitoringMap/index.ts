import { useCallback, useMemo, useState } from "react";
import { useGetPostsQuery } from "@/features/Monitoring/services/query";
import { useGetLinksListQuery } from "@/features/links/services/query";
import { METRICS, normalizePosts } from "./utils";

import { MetricKey, MonitoringStatus, RawRecord } from "./interface";

export const useUniversityMonitoringMap = () => {
  const {
    data: postsPayload = [],
    isLoading: isPostsLoading,
    isFetching: isPostsFetching,
    isError: isPostsError,
    refetch: refetchPosts,
  } = useGetPostsQuery({
    staleTime: 30_000,
    keepPreviousData: true,
  });

  const {
    data: linksPayload = [],
    isLoading: isLinksLoading,
    isFetching: isLinksFetching,
    isError: isLinksError,
    refetch: refetchLinks,
  } = useGetLinksListQuery({
    staleTime: 30_000,
    keepPreviousData: true,
  });

  const [selectedMetrics, setSelectedMetrics] = useState<MetricKey[]>([
    "activePower",
    "reactivePower",
    "current",
    "powerFactor",
  ]);

  const [showAll, setShowAll] = useState(false);

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState<MonitoringStatus>("all");

  const [lastRefresh, setLastRefresh] = useState(Date.now());

  const posts = useMemo(() => normalizePosts(postsPayload), [postsPayload]);

  const postsWithTelemetry = posts;

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return postsWithTelemetry.filter((post) => {
      const matchesSearch =
        !query ||
        post.name.toLowerCase().includes(query) ||
        String(post.ip ?? "")
          .toLowerCase()
          .includes(query);

      const matchesStatus = status === "all" || post.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [postsWithTelemetry, search, status]);

  const links = useMemo(() => {
    return (linksPayload as Array<{
      id: number;
      name: string;
      cable_type: string;
      cross_section: number;
      allowed_current: number;
      length: number | null;
      is_active: boolean;
      from_post_id: number;
      to_post_id: number;
      from_post?: { name: string; id: number; latitude: number; longitude: number };
      to_post?: { name: string; id: number; latitude: number; longitude: number };
    }>).filter((link) => link.is_active);
  }, [linksPayload]);

  const toggleMetric = useCallback((key: MetricKey) => {
    setSelectedMetrics((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key],
    );
  }, []);

  const toggleShowAll = useCallback(() => {
    setShowAll((current) => !current);
  }, []);

  const closeShowAll = useCallback(() => {
    setShowAll(false);
  }, []);

  const refresh = useCallback(() => {
    setLastRefresh(Date.now());
    void refetchPosts();
    void refetchLinks();
  }, [refetchPosts, refetchLinks]);

  return {
    posts: postsWithTelemetry,
    filteredPosts,
    links,

    metrics: METRICS,

    search,
    setSearch,

    status,
    setStatus,

    selectedMetrics,
    toggleMetric,

    showAll,
    toggleShowAll,
    closeShowAll,

    isPostsLoading,
    isPostsFetching,
    isPostsError,
    isLinksLoading,
    isLinksFetching,
    isLinksError,

    lastRefresh,
    refresh,
  };
};
