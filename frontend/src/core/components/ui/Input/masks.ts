import type { MaskitoOptions } from "@maskito/core";
import {
  maskitoNumberOptionsGenerator,
  maskitoTimeOptionsGenerator,
} from "@maskito/kit";

export const currencyMaskitoOptions = maskitoNumberOptionsGenerator({
  thousandSeparator: ",",
});

export const percentMaskitoOptions = maskitoNumberOptionsGenerator({
  max: 100,
  min: 0,
});

export const timeMaskitoOptions = maskitoTimeOptionsGenerator({
  mode: "HH:MM",
});

export const numberMaskitoOptions = maskitoNumberOptionsGenerator({
  thousandSeparator: "",
});

export const floatingNumberMaskitoOptions = maskitoNumberOptionsGenerator({
  thousandSeparator: "",
  decimalSeparator: ".",
  maximumFractionDigits: 10,
});

export const nationalCodeMaskitoOptions: MaskitoOptions = {
  mask: [/\d/, /\d/, /\d/, /\d/, /\d/, /\d/, /\d/, /\d/, /\d/],
  overwriteMode: "replace",
};

export const mobileMaskitoOptions: MaskitoOptions = {
  mask: ["0", /\d/, /\d/, /\d/, /\d/, /\d/, /\d/, /\d/, /\d/, /\d/, /\d/],
  overwriteMode: "replace",
};

export const phoneNumberMaskitoOptions: MaskitoOptions = {
  mask: ["0", "4", "1", /\d/, /\d/, /\d/, /\d/, /\d/, /\d/, /\d/],
  overwriteMode: "replace",
};

export const cardNumberMaskitoOptions: MaskitoOptions = {
  mask: [
    /\d/,
    /\d/,
    /\d/,
    /\d/,
    "-",
    /\d/,
    /\d/,
    /\d/,
    /\d/,
    "-",
    /\d/,
    /\d/,
    /\d/,
    /\d/,
    "-",
    /\d/,
    /\d/,
    /\d/,
    /\d/,
  ],
};

export const ipMaskitoOptions: MaskitoOptions = {
  mask: [
    /\d/,
    /\d/,
    /\d/,
    ".",
    /\d/,
    /\d/,
    /\d/,
    ".",
    /\d/,
    /\d/,
    /\d/,
    ".",
    /\d/,
    /\d/,
    /\d/,
  ],
  overwriteMode: "replace",
};

export const portMaskitoOptions: MaskitoOptions = {
  mask: [/\d/, /\d/, /\d/, /\d/],
  overwriteMode: "replace",
};

export const voltageMaskitoOptions = maskitoNumberOptionsGenerator({
  min: 0,
  max: 400,
  thousandSeparator: "",
});

export const currentMaskitoOptions = maskitoNumberOptionsGenerator({
  min: 0,
  max: 200,
  thousandSeparator: "",
});

export const powerFactorMaskitoOptions = maskitoNumberOptionsGenerator({
  min: 0,
  max: 1,
  decimalSeparator: ".",
  maximumFractionDigits: 3,
  thousandSeparator: "",
});

export const emailValidationRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
