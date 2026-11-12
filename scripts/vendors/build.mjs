import { corpusLines, coverRegex } from "./lib.mjs";
import { optionTargets, TEXT_GROUPS } from "./options.mjs";
import { SOCKET_GROUPS, socketRegex } from "./sockets.mjs";

export function buildVendors(corpus) {
  const lines = corpusLines(corpus);
  const socketGroups = SOCKET_GROUPS.map((group) => ({
    id: group.id,
    options: group.options.map((option) => ({ id: option.id, label: option.label, regex: socketRegex(option) })),
    title: group.title,
  }));
  const textGroups = TEXT_GROUPS.map((group) => ({
    id: group.id,
    options: group.options.map((option) => ({ id: option.id, label: option.label, regex: textRegex(option, corpus, lines) })),
    title: group.title,
  }));
  return { groups: [...socketGroups, ...textGroups] };
}

function textRegex(option, corpus, lines) {
  const targets = optionTargets(option, corpus);
  if (targets.length === 0) fail(`для «${option.label}» не нашлось текста на poedb`);
  const regex = coverRegex(targets, lines);
  if (regex === undefined) fail(`для «${option.label}» нет однозначного regex`);
  return regex;
}

function fail(message) {
  console.error(`[vendors] ${message}. Проверь тексты в scripts/vendors/options.mjs и эталон poedb`);
  throw new Error(message);
}
