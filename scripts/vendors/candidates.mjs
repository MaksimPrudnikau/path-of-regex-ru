const MIN_PART_LENGTH = 4;
const MIN_WORD_PART_LENGTH = 3;
const CONTEXT_LENGTH = 4;

export function plainParts(text, keepCase = false) {
  return text
    .split(/[^а-яё :,-]+/i)
    .flatMap((run) => [...run].flatMap((_, start) => [...run].map((__, end) => run.slice(start, end + 1))))
    .filter((part) => isWordPart(part, keepCase));
}

export function lineEndParts(matcher, text, allowed, ownNext) {
  return tails(text)
    .filter((tail) => /^(#%? )?[а-яё :,-]*$/.test(tail) && isTail(tail, text.length - tail.length, text))
    .flatMap((tail) => withAfter(matcher, tail, allowed, ownNext));
}

export function nameParts(matcher, name, allowed, ownNext) {
  const firstWord = name.split(" ")[0];
  const parts = [...plainParts(name), ...plainParts(name, true), ...lineEndParts(matcher, name, allowed, ownNext), name, ...withAfter(matcher, name, allowed, ownNext)];
  return parts.filter((part) => !spansAfterPrefix(part, name, firstWord));
}

export function stemParts(matcher, stem, allowed, forms) {
  const endings = forms.map((form) => `${form.slice(stem.length)} `);
  const starts = heads(stem).flatMap((head) => [`(^|й )${head}`, ...withBefore(matcher, head, allowed, ["й ", "\n\n"])]);
  const ends = tails(stem)
    .filter((tail) => tail === tail.toLowerCase() && tail.length >= 2)
    .flatMap((tail) => withAfter(matcher, tail, allowed, endings));
  return [...starts, ...ends];
}

export function suffixParts(matcher, name, allowed, baseEndings) {
  return heads(name).flatMap((head) => withBefore(matcher, ` ${head}`, allowed, baseEndings));
}

function spansAfterPrefix(part, name, firstWord) {
  const text = part.replace(/\(\?!.*$/, "");
  const start = name.toLowerCase().indexOf(text.toLowerCase());
  return start > 0 && start < firstWord.length && start + text.length > firstWord.length;
}

function withAfter(matcher, part, allowed, ownNext) {
  const others = matcher.neighbours(part, allowed, "after", CONTEXT_LENGTH);
  const regex = part.startsWith("#") ? `\\d${escape(part.slice(1))}` : escape(part);
  if (others.length === 0) return [regex];
  const excluded = [];
  for (const other of others) {
    const prefix = [...other].map((_, index) => other.slice(0, index + 1)).find((head) => !ownNext.some((own) => own.startsWith(head) || (own.endsWith(" ") && head.startsWith(own))));
    if (prefix !== undefined && !prefix.includes("\n")) excluded.push(prefix);
  }
  if (excluded.length === 0) return [];
  const shortest = [...new Set(excluded)].filter((prefix, _, all) => !all.some((other) => other !== prefix && prefix.startsWith(other)));
  const singles = shortest.filter((prefix) => prefix.length === 1 && prefix !== "#");
  const alternatives = [...(singles.length > 0 ? [`[${charClass(singles)}]`] : []), ...shortest.filter((prefix) => prefix.length > 1 || prefix === "#").map(contextRegex)];
  return [`${regex}(?!${alternatives.join("|")})`];
}

function withBefore(matcher, part, allowed, ownPairs) {
  const others = matcher.neighbours(part, allowed, "before", 2);
  if (others.length === 0) return [part];
  const ownLast = new Set(ownPairs.map((pair) => pair[1]));
  const lastChars = [...new Set(others.map((previous) => previous[1]))];
  const conflicting = lastChars.filter((char) => ownLast.has(char));
  if (conflicting.includes("\n")) return [];
  const lineStart = ownLast.has("\n") ? "^|" : "";
  const outside = charClass(lastChars) === "" ? "." : `[^${charClass(lastChars)}]`;
  if (conflicting.length === 0) return [`(${lineStart}${outside})${part}`];
  const before = [...new Set(others.filter((previous) => conflicting.includes(previous[1])).map((previous) => previous[0]))];
  if (before.includes("\n") || ownPairs.some((pair) => conflicting.includes(pair[1]) && before.includes(pair[0]))) return [];
  return [`(${lineStart}${outside}|[^${charClass(before)}][${charClass(conflicting)}])${part}`];
}

function isTail(tail, start, text) {
  const letters = tail.replace(/^#%? ?/, "");
  if (letters.trim() !== letters || letters.length < MIN_PART_LENGTH) return false;
  const words = letters.split(/\s+/);
  const startsWord = start === 0 || /[\s#]/.test(text[start - 1]) || tail.startsWith("#");
  return startsWord || words[0].length >= MIN_WORD_PART_LENGTH || words.length === 1;
}

function isWordPart(part, keepCase) {
  return (
    part.length >= MIN_PART_LENGTH && (keepCase || part === part.toLowerCase()) && part.trim() === part && !hasShortWordPart(part)
  );
}

function charClass(chars) {
  return [...new Set(chars)]
    .filter((char) => char !== "\n")
    .map((char) => (/[\]\\^-]/.test(char) ? `\\${char}` : char))
    .join("");
}

function contextRegex(text) {
  return escape(text).replaceAll("#", "\\d");
}

function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function heads(text) {
  return [...text].map((_, index) => text.slice(0, index + 1)).filter((head) => head.trim().length >= 2);
}

function tails(text) {
  return [...text].map((_, index) => text.slice(index));
}

function hasShortWordPart(part) {
  const words = part.split(/\s+/);
  return words.length > 1 && [words[0], words.at(-1) ?? ""].some((word) => word.length < MIN_WORD_PART_LENGTH);
}
