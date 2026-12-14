export interface TGetCompusResult {
  campus_name: string;
  location_type: string | null;
  parent_id: number | null;
  description: string;
  id: number;
  address: string | null;
  sub_locations: any[];
}

export interface TGetLocationFlatResult {
  id: number;
  campus_name: string;
  location_type: string;
  parent_id: number | null;
  description: string;
  address: string | null;
}

export interface ICreateUpdateCompusDto {}

export interface IUpdatecampusParams {
  campusId: number;
  dto: ICreateUpdateCompusDto;
}
