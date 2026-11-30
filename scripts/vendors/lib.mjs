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

const ADJECTIVE_ENDING = /(ый|ий|ой)(ся)?$/;

export function loadVendors() {
  return JSON.parse(readFileSync(VENDORS_FILE, "utf8"));
}

export function saveVendors(vendors) {
  writeFileSync(VENDORS_FILE, `${JSON.stringify(vendors, null, 1)}\n`);
}

export function loadCorpus() {
  return JSON.parse(readFileSync(CORPUS_FILE, "utf8"));
}

export function skeleton(line) {
  return line.replace(/\(\d+(?:\.\d+)?—\d+(?:\.\d+)?\)|\d+(?:\.\d+)?/g, "#");
}

export function classLine(name) {
  return `Класс предмета: ${name}`;
}

export function affixStem(tier, affix) {
  return affix === "prefix" ? tier.name.replace(ADJECTIVE_ENDING, "") : tier.name;
}

export function affixForms(tier, affix) {
  const match = ADJECTIVE_ENDING.exec(tier.name);
  if (affix === "suffix" || match === null) return [tier.name];
  const stem = affixStem(tier, affix);
  const reflexive = match[2] ?? "";
  return [...new Set(adjectiveEndings(stem, match[1]).map((ending) => `${stem}${ending}${reflexive}`))];
}

function adjectiveEndings(stem, masculine) {
  const last = stem.at(-1);
  const isVelar = "гкх".includes(last);
  const isSibilant = "жшщч".includes(last);
  if (masculine === "ый") return ["ый", "ая", "ое", "ые"];
  if (masculine === "ой") return ["ой", "ая", "ое", isVelar || isSibilant ? "ие" : "ые"];
  if (isVelar) return ["ий", "ая", "ое", "ие"];
  if (isSibilant) return ["ий", "ая", "ее", "ие"];
  return ["ий", "яя", "ее", "ие"];
}

export function baseEndings(vendors, tier) {
  const bases = vendors.bases.filter((base) => base.groups.some((group) => tier.groups.includes(group)));
  return [...new Set(bases.map((base) => base.name.slice(-2)))];
}

export const owners = {
  base: (base) => `base:${base.id}`,
  class: (id) => `class:${id}`,
  classLine: (id) => `class-line:${id}`,
  mod: (mod) => `mod:${mod.id}`,
  modLine: (mod, index) => `mod-line:${mod.id}:${index}`,
  tier: (mod, tier) => `tier:${mod.affix}:${tier.name}`,
};
