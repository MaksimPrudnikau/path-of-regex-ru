import type { VendorOption } from "../data";

export function buildVendorRegex(selected: string[], options: VendorOption[]): string {
  const parts = options.filter((option) => selected.includes(option.id)).map((option) => option.regex);
  return parts.length === 0 ? "" : `"${parts.join("|")}"`;
}
