import { readFileSync } from "node:fs";

// Строки модов, которые игра не показывает на предмете: они суммируются в свойства карты
// ("Количество предметов", "Больше карт" и т.д.).
const HIDDEN = /увеличение количества найденных предметов|увеличение размера наград в атласе|больше количества находим|повышение редкости найденных предметов|увеличение размера групп монстров|больше находим/i;

// Текст, который есть на любой карте независимо от модов. Regex мода не должен его задевать.
export const SERVICE_LINES = [
  "Класс предмета: Карты",
  "Редкость: Обычный",
  "Редкость: Волшебный",
  "Редкость: Редкий",
  "Редкость: Уникальный",
  "Карта взморья",
  "Уровень карты: 16",
  "Ур. карты: 16",
  "Качество: +20%",
  "Награды в Атласе: +80%",
  "Редкость предметов: +40%",
  "Размер групп монстров: +25%",
  "Больше валюты: +40%",
  "Больше карт: +30%",
  "Больше гадальных карт: +30%",
  "Неопознано",
  "Осквернено",
  "Перейдите на карту этого или более низкого уровня, использовав этот предмет в вашей Машине картоходца. Карты одноразовые.",
  "Область находится под влиянием Создателя",
  "Область находится под влиянием Древнего",
];

// Названия в БД расходятся с текстом в игре (моды переписали в патчах).
// Ключ — скелет названия из БД, значение — скелет реального текста.
const ALIASES = {
  "монстры отражают #% физического урона":
    "редкие монстры обладают физическими шипами, отражая # физического урона",
  "монстры отражают #% урона от стихий":
    "редкие монстры обладают стихийными шипами, отражая # урона от стихий",
  "монстры отражают #% урона от стихий || монстры отражают #% физического урона":
    "редкие монстры обладают стихийными шипами, отражая # урона от стихий || редкие монстры обладают физическими шипами, отражая # физического урона",
  "#% увеличение количества редких монстров || редкие монстры обладают # дополнительным свойством":
    "#% увеличение количества редких монстров || редкие монстры обладают # дополнительными свойствами",
  "на уникальных монстров действует случайный положительный эффект алтарей":
    "на уникальных монстров действует случайных положительных эффектов алтарей: #",
};

const lc = (s) => s.toLowerCase();

