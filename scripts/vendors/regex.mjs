import { affixForms, baseEndings, classLine, owners, SERVICE_LINES, skeleton } from "./lib.mjs";

const MAX_REPORTED_CONFLICTS = 3;
const MAGIC_RARITY = "Редкость: Волшебный";
const NORMAL_RARITY = "Редкость: Обычный";

export function createMatcher(vendors, corpus) {
  const entries = itemEntries(vendors, corpus);
  const starts = [];
  let length = 0;
  for (const entry of entries) {
    starts.push(length);
    length += entry.text.length + 1;
  }
  const big = entries.map((entry) => entry.text).join("\n");
  const bigLower = big.toLowerCase();
  const byOwner = new Map();
  for (const entry of entries) {
    for (const owner of entry.owners) byOwner.set(owner, [...(byOwner.get(owner) ?? []), entry]);
  }

  function entryAt(position) {
    let low = 0;
    let high = starts.length - 1;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (starts[middle] <= position) low = middle;
      else high = middle - 1;
    }
    return entries[low];
  }

  function literalPositions(part) {
    const found = [];
    for (let index = bigLower.indexOf(part); index !== -1; index = bigLower.indexOf(part, index + 1)) found.push(index);
    return found;
  }

  function positions(candidate) {
    if (/^[а-яё :,-]+$/i.test(candidate)) return literalPositions(candidate.toLowerCase());
    return [...big.matchAll(new RegExp(candidate, "gim"))].map((match) => match.index + match[0].length - 1);
  }

  function foreignEntries(candidate, allowed) {
    return [...new Set(positions(candidate).map(entryAt))].filter((entry) => !entry.owners.includes(allowed));
  }

  function missedEntries(candidate, must, flags) {
    const pattern = new RegExp(candidate, flags);
    return (byOwner.get(must) ?? []).filter((entry) => !pattern.test(entry.text));
  }

  function closest(candidates, must, allowed, tolerated = []) {
    let best = null;
    for (const regex of [...new Set(candidates)].sort((a, b) => a.length - b.length)) {
      if (missedEntries(regex, must, "m").length > 0 || missedEntries(regex, must, "im").length > 0) continue;
      const foreign = foreignEntries(regex, allowed);
      if (foreign.length === 0) return { overlaps: [], regex };
      if (foreign.some((entry) => !tolerated.includes(entry.kind))) continue;
      const found = { overlaps: [...new Set(foreign.map((entry) => entry.label))], rank: overlapRank(foreign), regex };
      if (best === null || found.rank < best.rank) best = found;
    }
    return best && { overlaps: best.overlaps, regex: best.regex };
  }

  return {
    closest,
    neighbours(part, allowed, side, size = 1) {
      const pattern = part.startsWith("#") ? new RegExp(`\\d${escapeRegex(part.slice(1))}`, "gi") : new RegExp(escapeRegex(part), "gi");
      const found = new Set();
      for (const match of bigLower.matchAll(pattern)) {
        const index = match.index;
        if (entryAt(index).owners.includes(allowed)) continue;
        const end = index + match[0].length;
        const context = side === "before" ? bigLower.slice(Math.max(0, index - size), index) : bigLower.slice(end, end + size);
        const digits = context.replace(/\d/g, "#");
        found.add(side === "after" ? digits.replace(/\n.*/s, "\n").padEnd(1, "\n") : digits.padStart(size, "\n").replace(/.*\n/s, (rest) => "\n".repeat(rest.length)));
      }
      return [...found].sort();
    },
    problems(regex, must, allowed, tolerated = []) {
      const problems = [];
      for (const flags of ["m", "im"]) {
        const missed = missedEntries(regex, must, flags);
        if (missed.length > 0) problems.push(`не находит «${missed[0].text}» (${flags === "m" ? "с регистром" : "без регистра"})`);
      }
      const conflicts = foreignEntries(regex, allowed).filter((entry) => !tolerated.includes(entry.label));
      if (conflicts.length > 0) {
        const shown = conflicts.slice(0, MAX_REPORTED_CONFLICTS).map((entry) => `«${entry.text}»`).join(", ");
        problems.push(`совпадает с чужим текстом (${conflicts.length}): ${shown}`);
      }
      return problems;
    },
    shortest(candidates, must, allowed) {
      return closest(candidates, must, allowed)?.regex ?? null;
    },
  };
}

function itemEntries(vendors, corpus) {
  const entries = [];
  const ownedTexts = new Set();
  const add = (text, kind, label, ...entryOwners) => {
    ownedTexts.add(skeleton(text));
    entries.push(entry(text, kind, label, entryOwners));
  };
  const covering = coveringMods(vendors.mods);
  for (const itemClass of vendors.classes) add(classLine(itemClass.name), "line", itemClass.name, owners.classLine(itemClass.id), owners.class(itemClass.id));
  for (const base of vendors.bases) {
    for (const text of [base.name, `${NORMAL_RARITY} ${base.name}`, `${MAGIC_RARITY} ${base.name}`]) add(text, "name", base.name, owners.base(base), owners.class(base.class));
  }
  for (const mod of vendors.mods) {
    for (const tier of mod.tiers) {
      for (const text of tierTexts(vendors, mod, tier)) add(text, "name", tier.name, owners.tier(mod, tier));
      tier.lines.forEach((line, index) => add(line, "line", skeleton(line), owners.mod(mod), ...covering.get(`${mod.id}:${index}`)));
    }
  }
  for (const text of [...corpus.texts, ...SERVICE_LINES]) {
    if (!ownedTexts.has(skeleton(text))) entries.push(entry(text, "text", skeleton(text), []));
  }
  return entries;
}

function tierTexts(vendors, mod, tier) {
  if (mod.affix === "prefix") return affixForms(tier, mod.affix).flatMap((form) => [`${form} `, `${MAGIC_RARITY} ${form} `]);
  return baseEndings(vendors, tier).map((ending) => `${ending} ${tier.name}`);
}

function entry(text, kind, label, owners) {
  return { kind, label, owners, text: rolled(text) };
}

function overlapRank(foreign) {
  const count = (kind) => new Set(foreign.filter((entry) => entry.kind === kind).map((entry) => entry.label)).size;
  return count("line") * 1e6 + count("text") * 1e3 + count("name");
}

function escapeRegex(text) {
  return text.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function rolled(text) {
  return text.replace(/\((\d+(?:\.\d+)?)—\d+(?:\.\d+)?\)/g, "$1");
}

function coveringMods(mods) {
  const textLines = (mod) => mod.text.split("\n");
  const covering = new Map();
  for (const mod of mods) {
    textLines(mod).forEach((line, index) => {
      const covered = mods.filter((other) => textLines(other).includes(line) && textLines(other).every((text) => textLines(mod).includes(text)));
      covering.set(`${mod.id}:${index}`, covered.map((other) => owners.modLine(other, textLines(other).indexOf(line))));
    });
  }
  return covering;
}
