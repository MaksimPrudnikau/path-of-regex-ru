import { readFileSync, writeFileSync } from "node:fs";

export const VENDORS_FILE = new URL("../../data/vendors.json", import.meta.url);
export const CORPUS_FILE = new URL("./data/poedb-vendor-texts.json", import.meta.url);

export const SERVICE_LINES = [
  "Редкость: Обычный",
  "Редкость: Волшебный",
  "Редкость: Редкий",
  "Качество: +20% (augmented)",
  "Уровень предмета: 84",
  "Требуется Уровень 68, 120 Сил, 120 Ловк, 120 Инт",
  "Осквернено",
  "Неопознано",
];

const MIN_PART_LENGTH = 4;
const MIN_WORD_PART_LENGTH = 3;
const MAX_REPORTED_CONFLICTS = 3;

export function loadVendors() {
  return JSON.parse(readFileSync(VENDORS_FILE, "utf8"));
}

export function saveVendors(vendors) {
  writeFileSync(VENDORS_FILE, `${JSON.stringify(vendors, null, 1)}\n`);
}

export function loadCorpus() {
  return JSON.parse(readFileSync(CORPUS_FILE, "utf8"));
}

export function corpusLines(corpus) {
  return [...new Set([...corpus.classLines, ...corpus.bases, ...corpus.modLines, ...corpus.affixes.flat(), ...SERVICE_LINES])];
}

export function coverRegex(targets, lines) {
  const others = lines.filter((line) => !targets.includes(line)).map((line) => line.toLowerCase());
  const candidates = targets.flatMap((target) => candidatesOf(target, others));
  const uncovered = new Set(targets);
  const chosen = [];
  while (uncovered.size > 0) {
    const best = bestCandidate(candidates, uncovered);
    if (best === undefined) return undefined;
    chosen.push(best.regex);
    for (const target of best.covers) uncovered.delete(target);
  }
  return chosen.join("|");
}

export function regexProblems(regex, targets, lines) {
  const problems = [];
  for (const flags of ["m", "im"]) {
    const pattern = new RegExp(regex, flags);
    const missed = targets.filter((target) => !pattern.test(target));
    if (missed.length > 0) problems.push(`не находит (${flags}): ${quoted(missed)}`);
  }
  const insensitive = new RegExp(regex, "im");
  const conflicts = lines.filter((line) => !targets.includes(line) && insensitive.test(line));
  if (conflicts.length > 0) problems.push(`совпадает с чужим текстом (${conflicts.length}): ${quoted(conflicts)}`);
  return problems;
}

function candidatesOf(target, others) {
  const lower = target.toLowerCase();
  const found = [];
  for (let start = 0; start < lower.length; start++) {
    for (let end = start + MIN_PART_LENGTH; end <= lower.length; end++) {
      const part = lower.slice(start, end);
      if (part.includes("#") || hasShortWordPart(part)) continue;
      if (others.every((other) => !other.includes(part))) found.push({ part, text: target.slice(start, end) });
    }
  }
  return found;
}

function bestCandidate(candidates, uncovered) {
  let best;
  for (const candidate of candidates) {
    const covers = [...uncovered].filter((target) => target.toLowerCase().includes(candidate.part));
    if (covers.length === 0) continue;
    const regex = escapeRegex(candidate.text);
    const isBetter = !best || covers.length > best.covers.length || (covers.length === best.covers.length && regex.length < best.regex.length);
    if (isBetter) best = { covers, regex };
  }
  return best;
}

function hasShortWordPart(part) {
  const words = part.split(/[\s,]+/);
  return words.length > 1 && [words[0], words.at(-1) ?? ""].some((word) => word.length < MIN_WORD_PART_LENGTH);
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function quoted(lines) {
  return lines.slice(0, MAX_REPORTED_CONFLICTS).map((line) => `«${line}»`).join(", ");
}
