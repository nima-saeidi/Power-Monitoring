export interface ICreateUpdateLinkDto {}

export interface IUpdateLinkParams {
  linkId: number;
  dto: ICreateUpdateLinkDto;
}

export interface TLinkPostSummary {
  name: string;
  id: number;
  is_active: boolean;
  supply_source: string;
  location_id: number | null;
}

export interface TGetLinkResult {
  name: string;
  from_post_id: number;
  to_post_id: number;
  cable_type: string;
  cross_section: number;
  allowed_current: number;
  length: number | null;
  metadata_info: null;
  is_active: boolean;
  id: number;
  from_post?: TLinkPostSummary;
  to_post?: TLinkPostSummary;
  current?: number | null;
  active_power?: number | null;
  reactive_power?: number | null;
  activePower?: number | null;
  reactivePower?: number | null;
}
