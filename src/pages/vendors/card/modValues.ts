import type { VendorMod, VendorTier } from "../data";

type Range = [low: number, high: number];

export function includedValues(mod: VendorMod, tiers: number[]): string {
  const index = varyingIndex(mod);
  const chosen = tiers.length === 0 ? mod.tiers : mod.tiers.filter((_, position) => tiers.includes(position));
  const ranges = chosen.map((tier) => tierRanges(tier)[index]).filter((range) => range !== undefined);
  if (ranges.length === 0) return "";
  return `${formatRange(spanOf(ranges))}${unitOf(mod, index)}`;
}

function varyingIndex(mod: VendorMod): number {
  const ranges = mod.tiers.map(tierRanges);
  const index = ranges[0].findIndex((range, position) => ranges.some((tier) => tier[position]?.join() !== range.join()));
  return Math.max(index, 0);
}

function unitOf(mod: VendorMod, index: number): string {
  return (mod.text.split("#")[index + 1] ?? "").startsWith("%") ? "%" : "";
}

function tierRanges(tier: VendorTier): Range[] {
  return tier.lines.flatMap((line) =>
    [...line.matchAll(/\((\d+(?:\.\d+)?)—(\d+(?:\.\d+)?)\)|\d+(?:\.\d+)?/g)].map(
      (match): Range => (match[1] === undefined ? [Number(match[0]), Number(match[0])] : [Number(match[1]), Number(match[2])]),
    ),
  );
}

function spanOf(ranges: Range[]): Range {
  return [Math.min(...ranges.map((range) => range[0])), Math.max(...ranges.map((range) => range[1]))];
}

function formatRange([low, high]: Range): string {
  return low === high ? `${low}` : `${low}-${high}`;
}
