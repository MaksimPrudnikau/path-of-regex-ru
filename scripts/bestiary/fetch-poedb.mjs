import { mkdirSync, writeFileSync } from "node:fs";
import { CORPUS_FILE, corpusNames, saveBestiary, shortestUniqueRegex } from "./lib.mjs";
import { bestiaryModNames, fetchPage, monsterNames, parseBeast, parseRecipes, poedbUrl, recipeBeastIds } from "./poedb.mjs";

const recipeRows = recipeBeastIds(await fetchPoedb("Bestiary_Recipe", "us"));
const recipes = parseRecipes(await fetchPoedb("Bestiary_Recipe")).filter((recipe) => recipe.beasts.length === 0);
const beasts = new Map();

for (let index = 0; index < redBeastIds().length; index++) {
  const id = redBeastIds()[index];
  const html = await fetchPoedb(id);
  beasts.set(id, { ...parseBeast(html), color: "red", id });
  mergeRecipes(recipes, parseRecipes(html));
}

if (recipes.length < recipeRows.length) {
  fail(`на русских страницах ${recipes.length} рецептов, а в английском списке ${recipeRows.length}`);
}

const incomplete = [...beasts.values()].filter((beast) => !beast.name || !beast.group || !beast.family);
if (incomplete.length > 0) fail(`у зверей нет имени, группы или семейства: ${incomplete.map((beast) => beast.id).join(", ")}`);

const monsterPages = [await fetchPoedb("Beast"), await fetchPoedb("Monsters")];
const corpus = {
  mods: sortedUnique(bestiaryModNames(await fetchPoedb("Bestiary"))),
  monsters: sortedUnique(monsterPages.flatMap(monsterNames)),
};
mkdirSync(new URL(".", CORPUS_FILE), { recursive: true });
writeFileSync(CORPUS_FILE, `${JSON.stringify(corpus, null, 1)}\n`);

const list = [...beasts.values()];
const names = corpusNames(corpus, list);
for (const beast of list) beast.regex = shortestUniqueRegex(beast.name, names);
list.sort((a, b) => a.family.localeCompare(b.family, "ru") || a.name.localeCompare(b.name, "ru"));
saveBestiary({ beasts: list, recipes });

console.log(`красных зверей: ${list.length}, рецептов: ${recipes.length}, имён в эталоне: ${names.size}`);

function redBeastIds() {
  return [...new Set([...recipeRows.flat(), ...recipes.flatMap((recipe) => recipe.beasts)])];
}

function mergeRecipes(target, found) {
  for (const recipe of found) {
    const isKnown = target.some((known) => known.category === recipe.category && known.title === recipe.title);
    if (!isKnown) target.push(recipe);
  }
  return target;
}

async function fetchPoedb(slug, lang) {
  const body = await fetchPage(poedbUrl(slug, lang));
  if (typeof body === "string") return body;
  fail(body.error);
}

function sortedUnique(names) {
  return [...new Set(names)].sort((a, b) => a.localeCompare(b, "ru"));
}

function fail(message) {
  console.error(`[bestiary:fetch] ${message}. Проверь вёрстку poedb.tw и обнови парсер в scripts/bestiary/poedb.mjs`);
  throw new Error(message);
}
