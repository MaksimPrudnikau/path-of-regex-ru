import type { VendorData } from "../data";
import { EMPTY_LAYOUT } from "../sockets/layout";
import { searchString, type WindowInput, windowTerms } from "./buildVendorRegex";

export function buildVendorSearches(input: WindowInput[], data: VendorData): string[] {
  const windows = input.map((window) => windowTerms(window, data)).filter((terms) => terms.length > 0);
  if (windows.length === 0) return [];
  if (windows.every((terms) => terms.length === 1)) return [searchString([mergedAlternatives(input, data)])];
  return [...new Set(windows.map(searchString))];
}

function mergedAlternatives(input: WindowInput[], data: VendorData): string[] {
  const baseOnly = input.filter((window) => isBaseOnly(window, data));
  const bases = [...new Set(baseOnly.flatMap((window) => window.bases))];
  const others = input.filter((window) => !baseOnly.includes(window));
  const terms = [...(bases.length > 0 ? windowTerms({ ...emptyInput(), bases }, data) : []), ...others.flatMap((window) => windowTerms(window, data))];
  return [...new Set(terms.flat())];
}

function isBaseOnly(window: WindowInput, data: VendorData): boolean {
  const terms = windowTerms(window, data);
  const baseTerms = windowTerms({ ...emptyInput(), bases: window.bases }, data);
  return window.bases.length > 0 && terms.length === 1 && baseTerms.length === 1 && terms[0].join("|") === baseTerms[0].join("|");
}

function emptyInput(): WindowInput {
  return { bases: [], matchBoth: true, mods: {}, sockets: EMPTY_LAYOUT };
}
