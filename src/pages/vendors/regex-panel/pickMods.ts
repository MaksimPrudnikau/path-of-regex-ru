import type { VendorMod } from "../data";
import type { AffixMatch } from "./regexLookup";

export function pickMods(choices: AffixMatch[][], groups: ReadonlySet<string> | undefined): Record<string, number[]> {
  const picked = new Map<VendorMod, Set<number | null>>();

  for (const choice of choices) {
    for (const { mod, tier } of fitting(choice, groups)) {
      picked.set(mod, (picked.get(mod) ?? new Set()).add(tier));
    }
  }

  return Object.fromEntries([...picked].map(([mod, tiers]) => [mod.id, tierList(tiers)]));
}

function fitting(choice: AffixMatch[], groups: ReadonlySet<string> | undefined): AffixMatch[] {
  if (groups === undefined) return choice.slice(0, 1);
  const suitable = choice.filter(({ mod, tier }) => (tier === null ? mod.groups : mod.tiers[tier].groups).some((group) => groups.has(group)));
  return suitable.length === 0 ? choice.slice(0, 1) : suitable;
}

function tierList(tiers: Set<number | null>): number[] {
  const indexes = [...tiers].filter((tier) => tier !== null).sort((a, b) => a - b);
  return tiers.has(null) ? [] : indexes;
}
