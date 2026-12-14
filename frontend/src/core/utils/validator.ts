export const isMobileNumber = (data: string) => {
  return new RegExp(/^09\d{9}$/g).test(data);
};

export const isTelephoneNumber = (phone: string): boolean => {
  return /^0\d{10}$/.test(phone);
};

export const isNationalCode = (code: string): boolean => {
  if (!/^\d{10}$/.test(code)) return false;
  if (/^(\d)\1{9}$/.test(code)) return false;

  const check = +code[9];
  const sum = code
    .split("")
    .slice(0, 9)
    .reduce((acc, digit, index) => acc + +digit * (10 - index), 0);
  const remainder = sum % 11;

  return remainder < 2 ? check === remainder : check === 11 - remainder;
};

export const isNumeric = (data: string) => {
  return new RegExp(/^[0-9]*$/).test(data);
};
