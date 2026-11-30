import { withRegex } from "./build.mjs";
import { classLine, loadCorpus, loadVendors, owners, saveVendors } from "./lib.mjs";
import { createMatcher } from "./regex.mjs";

const shouldApply = process.argv.includes("--apply");
const corpus = loadCorpus();
const vendors = loadVendors();
const matcher = createMatcher(vendors, corpus);
const expected = withRegex(vendors, corpus);

let checked = 0;
let failed = 0;

for (const itemClass of vendors.classes) {
  const found = expected.classes.find((item) => item.id === itemClass.id);
  report(`класс ${classLine(itemClass.name)}`, itemClass, found, [owners.classLine(itemClass.id), owners.class(itemClass.id)]);
}
for (const base of vendors.bases) {
  report(`база ${base.name}`, base, expected.bases.find((item) => item.id === base.id), [owners.base(base), owners.base(base)]);
}
for (const mod of vendors.mods) {
  const found = expected.mods.find((item) => item.id === mod.id);
  report(`мод ${mod.id}`, mod, found, modOwners(mod));
  mod.tiers.forEach((tier, index) => {
    report(`тир ${tier.name} (${mod.id})`, tier, found?.tiers[index], [owners.tier(mod, tier), owners.tier(mod, tier)]);
  });
}

if (shouldApply) saveVendors(expected);
console.log(`проверено ${checked}, с ошибками ${failed}`);
if (failed > 0 && !shouldApply) process.exit(1);

function report(title, saved, found, [must, allowed]) {
  checked++;
  const problems = saved.regex === null ? [] : matcher.problems(saved.regex, must, allowed, saved.overlaps ?? []);
  const isOutdated = found !== undefined && found.regex !== saved.regex;
  if (problems.length === 0 && !isOutdated) return;
  if (problems.length > 0) failed++;
  console.log(`${title} "${saved.regex}" -> "${found?.regex}" ${problems.join("; ")}`);
}

function modOwners(mod) {
  const index = mod.text.split("\n").findIndex((_, line) => matcher.problems(mod.regex ?? "", owners.modLine(mod, line), owners.modLine(mod, line), mod.overlaps ?? []).length === 0);
  const owner = owners.modLine(mod, Math.max(index, 0));
  return [owner, owner];
}
