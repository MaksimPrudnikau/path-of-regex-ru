import { EMPTY_LAYOUT, layoutFromCodes } from "./layout";
import { type SocketLetter, socketCode } from "./socketCode";

const NAMED: Record<string, string> = {
  any2: "?-?",
  any3: "?-?-?",
  link6: "?-?-?-?-?-?",
  socket6: "? ? ? ? ? ?",
};

export function savedLayout(saved: unknown): string {
  if (typeof saved === "string") return saved;
  if (!Array.isArray(saved)) return EMPTY_LAYOUT;
  const code = saved.map(legacyCode).find((item) => item !== undefined);
  return (code && layoutFromCodes([code])) ?? EMPTY_LAYOUT;
}

function legacyCode(saved: string): string | undefined {
  if (saved in NAMED) return NAMED[saved];
  if (/[- ]/.test(saved)) return saved;
  if (!/^[КЗСx]{2,3}$/.test(saved)) return undefined;
  const letters = [...saved].map((letter) => (letter === "x" ? "?" : letter)) as SocketLetter[];
  return socketCode({ isLinked: true, letters });
}
