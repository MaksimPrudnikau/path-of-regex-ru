import vendors from "@/data/vendors.json";
import type { Affix, ItemCategory, VendorBase, VendorClass, VendorData, VendorMod } from "./types";

export type * from "./types";

export const vendorData = vendors as VendorData;

export const CATEGORY_LABELS: Record<ItemCategory, string> = {
  weapon: "Оружие",
  armour: "Броня",
  jewellery: "Бижутерия",
};

export const AFFIX_LABELS: Record<Affix, string> = {
  prefix: "Префикс",
  suffix: "Суффикс",
};

export const basesByClass = Map.groupBy(vendorData.bases, (base) => base.class);
export const classById = new Map<string, VendorClass>(vendorData.classes.map((itemClass) => [itemClass.id, itemClass]));
export const baseById = new Map<string, VendorBase>(vendorData.bases.map((base) => [base.id, base]));
export const modById = new Map<string, VendorMod>(vendorData.mods.map((mod) => [mod.id, mod]));

export function classIcon(classId: string): string {
  return `/icons/vendors/${classId}.webp`;
}

export function baseIcon(baseId: string): string {
  return `/icons/vendors/bases/${baseId}.webp`;
}
