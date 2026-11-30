import { type SocketLetter, socketSpec } from "./socketCode";

const SOCKET_LINE = "ёзда: ";
export const SOCKET_STEP = "([КЗСБ][- ])*";
const ANY = "[КЗСБ]";
const WORD_END = "(?![а-яё])";

export function layoutRegex(codes: string[]): string {
  if (codes.length === 1) return `${SOCKET_LINE}${SOCKET_STEP}${socketBody(codes[0])}`;
  return `${SOCKET_LINE}${codes.map((code) => `(?=${SOCKET_STEP}${socketBody(code)})`).join("")}`;
}

export function socketBody(code: string): string {
  const { isLinked, letters } = socketSpec(code);
  const colored = letters.filter((letter) => letter !== "?");
  const isGroup = isLinked && letters.length > 1;
  const size = colored.length === letters.length ? "" : `(?=${ANY}${repeated(isGroup ? "-" : "[- ]", letters.length - 1)}${isGroup ? "" : WORD_END})`;
  return `${size}${[...new Set(colored)].map((letter) => colorLookahead(letter, count(colored, letter), isGroup)).join("")}`;
}

export function splitLayoutRegex(regex: string): string[] | undefined {
  if (!regex.startsWith(SOCKET_LINE)) return undefined;
  const rest = regex.slice(SOCKET_LINE.length);
  if (rest.startsWith(SOCKET_STEP)) return [rest.slice(SOCKET_STEP.length)];
  const bodies: string[] = [];
  let position = 0;
  while (position < rest.length) {
    const opening = `(?=${SOCKET_STEP}`;
    if (!rest.startsWith(opening, position)) return undefined;
    const end = closingParenthesis(rest, position);
    if (end === -1) return undefined;
    bodies.push(rest.slice(position + opening.length, end));
    position = end + 1;
  }
  return bodies.length > 0 ? bodies : undefined;
}

function closingParenthesis(text: string, start: number): number {
  let depth = 0;
  for (let index = start; index < text.length; index++) {
    if (text[index] === "[") index = text.indexOf("]", index);
    else if (text[index] === "(") depth++;
    else if (text[index] === ")" && --depth === 0) return index;
  }
  return -1;
}

function repeated(separator: string, times: number): string {
  if (times === 0) return "";
  return times === 1 ? `${separator}${ANY}` : `(${separator}${ANY}){${times}}`;
}

function colorLookahead(letter: SocketLetter, times: number, isGroup: boolean): string {
  const step = isGroup ? `[-КЗСБ]*${letter}` : `[-КЗСБ ]*${letter}${WORD_END}`;
  return times === 1 ? `(?=${step})` : `(?=(${step}){${times}})`;
}

function count(list: string[], letter: string): number {
  return list.filter((item) => item === letter).length;
}
