import { splitAlternatives } from "~/pages/flasks/regex-panel/splitRegex";
import type { VendorBase, VendorData, VendorMod } from "~/pages/vendors/data";
import { MAX_REGEX_LENGTH, type WindowInput, windowTerms } from "~/pages/vendors/regex-panel/buildVendorRegex";
import { buildVendorSearches } from "~/pages/vendors/regex-panel/buildVendorSearches";
import { parseVendorRegex } from "~/pages/vendors/regex-panel/parseVendorRegex";
import { affixForms, classLine, loadCorpus, loadVendors, skeleton } from "./lib.mjs";
import { EMPTY_LAYOUT, formatLayout, layoutCodes, type SocketSlot } from "~/pages/vendors/sockets/layout";
import { maxSockets } from "~/pages/vendors/sockets/maxSockets";
import { COLORED, SOCKET_LINE_PREFIX, socketsMatch, WHITE } from "./sockets.mjs";

type Affix = { mod: VendorMod; tier: number };
type Item = { base: VendorBase; prefix?: Affix; suffix?: Affix; sockets: string; lines: string[] };
type Scenario = { title: string; windows: WindowInput[] };
type ActiveWindow = { input: WindowInput; codes: string[] };

const RANDOM_ITEMS = 4000;
const ITEMS_PER_SCENARIO = 500;
const RELATED_PER_SCENARIO = 200;
const RANDOM_SCENARIOS = 300;
const RANDOM_WINDOW_SCENARIOS = 200;
const MAX_REPORTED_ERRORS = 20;
const SOCKET_SCENARIOS = 300;
const SLOT_CHOICES: SocketSlot[] = [null, null, "?", "К", "З", "С", "Б"];
const MODES = [
  { flags: "m", join: "\n" },
  { flags: "im", join: "\n" },
  { flags: "m", join: " " },
  { flags: "im", join: " " },
];

let seed = 42;
const patterns = new Map<string, RegExp>();

const data: VendorData = loadVendors();
const corpus: { texts: string[] } = loadCorpus();
const classById = new Map(data.classes.map((itemClass) => [itemClass.id, itemClass]));
const sharedNames = sharedTierNames();
const items = allItems();
const errors: string[] = [];
let checks = 0;
let expected = 0;

for (const scenario of scenarios()) {
  const searches = buildVendorSearches(scenario.windows, data);
  if (searches.some((search) => search.length > MAX_REGEX_LENGTH)) continue;
  for (const search of searches) checkPaste(scenario, search);
  const active = scenario.windows
    .filter((window) => windowTerms(window, data).length > 0)
    .map((input) => ({ codes: layoutCodes(input.sockets, maxSockets(input.bases)), input }));
  for (const item of scenarioItems(scenario)) checkItem(scenario, searches, item, active);
}

console.log(`предметов: ${items.length}, ожидаемых лишних срабатываний (overlaps и одинаковые названия тиров): ${expected}`);
for (const error of errors.slice(0, MAX_REPORTED_ERRORS)) console.log(error);
console.log(`проверок: ${checks}, ошибок: ${errors.length}`);
process.exitCode = errors.length > 0 ? 1 : 0;

function checkPaste(scenario: Scenario, search: string) {
  checks++;
  const parsed = parseVendorRegex(search, data);
  const rebuilt = parsed === undefined ? [] : buildVendorSearches(parsed, data);
  if (rebuilt.length === 1 && canonical(rebuilt[0]) === canonical(search)) return;
  errors.push(`${scenario.title} (вставка): ${search} стала ${rebuilt.join(" ; ") || "пустой"}`);
}

function canonical(search: string): string {
  return [...search.matchAll(/"([^"]*)"/g)]
    .map((match) => splitAlternatives(match[1]).sort().join("|"))
    .sort()
    .join(" ");
}

function checkItem(scenario: Scenario, searches: string[], item: Item, active: ActiveWindow[]) {
  const shouldMatch = active.some((window) => isWanted(item, window));
  for (const mode of MODES) {
    checks++;
    const text = item.lines.join(mode.join);
    if (searches.some((search) => highlights(search, text, mode.flags)) === shouldMatch) continue;
    if (!shouldMatch && isExpectedOverlap(scenario, item)) {
      expected++;
      continue;
    }
    const modeTitle = `${mode.flags === "m" ? "с регистром" : "без регистра"}, строки через ${JSON.stringify(mode.join)}`;
    errors.push(`${scenario.title} (${modeTitle}): ${shouldMatch ? "не подсвечен" : "лишняя подсветка"} «${item.lines.join(" / ")}», строки ${searches.join(" ; ")}`);
  }
}

