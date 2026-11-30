import { splitAlternatives } from "~/pages/flasks/regex-panel/splitRegex";
import { parseSocketRegex } from "../sockets/parseSocketRegex";
import type { RegexLookup, Token } from "./regexLookup";

const MAX_JOINED_ALTERNATIVES = 8;

export function readTerm(term: string, lookup: RegexLookup): Token[] {
  const alternatives = splitAlternatives(term);
  const tokens: Token[] = [];
  let index = 0;
  while (index < alternatives.length) {
    const layout = parseSocketRegex(alternatives[index]);
    if (layout !== undefined) {
      tokens.push({ affixes: [], baseIds: [], socketIds: [layout] });
      index++;
      continue;
    }
    const found = longestToken(alternatives, index, lookup);
    if (found === undefined) {
      index++;
      continue;
    }
    tokens.push(found.token);
    index += found.length;
  }
  return tokens;
}

function longestToken(alternatives: string[], start: number, lookup: RegexLookup): { token: Token; length: number } | undefined {
  for (let length = Math.min(MAX_JOINED_ALTERNATIVES, alternatives.length - start); length > 0; length--) {
    const token = lookup.get(alternatives.slice(start, start + length).join("|"));
    if (token !== undefined) return { length, token };
  }
  return undefined;
}
