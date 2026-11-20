const STORAGE_KEY = "path-of-regex-league";

export function readSavedLeague(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "";
  } catch (error) {
    console.error(`[league] Не удалось прочитать лигу из localStorage (${STORAGE_KEY}), беру текущую лигу`, error);
    return "";
  }
}

export function writeSavedLeague(league: string) {
  try {
    localStorage.setItem(STORAGE_KEY, league);
  } catch (error) {
    console.error(`[league] Не удалось сохранить лигу в localStorage (${STORAGE_KEY}), выбор пропадёт после перезагрузки`, error);
  }
}
