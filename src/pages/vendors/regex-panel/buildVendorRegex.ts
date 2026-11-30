import type { VendorWindow } from "../context/context";
import type { Affix, VendorData, VendorMod } from "../data";
import { layoutCodes } from "../sockets/layout";
import { maxSockets } from "../sockets/maxSockets";
import { layoutRegex } from "../sockets/socketRegex";

export const MAX_REGEX_LENGTH = 250;

export type WindowInput = Pick<VendorWindow, "bases" | "sockets" | "mods" | "matchBoth">;

export function buildVendorRegex(input: WindowInput, data: VendorData): string {
  return searchString(windowTerms(input, data));
}

export function windowTerms(input: WindowInput, data: VendorData): string[][] {
  const prefixes = affixAlternatives(input, data, "prefix");
  const suffixes = affixAlternatives(input, data, "suffix");
  const affixTerms = input.matchBoth ? [prefixes, suffixes] : [[...prefixes, ...suffixes]];
  return [baseAlternatives(input, data), socketAlternatives(input), ...affixTerms].filter((alternatives) => alternatives.length > 0);
}

export function searchString(terms: string[][]): string {
  return terms.map((alternatives) => `"${alternatives.join("|")}"`).join(" ");
}

export function tierAlternatives(mod: VendorMod, tiers: number[]): string[] {
  const chosen = tiers.length === 0 ? mod.tiers : mod.tiers.filter((_, index) => tiers.includes(index));
  const names = [...new Set(chosen.map((tier) => tier.regex))];
  return tiers.length === 0 && mod.regex !== null ? [mod.regex] : names;
}

function baseAlternatives(input: WindowInput, data: VendorData): string[] {
  const selected = new Set(input.bases);
  const missingClasses = new Set(data.bases.filter((base) => !selected.has(base.id)).map((base) => base.class));
  const fullClasses = data.classes.filter((itemClass) => !missingClasses.has(itemClass.id));
  const covered = new Set(fullClasses.map((itemClass) => itemClass.id));
  const partial = data.bases.filter((base) => selected.has(base.id) && !covered.has(base.class));
  return [...new Set([...fullClasses.map((itemClass) => itemClass.regex), ...partial.map((base) => base.regex)])];
}

function socketAlternatives(input: WindowInput): string[] {
  const codes = layoutCodes(input.sockets, maxSockets(input.bases));
  return codes.length === 0 ? [] : [layoutRegex(codes)];
}

function affixAlternatives(input: WindowInput, data: VendorData, affix: Affix): string[] {
  const mods = data.mods.filter((mod) => mod.affix === affix && input.mods[mod.id] !== undefined);
  return [...new Set(mods.flatMap((mod) => tierAlternatives(mod, input.mods[mod.id])))];
}
