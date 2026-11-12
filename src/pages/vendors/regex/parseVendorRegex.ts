import type { VendorOption } from "../data";

export function parseVendorRegex(text: string, options: VendorOption[]): string[] | undefined {
  const byLength = options.toSorted((a, b) => b.regex.length - a.regex.length);
  const found = splitTerms(text).flatMap((term) => optionsInTerm(term, byLength));
  return found.length === 0 ? undefined : [...new Set(found)];
}

function optionsInTerm(term: string, byLength: VendorOption[]): string[] {
  const found: string[] = [];
  let position = 0;
  while (position < term.length) {
    const option = byLength.find((candidate) => startsOptionAt(term, position, candidate.regex));
    if (option === undefined) {
      const next = term.indexOf("|", position);
      position = next === -1 ? term.length : next + 1;
      continue;
    }
    found.push(option.id);
    position += option.regex.length + 1;
  }
  return found;
}

function startsOptionAt(term: string, position: number, regex: string): boolean {
  const end = position + regex.length;
  return term.startsWith(regex, position) && (end === term.length || term[end] === "|");
}

function splitTerms(text: string): string[] {
  const quoted = [...text.matchAll(/"([^"]*)"/g)].map((match) => match[1]);
  if (quoted.length > 0) return quoted;
  const term = text.trim();
  return term === "" ? [] : [term];
}
