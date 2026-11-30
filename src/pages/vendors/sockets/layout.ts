import { MAX_SOCKETS, type SocketLetter, socketCode, socketSpec } from "./socketCode";

export type SocketSlot = SocketLetter | null;

export type SocketLayout = {
  slots: SocketSlot[];
  links: boolean[];
};

export const EMPTY_LAYOUT = ". . . . . .";

export function parseLayout(text: string): SocketLayout {
  const chars = [...text.padEnd(MAX_SOCKETS * 2 - 1, " ")];
  return {
    links: Array.from({ length: MAX_SOCKETS - 1 }, (_, index) => chars[index * 2 + 1] === "-"),
    slots: Array.from({ length: MAX_SOCKETS }, (_, index) => (chars[index * 2] === "." || chars[index * 2] === " " ? null : (chars[index * 2] as SocketLetter))),
  };
}

export function formatLayout(layout: SocketLayout): string {
  return layout.slots.map((slot, index) => `${index > 0 ? (layout.links[index - 1] ? "-" : " ") : ""}${slot ?? "."}`).join("");
}

export function layoutCodes(text: string, max: number): string[] {
  const { links, slots } = parseLayout(text);
  const groups: SocketSlot[][] = [];
  for (let index = 0; index < max; index++) {
    if (index > 0 && links[index - 1]) groups[groups.length - 1].push(slots[index]);
    else groups.push([slots[index]]);
  }
  const linked = groups.filter((group) => group.length > 1).map((group) => group.map((slot) => slot ?? "?"));
  const singles = groups.filter((group) => group.length === 1 && group[0] !== null).map((group) => group[0] as SocketLetter);
  const codes = [...new Set(linked.map((letters) => socketCode({ isLinked: true, letters })))].sort();
  if (singles.length === 0 && linked.length <= 1) return codes;
  return [...codes, socketCode({ isLinked: false, letters: [...linked.flat().map((): SocketLetter => "?"), ...singles] })];
}

export function layoutFromCodes(codes: string[]): string | undefined {
  const specs = codes.map(socketSpec);
  const groups = specs.filter((spec) => spec.isLinked && spec.letters.length > 1).map((spec) => spec.letters);
  const rest = [...(specs.find((spec) => !spec.isLinked || spec.letters.length === 1)?.letters ?? [])];
  for (const _ of groups.flat()) rest.splice(rest.indexOf("?"), rest.includes("?") ? 1 : 0);
  const slots: SocketSlot[] = [...groups.flat(), ...rest];
  if (slots.length > MAX_SOCKETS) return undefined;
  const ends = groups.map((_, index) => groups.slice(0, index + 1).flat().length - 1);
  const starts = new Set([0, ...ends.map((end) => end + 1)]);
  const links = Array.from({ length: MAX_SOCKETS - 1 }, (_, index) => index + 1 < groups.flat().length && !starts.has(index + 1));
  return formatLayout({ links, slots: Array.from({ length: MAX_SOCKETS }, (_, index) => slots[index] ?? null) });
}
