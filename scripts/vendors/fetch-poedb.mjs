import { mkdirSync, writeFileSync } from "node:fs";
import { fetchPage, poedbUrl } from "../bestiary/poedb.mjs";
import { buildVendors } from "./build.mjs";
import { CORPUS_FILE, saveVendors } from "./lib.mjs";
import { classLine } from "./options.mjs";
import { ARMOUR_PAGES, BOOTS_PAGES, isPlural, pageData, WEAPON_PAGES } from "./poedb.mjs";

const classLines = new Set();
const bases = new Set();
const modLines = new Set();
const affixes = new Map();

for (const slug of [...WEAPON_PAGES, ...ARMOUR_PAGES]) {
  const page = pageData(await fetchPoedb(slug));
  if (page.mods.length === 0) fail(`на странице ${slug} нет модов`);
  if (WEAPON_PAGES.includes(slug)) classLines.add(classLine(page.className));
  if (BOOTS_PAGES.includes(slug)) {
    const singular = page.bases.filter((base) => !isPlural(base));
    if (singular.length > 0) fail(`у ботинок есть базы не во множественном числе: ${singular.join(", ")}`);
  }
  for (const base of page.bases) bases.add(base);
  for (const mod of page.mods) {
    for (const line of mod.lines) modLines.add(line);
    affixes.set(mod.forms.join("|"), mod.forms);
  }
}
for (const className of ["Щиты", "Перчатки", "Шлемы", "Нательные доспехи", "Сапоги", "Кольца", "Амулеты", "Пояса", "Колчаны"]) {
  classLines.add(classLine(className));
}

const corpus = {
  affixes: [...affixes.values()].sort((a, b) => a[0].localeCompare(b[0], "ru")),
  bases: sorted(bases),
  classLines: sorted(classLines),
  modLines: sorted(modLines),
};
mkdirSync(new URL(".", CORPUS_FILE), { recursive: true });
writeFileSync(CORPUS_FILE, `${JSON.stringify(corpus, null, 1)}\n`);

const vendors = buildVendors(corpus);
saveVendors(vendors);
console.log(`групп: ${vendors.groups.length}, вариантов: ${vendors.groups.flatMap((group) => group.options).length}, строк в эталоне: ${modLines.size}`);

async function fetchPoedb(slug) {
  const body = await fetchPage(poedbUrl(slug));
  if (typeof body === "string") return body;
  fail(body.error);
}

function sorted(values) {
  return [...values].sort((a, b) => a.localeCompare(b, "ru"));
}

function fail(message) {
  console.error(`[vendors:fetch] ${message}. Проверь вёрстку poedb.tw и обнови парсер в scripts/vendors/poedb.mjs`);
  throw new Error(message);
}
