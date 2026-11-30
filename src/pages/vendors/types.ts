export type ItemCategory = "weapon" | "armour" | "jewellery";
export type Affix = "prefix" | "suffix";
export type Hands = "one" | "two";

export type VendorClass = {
  id: string;
  name: string;
  category: ItemCategory;
  hands?: Hands;
  groups: string[];
  regex: string;
};

export type VendorBase = {
  id: string;
  name: string;
  class: string;
  groups: string[];
  level: number;
  regex: string;
  overlaps?: string[];
};

export type VendorTier = {
  name: string;
  level: number;
  lines: string[];
  groups: string[];
  regex: string;
  overlaps?: string[];
};

export type VendorMod = {
  id: string;
  affix: Affix;
  groups: string[];
  text: string;
  regex: string | null;
  overlaps?: string[];
  tiers: VendorTier[];
};

export type VendorData = {
  classes: VendorClass[];
  bases: VendorBase[];
  mods: VendorMod[];
};