/** Скелет строки: числа и диапазоны заменены на #, без учёта регистра и ё. */
export const skeleton = (s) =>
  lc(s)
    .replace(/ё/g, "е")
    .replace(/\(\s*[-+]?\d+\s*-\s*[-+]?\d+\s*\)/g, "#")
    .replace(/[-+]?\d+(\.\d+)?/g, "#")
    .replace(/[-+]#/g, "#")
    .replace(/;/g, ",")
    .replace(/\s+/g, " ")
    .trim();

// Строки без латиницы — латиницей poedb показывает скрытые служебные статы.
export const visible = (lines) => lines.filter((l) => !HIDDEN.test(l) && !/[a-z]/i.test(l));
const keyOf = (lines) => [...new Set(lines.map(skeleton))].sort().join(" || ");

export function loadPoedb() {
  const data = JSON.parse(readFileSync(new URL("./data/poedb-map-mods.json", import.meta.url), "utf8"));
  return data.flatMap((mod) => expandRanges(mod.lines).map((lines) => ({ ...mod, lines })));
}

// Все целые значения и их сочетания, включая отрицательные диапазоны.
function expandRanges(lines) {
  const range = /\((-?\d+)\s*[—-]\s*(-?\d+)\)/;
  const index = lines.findIndex((line) => range.test(line));
  if (index < 0) return [lines];
  const [, a, b] = lines[index].match(range);
  const variants = [];
  for (let n = Math.min(+a, +b); n <= Math.max(+a, +b); n++) {
    const next = lines.slice();
    next[index] = next[index].replace(range, String(n));
    variants.push(...expandRanges(next));
  }
  return variants;
}

/**
 * Сопоставляет моды из БД с реальными модами poedb.
 * Возвращает моды с полем variants: строки мода, как они выглядят в игре, для каждого тира.
 */
export function matchMods(dbMods, poedb) {
  const byKey = new Map();
  for (const mod of poedb) {
    const key = keyOf(visible(mod.lines));
    if (!key) continue;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(mod);
  }

  const uberKeys = new Set(dbMods.filter((m) => m.rank >= 700).map((m) => {
    const key = keyOf(visible(m.name.split(" · ")));
    return ALIASES[key] ?? key;
  }));
  const matched = [];
  const missing = [];
  for (const mod of dbMods) {
    const lines = mod.name.split(" · ").filter((l) => !HIDDEN.test(l));
    const key = keyOf(lines);
    const target = ALIASES[key] ?? key;
    // Без отдельного фильтра T17 обычный фильтр охватывает все тиры.
    const sources = (byKey.get(target) ?? []).filter((m) =>
      !uberKeys.has(target) || (m.tier === "uber") === (mod.rank >= 700)
    );
    if (!sources.length) {
      missing.push(mod);
      continue;
    }
    matched.push({ ...mod, variants: sources.map((m) => visible(m.lines)), sources });
  }
  return { matched, missing };
}

export function mapText(mod, joiner, level) {
  return [level, "Уровень предмета: 85", ...visible(mod.lines)].join(joiner);
}

export function levels(tier) {
  const n = { low: 1, mid: 6, top: 16, uber: 17 }[tier];
  return [`Ур. ${n}`, `Ур. карты: ${n}`, `Уровень карты: ${n}`];
}

const toCaseSensitiveRegExp = (regex) => new RegExp(regex);
const matchesMod = (re, mod) => mod.variants.every((lines) => lines.some((l) => re.test(l)));

/**
 * Кандидаты в regex мода — подстроки его реального текста, от коротких к длинным.
 * literal: числа остаются как есть (нужно, чтобы отличить T17-мод от обычного с тем же текстом,
 * у них разные значения); иначе числа заменяются на \d+.
 */
export function candidates(mod, literal = false) {
  const DIGITS = "\u0001";
  const set = new Set();
  for (const line of new Set(mod.variants.flat())) {
    const s = literal ? line : line.replace(/\d+/g, DIGITS);
    for (let len = 3; len <= 20; len++) {
      for (let i = 0; i + len <= s.length; i++) {
        const c = s.slice(i, i + len);
        // число не должно обрезаться посередине: "500" найдёт и "1500"
        if (literal && (/\d/.test(s[i - 1] ?? "") && /^\d/.test(c) || /\d$/.test(c) && /\d/.test(s[i + len] ?? ""))) continue;
        const chars = literal ? /^[а-яё\d][а-яё\d ,%]*[а-яё%\d]$/i : /^[а-яё\u0001][а-яё ,%\u0001]*[а-яё%]$/i;
        if (chars.test(c) && !/ {2}/.test(c) && /[а-яё]{2}/i.test(c) && (!literal || /\d/.test(c))) {
          set.add(c.replaceAll(DIGITS, "\\d+"));
        }
      }
    }
  }
  const score = (c) =>
    c.length * 10 + (c.match(/ /g)?.length ?? 0) * 3 + (c.includes(",") ? 5 : 0) + (c.includes("\\d") ? 15 : 0);
  return [...set]
    .filter((c) => matchesMod(toCaseSensitiveRegExp(c), mod))
    .sort((a, b) => score(a) - score(b) || a.localeCompare(b));
}

// Матрица «фильтр × вариант PoEDB». Сохраняем границы модов и порядок строк.
export function buildCorpus(poedb) {
  return poedb.map((source) => ({
    source,
    texts: levels(source.tier).flatMap((level) =>
      [" ", "\n"].map((joiner) => mapText(source, joiner, level))
    ),
  }));
}

export function checkMod(mod, corpus) {
  const own = new Set(mod.sources);
  const foreign = corpus.filter(({ source }) => !own.has(source));
  const service = [...SERVICE_LINES, ...corpus.flatMap(({ source }) =>
    source.lines.filter((line) => HIDDEN.test(line))
  )];
  const problems = [];
  try {
    const exact = new RegExp(mod.regex, "m");
    const insensitive = new RegExp(mod.regex, "im");
    const missed = corpus.find(({ source, texts }) => own.has(source) && texts.some((s) => !exact.test(s)));
    if (missed) problems.push("пропуск: " + visible(missed.source.lines).join(" / "));
    const hit = foreign.find(({ texts }) => texts.some((s) => insensitive.test(s)));
    if (hit) problems.push("чужой мод: " + visible(hit.source.lines).join(" / "));
    const line = service.find((s) => insensitive.test(s));
    if (line) problems.push("служебный текст: " + line);
    if (/[|"]/.test(mod.regex)) problems.push("разделитель поисковых термов");
  } catch (error) {
    problems.push(error.message);
  }
  if (!problems.length) return { problems };

  const clean = (candidate) => {
    const re = new RegExp(candidate, "im");
    return !service.some((s) => re.test(s)) && !foreign.some(({ texts }) => texts.some((s) => re.test(s)));
  };
  return { problems, suggestion: candidates(mod).find(clean) ?? candidates(mod, true).find(clean) };
}
