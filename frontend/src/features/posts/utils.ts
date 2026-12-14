export const getPostDisplayName = (name: string | null | undefined) => {
  const displayName = (name ?? "")
    .replace(/\s*(?:[-–—]\s*)?[#＃][0-9۰-۹]+\s*$/u, "")
    .trim();

  return displayName || "پست بدون نام";
};
