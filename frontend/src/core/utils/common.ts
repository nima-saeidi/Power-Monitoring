import type { KeyboardEvent, RefObject } from "react";
import { isNumeric } from "./validator";

export const handleNumberKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
  if (!isNumeric(e.key) && e.key !== "Backspace" && e.key !== "Enter")
    e.preventDefault();
};

export const setStorage = (key: string, value: object | string) => {
  return localStorage.setItem(key, JSON.stringify(value));
};

export const getStorage = (key: string) => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "");
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const toEnDigit = (s: string) => {
  return s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (a) =>
    (a.charCodeAt(0) & 0xf).toString(),
  );
};

type PossibleRef<T> = React.Ref<T> | React.RefObject<T> | null | undefined;

// eslint-disable-next-line
export const assignRefs = <T = any>(
  ...refs: PossibleRef<T>[]
): ((node: T) => void) => {
  return (node: T) => {
    refs.forEach((ref) => {
      if (!ref) return;
      if (typeof ref === "function") {
        (ref as React.RefCallback<T>)(node);
      } else {
        try {
          (ref as RefObject<T | null>).current = node;
        } catch {
          console.log("error in assigning refs");
        }
      }
    });
  };
};

export const getCommonObject = <T extends object, U extends object>(
  obj1: T,
  obj2: U,
): Partial<T & U> => {
  const result: any = {};

  Object.keys(obj1).forEach((key) => {
    if (key in obj2) {
      result[key] = obj1[key as keyof T];
    }
  });

  return result;
};

export const removeCommaNumbers = <T extends Record<string, any>>(
  obj: T,
): T => {
  const result: Record<string, any> = {};

  Object.keys(obj).forEach((key) => {
    const value = obj[key];

    if (typeof value === "string" && /^[0-9,]+$/.test(value)) {
      const numericString = value.replace(/,/g, "");
      result[key] = !isNaN(Number(numericString)) ? numericString : value;
    } else {
      result[key] = value;
    }
  });

  return result as T;
};
