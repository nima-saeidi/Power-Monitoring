export interface ICreateUpdatePostDto {
  name: string;
  supply_source: string;
  campus_id: number;
  unit_id: number;
  location_id: number | null;
  transformer_specs: string;
  ip_address: string | null;
  port: number;
  latitude: number;
  longitude: number;
  metadata_info: Record<string, unknown> | null;
  is_active: boolean;
  consecutive_failures: number;
}

export interface IUpdatePostDto {
  postId: number;
  dto: ICreateUpdatePostDto;
}

export interface ApiFeeder {
  name: string;
  feeder_type: "producer" | "consumer" | string;
  max_current: number;
  ip_address: string | null;
  port: number;
  modbus_address: number | null;
  active_power_register: number | null;
  reactive_power_register: number | null;
  voltage_register: number | null;
  current_register: number | null;
  power_factor_register: number | null;
  metadata_info: Record<string, unknown> | null;
  is_active: boolean;
  consecutive_failures?: number;
  id: number;
  post_id: number;
}

export interface TGetPostsResult {
  name: string;
  supply_source: string | null;
  location_id: number | null;
  transformer_specs: string | null;
  ip_address: string | null;
  port: number;
  latitude: number | null;
  longitude: number | null;
  metadata_info: Record<string, { value: unknown }> | null;
  is_active: boolean;
  consecutive_failures: number;
  id: number;
  feeders: ApiFeeder[];
  location: unknown | null;
}
