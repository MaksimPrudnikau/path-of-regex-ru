import { pluralForm } from "./poedb.mjs";

export const TEXT_GROUPS = [
  {
    id: "movement",
    options: [
      { affix: "Быстрый", id: "ms10", label: "10%" },
      { affix: "Резкий", id: "ms15", label: "15%" },
    ],
    title: "Скорость передвижения у ботинок",
  },
  {
    id: "wands",
    options: [
      { id: "wand-any", label: "Любые чары", line: /^\+# к уровню всех камней умений (физических )?чар/ },
      { id: "wand-fire", label: "Огонь", line: /^\+# к уровню всех камней умений чар огня$/ },
      { id: "wand-cold", label: "Холод", line: /^\+# к уровню всех камней умений чар холода$/ },
      { id: "wand-lightning", label: "Молния", line: /^\+# к уровню всех камней умений чар молнии$/ },
      { id: "wand-chaos", label: "Хаос", line: /^\+# к уровню всех камней умений чар хаоса$/ },
      { id: "wand-physical", label: "Физические", line: /^\+# к уровню всех камней умений физических чар$/ },
    ],
    title: "+1 к уровню камней чар",
  },
  {
    id: "damage",
    options: [
      { id: "physical", label: "Увеличение физического урона", line: /^#% увеличение физического урона$/ },
      { id: "fire-dot", label: "Множитель постепенного урона от огня", line: /^\+#% к множителю постепенного урона от огня$/ },
      { id: "cold-dot", label: "Множитель постепенного урона от холода", line: /^\+#% к множителю постепенного урона от холода$/ },
      { id: "chaos-dot", label: "Множитель постепенного урона хаосом", line: /^\+#% к множителю постепенного урона хаосом$/ },
    ],
    title: "Урон оружия",
  },
  {
    id: "weapons",
    options: [
      { classes: ["Одноручные топоры", "Двуручные топоры"], id: "axe", label: "Топоры" },
      { classes: ["Одноручные булавы", "Двуручные булавы"], id: "mace", label: "Булавы" },
      { classes: ["Одноручные мечи", "Шпаги", "Двуручные мечи"], id: "sword", label: "Мечи" },
      { classes: ["Посохи", "Воинские посохи"], id: "staff", label: "Посохи" },
      { classes: ["Скипетры"], id: "sceptre", label: "Скипетры" },
      { classes: ["Когти"], id: "claw", label: "Когти" },
      { classes: ["Луки"], id: "bow", label: "Луки" },
      { classes: ["Жезлы"], id: "wand", label: "Жезлы" },
      { classes: ["Кинжалы", "Рунические кинжалы"], id: "dagger", label: "Кинжалы" },
      { classes: ["Щиты"], id: "shield", label: "Щиты" },
    ],
    title: "Тип оружия, подсвечивается всегда",
  },
];

export function optionTargets(option, corpus) {
  if (option.classes) return option.classes.map(classLine);
  if (option.line) return corpus.modLines.filter((line) => option.line.test(line));
  const forms = corpus.affixes.find((affix) => affix[0] === option.affix);
  return forms ? [pluralForm(forms)] : [];
}

export function classLine(className) {
  return `Класс предмета: ${className}`;
}
