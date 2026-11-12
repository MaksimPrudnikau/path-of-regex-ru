import { buildVendors } from "./build.mjs";
import { corpusLines, loadCorpus, loadVendors, regexProblems, saveVendors } from "./lib.mjs";
import { optionTargets, TEXT_GROUPS } from "./options.mjs";

const shouldApply = process.argv.includes("--apply");
const corpus = loadCorpus();
const lines = corpusLines(corpus);
const vendors = loadVendors();
const expected = buildVendors(corpus);
const targetsById = new Map(TEXT_GROUPS.flatMap((group) => group.options).map((option) => [option.id, optionTargets(option, corpus)]));

let checked = 0;
let failed = 0;
for (const group of expected.groups) {
  for (const option of group.options) {
    checked++;
    const saved = vendors.groups.find((item) => item.id === group.id)?.options.find((item) => item.id === option.id);
    const problems = saved === undefined ? ["нет в data/vendors.json"] : regexProblems(saved.regex, targetsById.get(option.id) ?? [], lines);
    const isOutdated = saved !== undefined && saved.regex !== option.regex;
    if (problems.length === 0 && !isOutdated) continue;
    if (problems.length > 0) failed++;
    console.log(`${group.id}/${option.id} "${saved?.regex}" -> "${option.regex}" ${problems.join("; ")}`);
  }
}

if (shouldApply) saveVendors(expected);
console.log(`проверено ${checked}, с ошибками ${failed}`);
if (failed > 0 && !shouldApply) process.exit(1);
