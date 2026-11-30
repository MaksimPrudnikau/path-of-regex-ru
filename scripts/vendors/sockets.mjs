export const COLORED = ["К", "З", "С"];
export const WHITE = "Б";
export const SOCKET_LINE_PREFIX = "Гнёзда: ";

export function socketsMatch(code, socketLine) {
  if (!socketLine.startsWith(SOCKET_LINE_PREFIX)) return false;
  const letters = code.split(/[- ]/);
  const isGroup = code.includes("-") && letters.length > 1;
  const groups = socketLine.slice(SOCKET_LINE_PREFIX.length).split(" ").map((group) => group.split("-"));
  const candidates = isGroup ? groups : [groups.flat()];
  const wanted = letters.filter((letter) => letter !== "?");
  return candidates.some((sockets) => sockets.length >= letters.length && wanted.every((letter) => count(sockets, letter) >= count(wanted, letter)));
}

function count(list, letter) {
  return list.filter((item) => item === letter).length;
}
