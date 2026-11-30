import { affixForms, affixStem, baseEndings, classLine, owners } from "./lib.mjs";
import { lineEndParts, nameParts, plainParts, stemParts, suffixParts } from "./candidates.mjs";
import { createMatcher } from "./regex.mjs";

export function withRegex(vendors, corpus) {
  const matcher = createMatcher(vendors, corpus);
  const context = nextContext(vendors);
  const result = {
    bases: vendors.bases.map((base) => ({ ...base, ...withOverlaps(baseRegex(matcher, base, context)) })),
    classes: vendors.classes.map((itemClass) => ({ ...itemClass, regex: classRegex(matcher, itemClass) })),
    mods: vendors.mods.map((mod) => ({
      ...mod,
      ...withOverlaps(modRegex(matcher, mod, context)),
      tiers: mod.tiers.map((tier) => ({ ...tier, ...withOverlaps(tierRegex(matcher, vendors, mod, tier)) })),
    })),
  };
  const missing = [...result.bases, ...result.classes, ...result.mods.flatMap((mod) => mod.tiers)].filter((item) => item.regex === null);
  if (missing.length > 0) fail(`не удалось подобрать regex: ${missing.map((item) => item.name).join(", ")}`);
  return result;
}

export function nextContext(vendors) {
  const lines = vendors.mods.flatMap((mod) => mod.text.split("\n"));
  const lineStarts = [...new Set([...lines, "-"].map((line) => ` ${line.slice(0, 3).toLowerCase()}`))];
  const suffixes = vendors.mods.filter((mod) => mod.affix === "suffix").flatMap((mod) => mod.tiers.map((tier) => ` ${tier.name.slice(0, 3)}`));
  return { afterBase: ["\n", ...lineStarts, ...new Set(suffixes)], afterLine: ["\n", ...lineStarts] };
}

export function baseRegex(matcher, base, context) {
  const owner = owners.base(base);
  return matcher.closest(nameParts(matcher, base.name, owner, context.afterBase), owner, owner, ["name", "text"]);
}

export function classRegex(matcher, itemClass) {
  return matcher.shortest(plainParts(classLine(itemClass.name), true), owners.classLine(itemClass.id), owners.class(itemClass.id));
}

export function modRegex(matcher, mod, context) {
  const found = mod.text
    .split("\n")
    .map((line, index) => {
      const owner = owners.modLine(mod, index);
      return matcher.closest([...plainParts(line), ...lineEndParts(matcher, line, owner, context.afterLine)], owner, owner, ["text"]);
    })
    .filter((item) => item !== null)
    .sort((a, b) => a.overlaps.length - b.overlaps.length || a.regex.length - b.regex.length);
  return found[0] ?? null;
}

export function tierRegex(matcher, vendors, mod, tier) {
  const owner = owners.tier(mod, tier);
  const stem = affixStem(tier, mod.affix);
  const candidates =
    mod.affix === "prefix"
      ? [...plainParts(stem, true), ...stemParts(matcher, stem, owner, affixForms(tier, mod.affix))]
      : [...plainParts(stem), ...suffixParts(matcher, stem, owner, baseEndings(vendors, tier))];
  return matcher.closest(candidates, owner, owner, ["name", "text", "line"]);
}

function withOverlaps(found) {
  if (found === null) return { regex: null };
  return found.overlaps.length === 0 ? { regex: found.regex } : { overlaps: found.overlaps, regex: found.regex };
}

function fail(message) {
  console.error(`[vendors] ${message}. Проверь эталон poedb в scripts/vendors/data и правила в scripts/vendors/regex.mjs`);
  throw new Error(message);
}
