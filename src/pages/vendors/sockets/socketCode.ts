export type SocketLetter = "К" | "З" | "С" | "Б" | "?";

export type SocketSpec = {
  letters: SocketLetter[];
  isLinked: boolean;
};

export const SOCKET_LETTERS: SocketLetter[] = ["К", "З", "С", "Б", "?"];
export const MAX_SOCKETS = 6;

export function socketCode(spec: SocketSpec): string {
  const letters = spec.letters.toSorted((a, b) => SOCKET_LETTERS.indexOf(a) - SOCKET_LETTERS.indexOf(b));
  return letters.join(spec.isLinked ? "-" : " ");
}

export function socketSpec(code: string): SocketSpec {
  return { isLinked: code.includes("-"), letters: code.split(/[- ]/) as SocketLetter[] };
}

export function allSocketCodes(): string[] {
  const codes = new Set<string>();
  for (let size = 1; size <= MAX_SOCKETS; size++) {
    for (const letters of combinations(size)) {
      for (const isLinked of [false, true]) codes.add(socketCode({ isLinked, letters }));
    }
  }
  return [...codes];
}

function combinations(size: number, from = 0): SocketLetter[][] {
  if (size === 0) return [[]];
  return SOCKET_LETTERS.slice(from).flatMap((letter, offset) =>
    combinations(size - 1, from + offset).map((rest) => [letter, ...rest]),
  );
}
