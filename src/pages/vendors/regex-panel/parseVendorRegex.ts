import { splitTerms } from "~/pages/flasks/regex-panel/splitRegex";
import { baseById, type VendorData } from "../data";
import { EMPTY_LAYOUT } from "../sockets/layout";
import type { WindowInput } from "./buildVendorRegex";
import { pickMods } from "./pickMods";
import { createRegexLookup, type Token } from "./regexLookup";
import { readTerm } from "./readTerm";

export function parseVendorRegex(text: string, data: VendorData): WindowInput[] | undefined {
  const lookup = createRegexLookup(data);
  const terms = splitTerms(text).map((term) => readTerm(term, lookup)).filter((tokens) => tokens.length > 0);
  if (terms.length === 0) return undefined;

  const baseIds = unique(terms.flat().flatMap((token) => token.baseIds));
  const layouts = unique(terms.flat().flatMap((token) => token.socketIds));
  const affixTerms = terms.map((tokens) => tokens.filter((token) => token.affixes.length > 0)).filter((tokens) => tokens.length > 0);
  const isMixed = terms.some((tokens) => kindsOf(tokens) > 1) || layouts.length > 1;
  const groups = isMixed ? undefined : groupsOf(baseIds);
  const mods = pickMods(affixTerms.flat().map((token) => token.affixes), groups);
  const matchBoth = affixTerms.length > 1 || !hasBothAffixes(affixTerms.flat());

  if (!isMixed) return [{ bases: baseIds, matchBoth, mods, sockets: layouts[0] ?? EMPTY_LAYOUT }];
  return [
    { bases: baseIds, matchBoth: true, mods: {}, sockets: EMPTY_LAYOUT },
    ...layouts.map((sockets) => ({ bases: [], matchBoth: true, mods: {}, sockets })),
    { bases: [], matchBoth: false, mods, sockets: EMPTY_LAYOUT },
  ].filter((window) => window.bases.length > 0 || window.sockets !== EMPTY_LAYOUT || Object.keys(window.mods).length > 0);
}

function kindsOf(tokens: Token[]): number {
  return [tokens.some((token) => token.baseIds.length > 0), tokens.some((token) => token.socketIds.length > 0), tokens.some((token) => token.affixes.length > 0)].filter(Boolean).length;
}

function groupsOf(baseIds: string[]): Set<string> | undefined {
  if (baseIds.length === 0) return undefined;
  return new Set(baseIds.flatMap((id) => baseById.get(id)?.groups ?? []));
}

function hasBothAffixes(tokens: Token[]): boolean {
  const affixes = new Set(tokens.flatMap((token) => token.affixes.map(({ mod }) => mod.affix)));
  return affixes.has("prefix") && affixes.has("suffix");
}

function unique(list: string[]): string[] {
  return [...new Set(list)];
}
