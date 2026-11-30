export type ItemSearchSelection = { include: string[]; exclude: string[] };
export type ItemMatchMode = "any" | "all";

type SearchableItem = { id: string; regex: string };

export function buildItemSearchBatches(
  selection: ItemSearchSelection,
  sortedItems: SearchableItem[],
  maxLength: number,
  matchMode: ItemMatchMode = "any",
): string[] {
  const includeTerms = termsOf(selection.include, sortedItems);
  const excludeTerms = termsOf(selection.exclude, sortedItems);
  const excludeTerm = excludeTerms.length === 0 ? "" : searchTerm(excludeTerms, true);
  if (includeTerms.length === 0) return excludeTerm === "" ? [] : [excludeTerm];
  if (matchMode === "all") return [[...includeTerms.map((term) => searchTerm([term], false)), excludeTerm].filter(Boolean).join(" ")];

  const batches: string[][] = [[]];
  for (const term of includeTerms) {
    const current = batches[batches.length - 1];
    if (current.length > 0 && joined(current, term, excludeTerm).length > maxLength) batches.push([term]);
    else current.push(term);
  }
  return batches.map((batch) => joined(batch, "", excludeTerm));
}

function termsOf(ids: string[], sortedItems: SearchableItem[]): string[] {
  const wanted = new Set(ids);
  return sortedItems.filter((item) => wanted.has(item.id)).map((item) => item.regex);
}

function joined(terms: string[], extra: string, excludeTerm: string): string {
  const include = searchTerm(extra === "" ? terms : [...terms, extra], false);
  return excludeTerm === "" ? include : `${include} ${excludeTerm}`;
}

function searchTerm(terms: string[], exclude: boolean): string {
  return `"${exclude ? "!" : ""}${terms.join("|")}"`;
}
