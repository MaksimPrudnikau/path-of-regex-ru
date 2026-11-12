import { decode } from "../bestiary/poedb.mjs";
import { parseBases, parseModsView } from "../flasks/poedb.mjs";

export const WEAPON_PAGES = [
  "One_Hand_Axes",
  "Two_Hand_Axes",
  "One_Hand_Maces",
  "Two_Hand_Maces",
  "One_Hand_Swords",
  "Thrusting_One_Hand_Swords",
  "Two_Hand_Swords",
  "Staves",
  "Warstaves",
  "Sceptres",
  "Claws",
  "Bows",
  "Wands",
  "Daggers",
  "Rune_Daggers",
];

const ATTRIBUTES = ["str", "dex", "int", "str_dex", "str_int", "dex_int"];
export const BOOTS_PAGES = ATTRIBUTES.map((attribute) => `Boots_${attribute}`);
export const ARMOUR_PAGES = [
  ...BOOTS_PAGES,
  ...["Gloves", "Helmets", "Body_Armours", "Shields"].flatMap((kind) => ATTRIBUTES.map((attribute) => `${kind}_${attribute}`)),
  "Rings",
  "Amulets",
  "Belts",
  "Quivers",
];

const MOD_GROUPS = ["normal", "master", "essence", "corrupted"];
const PLURAL_FORM = 3;

export function pageData(html) {
  const view = parseModsView(html);
  const mods = MOD_GROUPS.flatMap((group) => view?.[group] ?? []).map((mod) => ({
    forms: affixForms(mod.Name),
    lines: mod.str.split(/<br\s*\/?>/).map((line) => skeleton(decode(line))).filter(Boolean),
  }));
  return {
    bases: parseBases(html).map((base) => base.name),
    className: decode(/<title>([^<]+?) - PoEDB/.exec(html)?.[1] ?? ""),
    mods,
  };
}

export function pluralForm(forms) {
  return forms[PLURAL_FORM] ?? forms[0];
}

export function isPlural(baseName) {
  return baseName.split(" ").some((word) => /[иы]$/.test(word));
}

function affixForms(template) {
  const forms = [...template.matchAll(/\{([^}]*)\}/g)].map((m) => decode(m[1]));
  return forms.length > 0 ? forms : [decode(template)];
}

function skeleton(line) {
  return line.replace(/\(\d+(?:\.\d+)?—\d+(?:\.\d+)?\)|\d+(?:\.\d+)?/g, "#");
}
