import type { TGetPostsResult, ApiFeeder } from "@/features/posts/services/interface";
import type { StatusFilter, TreeNode } from "../interface";

const getStatus = (
  isActive: boolean | null | undefined,
  consecutiveFailures: number | null | undefined,
) =>
  isActive === true && Number(consecutiveFailures ?? 0) === 0
    ? "online"
    : "offline";

const hasValue = (value: unknown) =>
  value !== null && value !== undefined && value !== "";

const toText = (value: unknown, fallback = "—") =>
  hasValue(value) ? String(value) : fallback;

const toNullableNumber = (value: unknown) => {
  if (!hasValue(value)) return null;
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
};

const getCode = (prefix: string, id: number | string | null | undefined) =>
  !hasValue(id) ? "—" : `${prefix}-${String(id).padStart(3, "0")}`;

const getFeederCompleteness = (feeder: Partial<ApiFeeder>) =>
  [feeder.id, feeder.name, feeder.post_id, feeder.is_active, feeder.feeder_type].every(hasValue);

const getPostCompleteness = (post: Partial<TGetPostsResult>) =>
  [post.id, post.name, post.is_active, post.consecutive_failures].every(hasValue);

export const buildTree = (
  posts: Array<Partial<TGetPostsResult>>,
): TreeNode[] => {
  return posts
    .filter((post) => post && hasValue(post.id))
    .map((post, postIndex) => {
      const feeders: Array<Partial<ApiFeeder>> = Array.isArray(post.feeders)
        ? (post.feeders.filter(Boolean) as Array<Partial<ApiFeeder>>)
        : [];
      const postId = post.id as number;

      const feederNodes: TreeNode[] = feeders
        .filter((feeder) => hasValue(feeder.id))
        .map((feeder, feederIndex) => ({
          id: `feeder-${feeder.id}`,
          label: toText(feeder.name, `فیدر بدون نام ${feederIndex + 1}`),
          code: getCode("F", feeder.id),
          type: "feeder",
          parentId: `post-${postId}`,
          status: getStatus(feeder.is_active, feeder.consecutive_failures),
          lastUpdate: "—",
          activePower: 0,
          reactivePower: 0,
          metricsAvailable: false,
          dataComplete: getFeederCompleteness(feeder),
          feederType: toText(feeder.feeder_type),
          maxCurrent: toNullableNumber(feeder.max_current),
          ipAddress: toText(feeder.ip_address),
          port: toNullableNumber(feeder.port),
          consecutiveFailures: toNullableNumber(feeder.consecutive_failures),
          modbusAddress: toNullableNumber(feeder.modbus_address),
          activePowerRegister: toNullableNumber(feeder.active_power_register),
          reactivePowerRegister: toNullableNumber(feeder.reactive_power_register),
          voltageRegister: toNullableNumber(feeder.voltage_register),
          currentRegister: toNullableNumber(feeder.current_register),
          powerFactorRegister: toNullableNumber(feeder.power_factor_register),
        }));

      return {
        id: `post-${postId}`,
        label: toText(post.name, `پست بدون نام ${postIndex + 1}`),
        code: getCode("S", post.id),
        type: "post",
        status: getStatus(post.is_active, post.consecutive_failures),
        lastUpdate: "—",
        activePower: 0,
        reactivePower: 0,
        metricsAvailable: false,
        dataComplete:
          getPostCompleteness(post) &&
          (feeders.length === 0 || feederNodes.length === feeders.length),
        supplySource: toText(post.supply_source),
        transformerSpecs: toText(post.transformer_specs),
        ipAddress: toText(post.ip_address),
        port: toNullableNumber(post.port),
        latitude: toNullableNumber(post.latitude),
        longitude: toNullableNumber(post.longitude),
        locationId: toNullableNumber(post.location_id),
        consecutiveFailures: toNullableNumber(post.consecutive_failures),
        children: feederNodes,
      };
    });
};

export const buildRoot = (
  posts: Array<Partial<TGetPostsResult>>,
): TreeNode => {
  const children = buildTree(posts);

  return {
    id: "root",
    label: "دانشگاه تبریز",
    code: "UNI",
    type: "root",
    status: children.some((post) => post.status === "online")
      ? "online"
      : "offline",
    lastUpdate: "—",
    activePower: 0,
    reactivePower: 0,
    children,
    metricsAvailable: false,
    dataComplete:
      children.length === posts.length &&
      children.every((child) => child.dataComplete !== false),
  };
};

export const filterTree = (
  node: TreeNode,
  query: string,
  status: StatusFilter,
): TreeNode | null => {
  const normalizedQuery = query.trim().toLowerCase();

  const searchableText = [
    node.label,
    node.code,
    node.supplySource,
    node.transformerSpecs,
    node.ipAddress,
    node.feederType,
    node.port,
  ]
    .filter(hasValue)
    .join(" ")
    .toLowerCase();

  const matchesQuery =
    !normalizedQuery || searchableText.includes(normalizedQuery);

  const matchesStatus =
    status === "all" || node.status === status || node.type === "root";

  const children = node.children
    ?.map((child) => filterTree(child, query, status))
    .filter((child): child is TreeNode => Boolean(child));

  if ((matchesQuery && matchesStatus) || Boolean(children?.length)) {
    return {
      ...node,
      children,
    };
  }

  return null;
};
