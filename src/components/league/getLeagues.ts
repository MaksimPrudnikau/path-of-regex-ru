import { query } from "@solidjs/router";
import { fetchLeagues } from "~/pages/bestiary/price/ninja";
import { savedSnapshot } from "~/pages/bestiary/price/prices";

export const getLeagues = query(async (): Promise<string[]> => {
  "use server";
  try {
    return await fetchLeagues();
  } catch (error) {
    console.error("[league] Не удалось загрузить список лиг с poe.ninja, беру лиги из снимка data/bestiary-prices.json", error);
    return savedSnapshot.leagues.map((league) => league.name);
  }
}, "leagues");
