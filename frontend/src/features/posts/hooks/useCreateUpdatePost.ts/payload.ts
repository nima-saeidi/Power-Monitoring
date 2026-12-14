import type { ICustomPostField, IPostCreateUpdateForm } from "./interface";

export const buildMetadataPayload = (
  customFields: ICustomPostField[],
): Record<string, Record<string, string>> => {
  return customFields.reduce<Record<string, Record<string, string>>>(
    (acc, field) => {
      const fieldName = field.name.trim();

      if (fieldName) {
        acc[fieldName] = {
          value: field.value,
        };
      }

      return acc;
    },
    {},
  );
};

export const buildPostPayload = (data: IPostCreateUpdateForm) => ({
  name: data.name,

  supply_source: data.supply_source,

  campus_id: Number(data.campus?.value) || 0,

  unit_id: Number(data.unit?.value) || 2,

  location_id: Number(data.campus?.value) || null,

  transformer_specs: data.transformer_specs,

  ip_address: data.ip_address ?? "",

  port: Number(data.port ?? 0),

  latitude: Number(data.location?.latitude) || 0,

  longitude: Number(data.location?.longitude) || 0,

  metadata_info: buildMetadataPayload(data.customFields),

  is_active: data.is_active,

  consecutive_failures: Number(data.consecutive_failures),
});

export const buildFeederPayload = (
  feeder: IPostCreateUpdateForm["feeders"][number],
  postId: number,
  postData: IPostCreateUpdateForm,
) => ({
  post_id: postId,

  name: feeder.name,

  max_current: Number(feeder.maxCurrent),

  feeder_type: feeder.type,

  ip_address: postData.ip_address ?? "",

  port: Number(postData.port ?? 0),

  active_power_register: Number(feeder.dynamic.activePowerRegister),

  reactive_power_register: Number(feeder.dynamic.reactivePowerRegister),

  voltage_register: Number(feeder.dynamic.voltageRegister),

  current_register: Number(feeder.dynamic.currentRegister),

  power_factor_register: Number(feeder.dynamic.powerFactorRegister),

}) as any;
