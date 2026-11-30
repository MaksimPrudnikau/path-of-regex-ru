import type { VendorData, VendorMod } from "../data";

export type AffixMatch = { mod: VendorMod; tier: number | null };

export type Token = {
  baseIds: string[];
  socketIds: string[];
  affixes: AffixMatch[];
};

export type RegexLookup = Map<string, Token>;

const lookups = new WeakMap<VendorData, RegexLookup>();

export function createRegexLookup(data: VendorData): RegexLookup {
  const cached = lookups.get(data);
  if (cached !== undefined) return cached;
  const lookup: RegexLookup = new Map();
  lookups.set(data, lookup);
  const token = (regex: string) => {
    const known = lookup.get(regex) ?? { affixes: [], baseIds: [], socketIds: [] };
    lookup.set(regex, known);
    return known;
  };

  for (const itemClass of data.classes) {
    token(itemClass.regex).baseIds.push(...data.bases.filter((base) => base.class === itemClass.id).map((base) => base.id));
  }
  for (const base of data.bases) token(base.regex).baseIds.push(base.id);
  for (const mod of data.mods) {
    if (mod.regex !== null) token(mod.regex).affixes.push({ mod, tier: null });
    mod.tiers.forEach((tier, index) => token(tier.regex).affixes.push({ mod, tier: index }));
  }

  return lookup;
}
