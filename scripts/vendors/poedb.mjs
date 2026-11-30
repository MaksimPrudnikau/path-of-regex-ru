import { decode } from "../bestiary/poedb.mjs";
import { baseIcons, baseLevels, parseBases, parseModsView } from "../flasks/poedb.mjs";

const ATTRIBUTES = ["str", "dex", "int", "str_dex", "str_int", "dex_int"];

export const CLASSES = [
  weapon("One_Hand_Axes", "Одноручные топоры", "one"),
  weapon("Two_Hand_Axes", "Двуручные топоры", "two"),
  weapon("One_Hand_Maces", "Одноручные булавы", "one"),
  weapon("Two_Hand_Maces", "Двуручные булавы", "two"),
  weapon("One_Hand_Swords", "Одноручные мечи", "one"),
  weapon("Thrusting_One_Hand_Swords", "Шпаги", "one"),
  weapon("Two_Hand_Swords", "Двуручные мечи", "two"),
  weapon("Staves", "Посохи", "two"),
  weapon("Warstaves", "Воинские посохи", "two"),
  weapon("Sceptres", "Скипетры", "one"),
  weapon("Claws", "Когти", "one"),
  weapon("Bows", "Луки", "two"),
  weapon("Wands", "Жезлы", "one"),
  weapon("Daggers", "Кинжалы", "one"),
  weapon("Rune_Daggers", "Рунические кинжалы", "one"),
  armour("Body_Armours", "Нательные доспехи"),
  armour("Helmets", "Шлемы"),
  armour("Gloves", "Перчатки"),
  armour("Boots", "Сапоги"),
  armour("Shields", "Щиты"),
  jewellery("Rings", "Кольца"),
  jewellery("Amulets", "Амулеты"),
  jewellery("Belts", "Пояса"),
  jewellery("Quivers", "Колчаны"),
];

const CARD_START = '<div class="col"><div class="d-flex border-top rounded">';
const AFFIX_TYPES = { 1: "prefix", 2: "suffix" };

export function pageData(html) {
  const view = parseModsView(html);
  if (view === undefined) return undefined;
  const levels = baseLevels(html);
  const icons = baseIcons(html);
  return {
    bases: parseBases(html).map((base) => ({ ...base, icon: icons.get(base.id), level: levels.get(base.id) ?? 1 })),
    mods: view.normal
      .filter((mod) => AFFIX_TYPES[mod.ModGenerationTypeID] !== undefined)
      .map((mod) => ({
        affix: AFFIX_TYPES[mod.ModGenerationTypeID],
        family: mod.ModFamilyList.join("+"),
        level: Number(mod.Level),
        lines: modLines(mod.str),
        name: decode(mod.Name),
      })),
    texts: baseImplicits(html),
  };
}

function baseImplicits(html) {
  return html
    .split(CARD_START)
    .slice(1)
    .filter((card) => /class="whiteitem [^"]*"/.test(card))
    .flatMap((card) => [...card.matchAll(/<div class="implicitMod">([\s\S]*?)<\/div>/g)].flatMap((match) => modLines(match[1])))
    .filter((line) => !line.startsWith("["));
}

function modLines(html) {
  return html
    .split(/<br\s*\/?>/)
    .map(decode)
    .filter(Boolean);
}

function weapon(page, name, hands) {
  return { category: "weapon", hands, id: page.toLowerCase(), name, pages: [page] };
}

function armour(kind, name) {
  return { category: "armour", id: kind.toLowerCase(), name, pages: ATTRIBUTES.map((attribute) => `${kind}_${attribute}`) };
}

function jewellery(page, name) {
  return { category: "jewellery", id: page.toLowerCase(), name, pages: [page] };
}