function isWanted(item: Item, { codes, input }: ActiveWindow): boolean {
  if (input.bases.length > 0 && !input.bases.includes(item.base.id)) return false;
  if (!codes.every((code) => socketsMatch(code, item.sockets))) return false;
  const hasSelected = (affix: string) => data.mods.some((mod) => mod.affix === affix && input.mods[mod.id] !== undefined);
  const prefixOk = itemAffixes(item).some((affix) => affix.mod.affix === "prefix" && isWantedAffix(input, affix));
  const suffixOk = itemAffixes(item).some((affix) => affix.mod.affix === "suffix" && isWantedAffix(input, affix));
  if (input.matchBoth) return (!hasSelected("prefix") || prefixOk) && (!hasSelected("suffix") || suffixOk);
  return (!hasSelected("prefix") && !hasSelected("suffix")) || prefixOk || suffixOk;
}

function isWantedAffix(input: WindowInput, affix: Affix): boolean {
  return Object.entries(input.mods).some(([id, tiers]) => {
    const mod = data.mods.find((candidate) => candidate.id === id);
    if (mod === undefined || mod.affix !== affix.mod.affix) return false;
    if (mod === affix.mod) return tiers.length === 0 || tiers.includes(affix.tier);
    return tiers.length === 0 && mod.regex !== null && covers(affix.mod, mod);
  });
}

function covers(owner: VendorMod, mod: VendorMod): boolean {
  const lines = owner.text.split("\n");
  return mod.text.split("\n").every((line) => lines.includes(line));
}

function isExpectedOverlap(scenario: Scenario, item: Item): boolean {
  const labels = new Set(item.lines.map(skeleton));
  const names = [item.base.name, ...itemAffixes(item).map((affix) => affix.mod.tiers[affix.tier].name)];
  const overlaps = scenarioOverlaps(scenario);
  return (
    names.some((name) => overlaps.has(name) || sharedNames.has(name)) ||
    [...labels].some((label) => overlaps.has(label)) ||
    item.lines.some((line) => [...overlaps].some((overlap) => line.includes(overlap)))
  );
}

function scenarioOverlaps(scenario: Scenario): Set<string> {
  const found = new Set<string>();
  for (const window of scenario.windows) {
    for (const base of data.bases.filter((candidate) => window.bases.includes(candidate.id))) for (const text of base.overlaps ?? []) found.add(text);
    for (const [id, tiers] of Object.entries(window.mods)) {
      const mod = data.mods.find((candidate) => candidate.id === id);
      for (const text of mod?.overlaps ?? []) found.add(text);
      if (mod !== undefined && tiers.length === 0 && mod.regex !== null) for (const line of mod.text.split("\n")) found.add(line);
      mod?.tiers.forEach((tier, index) => {
        if (tiers.length === 0 || tiers.includes(index)) for (const text of tier.overlaps ?? []) found.add(text);
      });
    }
  }
  return found;
}

function highlights(search: string, text: string, flags: string): boolean {
  return [...search.matchAll(/"(!?)([^"]*)"/g)].every(([, negate, body]) => compiled(body, flags).test(text) !== (negate === "!"));
}

function compiled(body: string, flags: string): RegExp {
  const key = `${flags}/${body}`;
  const known = patterns.get(key);
  if (known !== undefined) return known;
  const pattern = new RegExp(body, flags);
  patterns.set(key, pattern);
  return pattern;
}

function scenarios(): Scenario[] {
  const single = (title: string, window: Partial<WindowInput>): Scenario => ({ title, windows: [{ ...emptyInput(), ...window }] });
  const mods = data.mods.flatMap((mod) => [
    single(`${mod.id} любой тир`, { mods: { [mod.id]: [] } }),
    ...mod.tiers.map((tier, index) => single(`${mod.id} ${tier.name}`, { mods: { [mod.id]: [index] } })),
  ]);
  const bases = data.bases.map((base) => single(`база ${base.name}`, { bases: [base.id] }));
  const classes = data.classes.map((itemClass) =>
    single(`класс ${itemClass.name}`, { bases: data.bases.filter((base) => base.class === itemClass.id).map((base) => base.id) }),
  );
  const sockets = Array.from({ length: SOCKET_SCENARIOS }, () => randomLayout()).map((layout) => single(`гнёзда ${layout}`, { sockets: layout }));
  const random = Array.from({ length: RANDOM_SCENARIOS }, (_, index) => single(`случайный выбор #${index + 1}`, randomInput()));
  const windows = Array.from({ length: RANDOM_WINDOW_SCENARIOS }, (_, index) => ({
    title: `несколько окон #${index + 1}`,
    windows: Array.from({ length: 2 + randomIndex(2) }, randomInput),
  }));
  return [...mods, ...bases, ...classes, ...sockets, ...random, ...windows];
}

function emptyInput(): WindowInput {
  return { bases: [], matchBoth: true, mods: {}, sockets: EMPTY_LAYOUT };
}

function randomInput(): WindowInput {
  const itemClass = pick(data.classes);
  const classBases = data.bases.filter((base) => base.class === itemClass.id);
  const bases = randomIndex(3) === 0 ? [] : randomIndex(2) === 0 ? classBases.map((base) => base.id) : [pick(classBases).id];
  const groups = bases.length === 0 ? undefined : itemClass.groups;
  const suitable = data.mods.filter((mod) => groups === undefined || mod.groups.some((group) => groups.includes(group)));
  const mods = Object.fromEntries(
    Array.from({ length: randomIndex(4) }, () => {
      const mod = pick(suitable);
      return [mod.id, mod.tiers.flatMap((_, index) => (randomIndex(3) === 0 ? [index] : []))];
    }),
  );
  const sockets = randomIndex(3) === 0 ? randomLayout() : EMPTY_LAYOUT;
  return { bases, matchBoth: randomIndex(2) === 0, mods, sockets };
}

