// Сквозная проверка: собирает карты из реальных строк модов, строит строку поиска настоящим buildRegex
// и вычисляет подсветку так, как это делает игра. Проверяет оба режима регистра и оба способа склейки строк.
//
//   npx tsx scripts/map-regex/simulate.ts [mods.json]   (по умолчанию — моды из data/maps.sqlite)
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { buildRegex } from "~/pages/maps/regex-area/context/buildRegex";
import { initialMapsContextState, type MapsStore } from "~/pages/maps/context/maps";
import { loadPoedb, levels, matchMods, visible } from "./lib.mjs";

type Source = { tier: string; lines: string[] };
type Mod = { id: number; regex: string; sources: Source[] };

function loadDbMods() {
  if (process.argv[2]) return JSON.parse(readFileSync(process.argv[2], "utf8"));
  const db = new DatabaseSync(new URL("../../data/maps.sqlite", import.meta.url).pathname, { readOnly: true });
  try {
    return db.prepare("select id, name, rank, regex from maps order by id").all();
  } finally {
    db.close();
  }
}

/** Вычисляет подсветку предмета строкой поиска PoE: термы в кавычках через AND, "!" — отрицание. */
function compileSearch(search: string, caseInsensitive: boolean) {
  const terms = [...search.matchAll(/"([^"]*)"/g)].map(([, term]) => {
    const negate = term.startsWith("!");
    const re = new RegExp(negate ? term.slice(1) : term, caseInsensitive ? "im" : "m");
    return { negate, re };
  });
  return (itemText: string) => terms.every(({ negate, re }) => re.test(itemText) !== negate);
}

function highlights(search: string, itemText: string, caseInsensitive: boolean) {
  return compileSearch(search, caseInsensitive)(itemText);
}

const poedb = loadPoedb();
const { matched, missing } = matchMods(loadDbMods(), poedb) as { matched: Mod[]; missing: Mod[] };
if (missing.length) throw new Error("Моды без эталона: " + missing.map((m) => m.id));

const pools = ["low", "mid", "top", "uber"].map((tier) =>
  matched.flatMap(({ id, sources }) => {
    const variants = sources.filter((s) => s.tier === tier).map((s) => visible(s.lines));
    return variants.length ? [{ id, tier, variants }] : [];
  })
);

let seed = 42;
function rand(n: number) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor(seed * n / 2 ** 32);
}

const store = (patch: Partial<MapsStore>): MapsStore => ({ ...initialMapsContextState(), ...patch });

let failures = 0;
let checks = 0;
const fail = (msg: string) => {
  if (failures++ < 25 || process.env.ALL) console.log("FAIL", msg);
};
for (const caseInsensitive of [true, false]) {
  for (const joiner of ["\n", " "]) {
    const mode = JSON.stringify({ caseInsensitive, joiner });
    const text = (map: { lines: string[]; rarity: string; level?: string }) =>
      ["Класс предмета: Карты", `Редкость: ${map.rarity}`, "Карта взморья", map.level ?? "Ур. 16",
        "Уровень предмета: 85", "Награды в Атласе: +80%", "Редкость предметов: +40%",
        "Размер групп монстров: +25%", ...map.lines].join(joiner);

    const filters = matched.map(({ id, regex }) => {
      const selection = [{ id, regex }];
      const include = buildRegex(store({ positiveMods: selection }));
      const exclude = buildRegex(store({ negativeMods: selection }));
      return { id, include, matches: compileSearch(include, caseInsensitive), excludes: compileSearch(exclude, caseInsensitive) };
    });

    // Ожидание определяют ID выбранных модов. Строка составного мода
    // не означает присутствие отдельного мода с тем же текстом.
    for (const pool of pools) {
      function checkMap(mods: typeof pool) {
        const ids = new Set(mods.map((m) => m.id));
        const labels = levels(mods[0].tier);
        const item = text({
          rarity: mods.length > 2 ? "Редкий" : "Волшебный",
          level: labels[rand(labels.length)],
          lines: mods.flatMap((m) => m.variants[rand(m.variants.length)]),
        });
        for (const { id, include, matches, excludes } of filters) {
          checks += 2;
          if (matches(item) !== ids.has(id) ||
              excludes(item) === ids.has(id)) {
            fail(`${mode} #${id} ${include} на карте ${[...ids]}: ${item}`);
          }
        }
      }

      // Все упорядоченные пары одного тира, затем карты с большим числом модов.
      for (const a of pool) {
        for (const b of pool) checkMap(a === b ? [a] : [a, b]);
      }
      for (let i = 0; i < 250; i++) {
        checkMap(Array.from({ length: 3 + rand(6) }, () => pool[rand(pool.length)]));
      }
    }

    // Чекбоксы редкости / неопознанных / осквернённых
    for (const rarity of ["Волшебный", "Редкий"]) {
      const map = { lines: [], rarity };
      checks++;
      const s = buildRegex(store({ includeMagicMaps: true }));
      if (highlights(s, text(map), caseInsensitive) !== (rarity === "Волшебный")) fail(`${mode} фильтр редкости "${s}" на ${rarity}`);
    }
    for (const corrupted of [true, false]) {
      const map = { lines: ["Область имеет участки осквернённой земли"], rarity: "Редкий" };
      const t = text(map) + (corrupted ? `${joiner}Осквернено` : "");
      checks++;
      if (highlights(buildRegex(store({ includeCorruptedMaps: true })), t, caseInsensitive) !== corrupted) fail(`${mode} фильтр осквернённых, осквернена=${corrupted}`);
      checks++;
      if (highlights(buildRegex(store({ includeUnidentifiedMaps: true })), `${t}${joiner}Неопознано`, caseInsensitive) !== true) fail(`${mode} фильтр неопознанных`);
    }
  }
}

console.log(`проверок: ${checks}, ошибок: ${failures}`);
process.exit(failures ? 1 : 0);
