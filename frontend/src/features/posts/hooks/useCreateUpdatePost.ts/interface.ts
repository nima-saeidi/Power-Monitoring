export interface ICustomPostField {
  name: string;
  value: string;
  id?: string | number;
}

export type TFeederType = "consumer" | "producer";

export interface IFeederDynamicFields {
  activePowerRegister: string;
  reactivePowerRegister: string;
  voltageRegister: string;
  currentRegister: string;
  powerFactorRegister: string;
  predictedActivePowerRegister: string;
  predictedReactivePowerRegister: string;
}

export interface IPostFeeder {
  name: string;
  maxCurrent: string;
  type: TFeederType;
  ip: string;
  port: string;
  dynamic: IFeederDynamicFields;
  id?: string | number;
}

export interface IPostCreateUpdateForm {
  name: string;
  supply_source: string;

  campus: { label: string; value: string | number } | null;
  unit: { label: string; value: string | number } | null;

  transformer_specs: string;

  ip_address: string;
  port: number | null;

  location: {
    latitude: number;
    longitude: number;
  };

  metadata_info: {
    additionalProp1: Record<string, unknown>;
  };

  is_active: boolean;
  consecutive_failures: number;

  customFields: ICustomPostField[];
  feeders: IPostFeeder[];
}