function scenarioItems(scenario: Scenario): Item[] {
  const related = items.filter((item) =>
    scenario.windows.some(
      (window) =>
        window.bases.includes(item.base.id) || itemAffixes(item).some((affix) => window.mods[affix.mod.id] !== undefined),
    ),
  );
  const sample = Array.from({ length: ITEMS_PER_SCENARIO }, () => pick(items));
  return [...sampled(related, RELATED_PER_SCENARIO), ...sample];
}

function allItems(): Item[] {
  const normal = data.bases.map((base) => item(base));
  const byTier = data.mods.flatMap((mod) =>
    mod.tiers.flatMap((tier, index) => {
      const bases = data.bases.filter((base) => base.groups.some((group) => tier.groups.includes(group)));
      return Array.from({ length: 2 }, () => magicItem(pick(bases), { mod, tier: index }));
    }),
  );
  const random = Array.from({ length: RANDOM_ITEMS }, () => {
    const base = pick(data.bases);
    return item(base, randomAffix(base, "prefix"), randomAffix(base, "suffix"));
  });
  return [...normal, ...byTier, ...random];
}

function magicItem(base: VendorBase, affix: Affix): Item {
  const other = randomAffix(base, affix.mod.affix === "prefix" ? "suffix" : "prefix");
  return affix.mod.affix === "prefix" ? item(base, affix, other) : item(base, other, affix);
}

function randomAffix(base: VendorBase, kind: string): Affix | undefined {
  if (randomIndex(3) === 0) return undefined;
  const options = data.mods
    .filter((mod) => mod.affix === kind)
    .flatMap((mod) => mod.tiers.flatMap((tier, index) => (tier.groups.some((group) => base.groups.includes(group)) ? [{ mod, tier: index }] : [])));
  return options.length === 0 ? undefined : pick(options);
}

function item(base: VendorBase, prefix?: Affix, suffix?: Affix): Item {
  const itemClass = classById.get(base.class);
  const sockets = itemClass?.category === "jewellery" ? "" : randomSockets();
  const prefixName = prefix && pick(affixForms(prefix.mod.tiers[prefix.tier], "prefix"));
  const name = [prefixName, base.name, suffix?.mod.tiers[suffix.tier].name].filter(Boolean).join(" ");
  const isMagic = prefix !== undefined || suffix !== undefined;
  const lines = [
    classLine(itemClass?.name ?? ""),
    `Редкость: ${isMagic ? "Волшебный" : "Обычный"}`,
    name,
    ...(sockets === "" ? [] : [sockets]),
    rollValues(pick(corpus.texts)),
    ...[prefix, suffix].flatMap((affix) => (affix ? affix.mod.tiers[affix.tier].lines.map(rollValues) : [])),
  ];
  return { base, lines, prefix, sockets, suffix };
}

function itemAffixes(item: Item): Affix[] {
  return [item.prefix, item.suffix].filter((affix) => affix !== undefined);
}

function randomLayout(): string {
  return formatLayout({
    links: Array.from({ length: 5 }, () => randomIndex(2) === 0),
    slots: Array.from({ length: 6 }, () => pick(SLOT_CHOICES)),
  });
}

function randomSockets(): string {
  const letters = Array.from({ length: 1 + randomIndex(6) }, () => (randomIndex(10) === 0 ? WHITE : pick(COLORED)));
  return SOCKET_LINE_PREFIX + letters.map((letter, index) => (index === 0 ? letter : `${randomIndex(10) < 7 ? "-" : " "}${letter}`)).join("");
}

function rollValues(line: string): string {
  return line.replace(/\((\d+(?:\.\d+)?)—(\d+(?:\.\d+)?)\)/g, (_, low: string, high: string) => {
    const digits = low.split(".")[1]?.length ?? 0;
    return (Number(low) + (randomIndex(1001) / 1000) * (Number(high) - Number(low))).toFixed(digits);
  });
}

function sharedTierNames(): Set<string> {
  const names = data.mods.flatMap((mod) => [...new Set(mod.tiers.map((tier) => `${mod.affix}:${tier.name}`))]);
  return new Set(names.filter((name, index) => names.indexOf(name) !== index).map((name) => name.split(":")[1]));
}

function sampled<T>(list: T[], count: number): T[] {
  return list.length <= count ? list : Array.from({ length: count }, () => pick(list));
}

function pick<T>(list: T[]): T {
  return list[randomIndex(list.length)];
}

function randomIndex(limit: number): number {
  seed = (seed * 1103515245 + 12345) % 2 ** 31;
  return seed % limit;
}
