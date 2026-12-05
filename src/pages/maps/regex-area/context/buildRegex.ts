import {
  IncludeMapType,
  type MapsStore,
  type ModRange,
  PositiveModsType,
} from '~/pages/maps/context/maps'
import {
  type Config,
  generateModRangeRegex,
} from './regex-builders/modRange.builder'

export const buildRegex = (store: MapsStore, regexById?: ReadonlyMap<number, string>): string => {
  const {
    positiveMods,
    negativeMods,

    level,
    quality,
    quantity,
    packSize,
    rarity,

    moreCurrency,
    moreMaps,

    includeNormalMaps,
    includeMagicMaps,
    includeRareMaps,
    includeMapsType,

    includeUnidentifiedMaps,
    includeUnidentifiedMapsType,

    includeCorruptedMaps,
    includeCorruptedMapsType,
    positiveModsType,
  } = store;
  const getRegex = ({ id, regex }: MapsStore["positiveMods"][number]) =>
    regexById?.get(id) ?? regex;
  const positive = positiveMods
    .map(getRegex)
    .join(positiveModsType === PositiveModsType.Any ? "|" : `" "`);

  const negative = negativeMods.map(getRegex).join("|");

  const resultArray: string[] = [];

  if (negativeMods.length > 0) {
    resultArray.push(`!${negative}`);
  }

  if (positiveMods.length > 0) {
    resultArray.push(positive);
  }

  const addIfHas = numberArrayUpdater(resultArray);

  addIfHas(level, "Ур. {0}", { maxAllowed: 17, withBraces: false });
  addIfHas(quality, "во: {0}$", { maxAllowed: 20 });

  addIfHas(quantity, "^Наг.+: \\+{0}%");
  addIfHas(rarity, "^Ред.+: \\+{0}%");
  addIfHas(packSize, "ров: \\+{0}%");
  addIfHas(moreCurrency, "юты: \\+{0}%");
  addIfHas(moreMaps, "арт: \\+{0}%");

  const includeMapsRegexArr = [
    [includeNormalMaps, "О"],
    [includeMagicMaps, "В"],
    [includeRareMaps, "Р"],
  ]
    .filter((x) => x[0])
    .map(([_, reg]) => reg);

  const includeMaps = includeMapsRegexArr.length > 0 && includeMapsRegexArr.length < 3;

  const addCheckbox = checkboxArrayUpdated(resultArray);
  const includeMapsRegex = includeMapsRegexArr.join("|");
  addCheckbox(
    includeMaps,
    includeMapsType,
    `ть: ${includeMapsRegexArr.length > 1 ? `(${includeMapsRegex})` : `${includeMapsRegex}`}`,
  );
  addCheckbox(includeUnidentifiedMaps, includeUnidentifiedMapsType, "Неоп");
  addCheckbox(includeCorruptedMaps, includeCorruptedMapsType, "сквернено");

  return resultArray.map((reg) => `"${reg}"`).join(" ");
};

function hasRange(range: ModRange): boolean {
  return !!range.min || !!range.max;
}

function numberArrayUpdater(array: string[]) {
  return (range: ModRange, format: string, config?: Config) => {
    if (!hasRange(range)) {
      return;
    }

    const regex = generateModRangeRegex(range, config);

    array.push(stringFormat(format, regex));
  };
}

function checkboxArrayUpdated(array: string[]) {
  return (map: boolean | undefined, type: IncludeMapType, regex: string) => {
    if (!map) {
      return;
    }

    array.push(type === IncludeMapType.Exclude ? `!${regex}` : regex);
  };
}

function stringFormat(str: string, ...args: string[]) {
  return str.replace(/{(\d+)}/g, (_, index) => args[index] || "");
}
