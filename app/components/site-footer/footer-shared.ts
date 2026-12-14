export const inquiryEmail = "hello@pressmagazine.com.tr";
export const septemberHref = "https://www.septembercompany.com/";
export const siteUrlLabel = "pressmagazine.com.tr";
export const instagramHandle = "@pressmagazine.tr";

export function toStrings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}
