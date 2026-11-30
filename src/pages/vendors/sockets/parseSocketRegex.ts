import { layoutFromCodes } from "./layout";
import { allSocketCodes } from "./socketCode";
import { socketBody, splitLayoutRegex } from "./socketRegex";

let codeByBody: Map<string, string> | undefined;

export function parseSocketRegex(regex: string): string | undefined {
  const bodies = splitLayoutRegex(regex);
  if (bodies === undefined) return undefined;
  codeByBody ??= new Map(allSocketCodes().map((code) => [socketBody(code), code]));
  const codes = bodies.map((body) => codeByBody?.get(body));
  if (codes.some((code) => code === undefined)) return undefined;
  return layoutFromCodes(codes as string[]);
}
