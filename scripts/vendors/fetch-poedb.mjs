import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { fetchPage, poedbUrl } from "../bestiary/poedb.mjs";
import { withRegex } from "./build.mjs";
import { CORPUS_FILE, saveVendors, skeleton } from "./lib.mjs";
import { CLASSES, pageData } from "./poedb.mjs";

const ICONS_DIR = new URL("../../public/icons/vendors/", import.meta.url);
const BASE_ICONS_DIR = new URL("bases/", ICONS_DIR);
const PARALLEL_DOWNLOADS = 16;

const classes = [];
const bases = [];
const groups = new Map();
const texts = new Set();

for (const itemClass of CLASSES) {
  const classBases = [];
  for (const page of itemClass.pages) {
    const data = pageData(await fetchPoedb(page));
    if (data === undefined || data.mods.length === 0) fail(`на странице ${page} нет модов`);
    if (data.bases.length === 0) fail(`на странице ${page} нет баз`);
    const group = page.toLowerCase();
    for (const base of data.bases.filter((item) => /[а-яё]/i.test(item.name))) addBase(classBases, base, itemClass.id, group);
    for (const mod of data.mods) addMod(mod, group);
    for (const text of data.texts) texts.add(text);
  }
  const icon = classBases.toSorted((a, b) => a.level - b.level)[0].icon;
  await saveIcon(new URL(`${itemClass.id}.webp`, ICONS_DIR), icon, `класса ${itemClass.id}`);
  const newBases = classBases.filter((base) => !bases.some((known) => known.id === base.id));
  await saveBaseIcons(newBases);
  bases.push(...newBases.map(({ icon: _, ...base }) => base));
  classes.push({
    category: itemClass.category,
    groups: itemClass.pages.map((page) => page.toLowerCase()),
    ...(itemClass.hands === undefined ? {} : { hands: itemClass.hands }),
    id: itemClass.id,
    name: itemClass.name,
  });
}

const corpus = { texts: [...texts].sort((a, b) => a.localeCompare(b, "ru")) };
mkdirSync(new URL(".", CORPUS_FILE), { recursive: true });
writeFileSync(CORPUS_FILE, `${JSON.stringify(corpus, null, 1)}\n`);

const mods = withUniqueIds([...groups.values()].map(toMod));
const vendors = withRegex({ bases, classes, mods }, corpus);
saveVendors(vendors);
const withoutText = vendors.mods.filter((mod) => mod.regex === null).length;
console.log(`классов: ${classes.length}, баз: ${bases.length}, модов: ${mods.length} (без regex по тексту ${withoutText}), строк в эталоне: ${corpus.texts.length}`);

function addBase(classBases, base, classId, group) {
  const known = classBases.find((item) => item.id === base.id);
  if (known === undefined) classBases.push({ ...base, class: classId, groups: [group] });
  else known.groups.push(group);
}

function addMod(mod, group) {
  const text = mod.lines.map(skeleton).join("\n");
  const key = `${mod.affix}:${text}`;
  const entry = groups.get(key) ?? { affix: mod.affix, families: new Set(), groups: new Set(), text, tiers: new Map() };
  entry.families.add(mod.family);
  entry.groups.add(group);
  const tier = entry.tiers.get(mod.name) ?? { groups: new Set(), level: mod.level, lines: mod.lines, name: mod.name };
  tier.level = Math.min(tier.level, mod.level);
  tier.groups.add(group);
  entry.tiers.set(mod.name, tier);
  groups.set(key, entry);
}

function toMod(entry) {
  const tiers = [...entry.tiers.values()].sort((a, b) => b.level - a.level).map((tier) => ({ ...tier, groups: [...tier.groups] }));
  return {
    affix: entry.affix,
    groups: [...entry.groups],
    id: `${[...entry.families].join("+")}/${tiers.at(-1).name}`,
    text: entry.text,
    tiers,
  };
}

function withUniqueIds(list) {
  const seen = new Map();
  return list.map((mod) => {
    const count = seen.get(mod.id) ?? 0;
    seen.set(mod.id, count + 1);
    return count === 0 ? mod : { ...mod, id: `${mod.id}/${count + 1}` };
  });
}

async function saveBaseIcons(list) {
  for (let start = 0; start < list.length; start += PARALLEL_DOWNLOADS) {
    const chunk = list.slice(start, start + PARALLEL_DOWNLOADS);
    await Promise.all(chunk.map((base) => saveIcon(new URL(`${base.id}.webp`, BASE_ICONS_DIR), base.icon, `базы ${base.id}`)));
  }
}

async function saveIcon(file, url, title) {
  if (url === undefined) fail(`у ${title} нет иконки`);
  if (existsSync(file)) return;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) fail(`не скачалась иконка ${url}: ${res.status}`);
  mkdirSync(new URL(".", file), { recursive: true });
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
}

async function fetchPoedb(slug) {
  const body = await fetchPage(poedbUrl(slug));
  if (typeof body === "string") return body;
  fail(body.error);
}

function fail(message) {
  console.error(`[vendors:fetch] ${message}. Проверь вёрстку poedb.tw и обнови парсер в scripts/vendors/poedb.mjs`);
  throw new Error(message);
}
