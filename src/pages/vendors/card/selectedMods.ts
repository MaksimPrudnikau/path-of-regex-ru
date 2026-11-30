import type { VendorWindow } from "../context";
import { type Affix, modById, type VendorMod, vendorData } from "../data";

export function selectedMods(window: VendorWindow, affix: Affix): VendorMod[] {
  return Object.keys(window.mods).flatMap((id) => {
    const mod = modById.get(id);
    return mod?.affix === affix ? [mod] : [];
  });
}

export function availableMods(groups: string[] | undefined, affix: Affix): VendorMod[] {
  return vendorData.mods.filter((mod) => mod.affix === affix && fits(mod.groups, groups));
}

export function visibleTiers(mod: VendorMod, groups: string[] | undefined): number[] {
  return mod.tiers.flatMap((tier, index) => (fits(tier.groups, groups) ? [index] : []));
}

function fits(own: string[], groups: string[] | undefined): boolean {
  return groups === undefined || own.some((group) => groups.includes(group));
}
