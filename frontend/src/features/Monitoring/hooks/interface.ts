export type NodeType = "root" | "group" | "post" | "feeder";

export type StatusFilter = "all" | "online" | "offline";

export type TreeNode = {
  id: string;
  label: string;
  code: string;
  type: NodeType;
  parentId?: string;
  status: "online" | "offline";
  lastUpdate: string;
  activePower: number;
  reactivePower: number;
  voltage?: number;
  children?: TreeNode[];
  meta?: string;
  metricsAvailable?: boolean;
  dataComplete?: boolean;

  supplySource?: string;
  transformerSpecs?: string;
  ipAddress?: string;
  port?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  locationId?: number | null;
  consecutiveFailures?: number | null;
  feederType?: string;
  maxCurrent?: number | null;
  modbusAddress?: number | null;
  activePowerRegister?: number | null;
  reactivePowerRegister?: number | null;
  voltageRegister?: number | null;
  currentRegister?: number | null;
  powerFactorRegister?: number | null;
};
