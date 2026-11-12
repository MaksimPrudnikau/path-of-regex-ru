export const COLORED = ["К", "З", "С"];
export const WHITE = "Б";
export const SOCKET_LINE_PREFIX = "Гнёзда: ";

export const SOCKET_GROUPS = [
  {
    id: "links3",
    options: ["КК*", "ЗЗ*", "СС*", "ККК", "ККЗ", "ККС", "ЗЗЗ", "ЗЗК", "ЗЗС", "ССС", "ССК", "ССЗ", "КЗС", "К**", "З**", "С**"].map(patternOption),
    title: "Три связанных гнезда",
  },
  {
    id: "links2",
    options: ["КК", "ЗЗ", "СС", "КС", "ЗК", "СЗ"].map(patternOption),
    title: "Два связанных гнезда",
  },
  {
    id: "links-any",
    options: [
      { id: "any2", kind: "any2", label: "Любые 2 связанных" },
      { id: "any3", kind: "any3", label: "Любые 3 связанных" },
      { id: "link6", kind: "link6", label: "6 связей" },
      { id: "socket6", kind: "socket6", label: "6 гнёзд" },
    ],
    title: "Любые цвета",
  },
];

export function socketRegex(option) {
  if (option.kind === "any2") return "[КЗС]-[КЗС]";
  if (option.kind === "any3") return "([КЗС]-){2}[КЗС]";
  if (option.kind === "link6") return "(-.){5}";
  if (option.kind === "socket6") return `([КЗС${WHITE}][ -]){5}[КЗС${WHITE}]`;
  return patternRegex(option.sockets);
}

export function socketsMatch(option, socketLine) {
  const groups = socketLine.slice(SOCKET_LINE_PREFIX.length).split(" ").map((group) => group.split("-"));
  if (option.kind === "socket6") return groups.flat().length >= 6;
  if (option.kind === "link6") return groups.some((group) => group.length >= 6);
  if (option.kind === "any2") return groups.some((group) => windows(group, 2).some((window) => window.every(isColored)));
  if (option.kind === "any3") return groups.some((group) => windows(group, 3).some((window) => window.every(isColored)));
  if (option.sockets === "КЗС") return groups.some((group) => COLORED.every((color) => group.includes(color)));
  const wanted = [...option.sockets];
  return groups.some((group) => windows(group, wanted.length).some((window) => fitsPattern(window, wanted)));
}

function patternOption(sockets) {
  return { id: sockets.replaceAll("*", "x"), kind: "pattern", label: sockets, sockets };
}

function patternRegex(sockets) {
  if (sockets === "КЗС") return COLORED.map((color) => `(?=[-КЗС${WHITE}]*${color})`).join("");
  const wildcards = [...sockets].filter((letter) => letter === "*").length;
  if (wildcards === 0) return unique(permutations([...sockets]).map((letters) => letters.join("-"))).join("|");
  const [color] = sockets;
  if (wildcards === 1) return `${color}-${color}-|-${color}-${color}|${color}-.-${color}`;
  return `.-.-${color}|.-${color}-.|${color}-.-.`;
}

function fitsPattern(window, wanted) {
  const rest = [...window];
  for (const letter of wanted.filter((item) => item !== "*")) {
    const index = rest.indexOf(letter);
    if (index === -1) return false;
    rest.splice(index, 1);
  }
  return true;
}

function windows(group, size) {
  return Array.from({ length: Math.max(0, group.length - size + 1) }, (_, start) => group.slice(start, start + size));
}

function isColored(letter) {
  return COLORED.includes(letter);
}

function permutations(items) {
  if (items.length <= 1) return [items];
  return items.flatMap((item, index) => permutations(items.toSpliced(index, 1)).map((rest) => [item, ...rest]));
}

function unique(items) {
  return [...new Set(items)];
}
