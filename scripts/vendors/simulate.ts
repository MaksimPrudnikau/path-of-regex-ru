import { options } from "~/pages/vendors/data";
import { buildVendorRegex } from "~/pages/vendors/regex/buildVendorRegex";
import { parseVendorRegex } from "~/pages/vendors/regex/parseVendorRegex";
import { loadCorpus, SERVICE_LINES } from "./lib.mjs";
import { optionTargets, TEXT_GROUPS } from "./options.mjs";
import { COLORED, SOCKET_GROUPS, SOCKET_LINE_PREFIX, socketsMatch, WHITE } from "./sockets.mjs";

type Item = { lines: string[]; sources: string[]; name: string; sockets: string };

const ITEMS = 3000;
const ROUNDS = 400;
const MODES = [
  { flags: "m", join: "\n" },
  { flags: "im", join: "\n" },
  { flags: "m", join: " " },
  { flags: "im", join: " " },
];

const corpus = loadCorpus();
const textOptions = TEXT_GROUPS.flatMap((group) => group.options).map((option) => ({ id: option.id, targets: optionTargets(option, corpus) }));
const socketOptions = SOCKET_GROUPS.flatMap((group) => group.options);
const items = Array.from({ length: ITEMS }, randomItem);
let checks = 0;
let errors = 0;

for (let round = 0; round < options.length + ROUNDS; round++) {
  const selected = round < options.length ? [options[round].id] : sample(options, 1 + randomIndex(4)).map((option) => option.id);
  const search = buildVendorRegex(selected, options);
  const parsed = parseVendorRegex(search, options) ?? [];
  if (parsed.length !== selected.length || parsed.some((id) => !selected.includes(id))) fail(selected, `разбор строки вернул ${parsed.join(", ")}`);
  for (const item of items) {
    const expected = selected.some((id) => isExpected(id, item));
    for (const mode of MODES) {
      checks++;
      const text = [item.name, ...item.lines, item.sockets].join(mode.join);
      if (highlights(search, text, mode.flags) !== expected) fail(selected, `${expected ? "не подсветился" : "лишняя подсветка"} (${mode.flags}, «${mode.join}»): ${text.replaceAll("\n", " / ")}`);
    }
  }
}

console.log(`предметов: ${items.length}, проверок: ${checks}, ошибок: ${errors}`);
process.exitCode = errors > 0 ? 1 : 0;

function isExpected(id: string, item: Item): boolean {
  const socket = socketOptions.find((option) => option.id === id);
  if (socket) return socketsMatch(socket, item.sockets);
  const targets = textOptions.find((option) => option.id === id)?.targets ?? [];
  return targets.some((target) => item.sources.includes(target) || item.name.split(" ").includes(target));
}

function highlights(search: string, text: string, flags: string): boolean {
  return [...search.matchAll(/"(!?)([^"]*)"/g)].every(([, negate, body]) => new RegExp(body, flags).test(text) !== (negate === "!"));
}

function randomItem(): Item {
  const prefix = pick(corpus.affixes)[3] ?? "";
  const sources = [pick(corpus.classLines), ...sample(corpus.modLines, 1 + randomIndex(5)), pick(SERVICE_LINES)];
  return { lines: sources.map(withNumbers), name: `${prefix} ${pick(corpus.bases)}`.trim(), sockets: randomSockets(), sources };
}

function randomSockets(): string {
  const letters = Array.from({ length: 1 + randomIndex(6) }, () => (Math.random() < 0.1 ? WHITE : pick(COLORED)));
  return SOCKET_LINE_PREFIX + letters.map((letter, index) => (index === 0 ? letter : `${Math.random() < 0.7 ? "-" : " "}${letter}`)).join("");
}

function withNumbers(line: string): string {
  return line.replaceAll("#", () => String(1 + randomIndex(99)));
}

function pick<T>(list: T[]): T {
  return list[randomIndex(list.length)];
}

function sample<T>(list: T[], count: number): T[] {
  return list.toSorted(() => Math.random() - 0.5).slice(0, count);
}

function randomIndex(length: number): number {
  return Math.floor(Math.random() * length);
}

function fail(selected: string[], message: string) {
  errors++;
  if (errors <= 10) console.error(`[vendors:simulate] ${selected.join(", ")}: ${message}`);
}
