export type League = {
  name: string;
  divineChaos: number | null;
  prices: Partial<Record<string, number>>;
};

export type PriceSnapshot = {
  leagues: League[];
  updatedAt: string;
  isLive: boolean;
};

export function pricesOf(snapshotData: PriceSnapshot, league: string): League["prices"] {
  return pricesForLeague(snapshotData, league)?.prices ?? {};
}

export function divineChaosOf(snapshotData: PriceSnapshot, league: string): number | null {
  return pricesForLeague(snapshotData, league)?.divineChaos ?? null;
}

function pricesForLeague(snapshotData: PriceSnapshot, league: string): League | undefined {
  return league === "" ? snapshotData.leagues[0] : snapshotData.leagues.find((item) => item.name === league);
}

export function formatChaos(price: number): string {
  if (price >= 10) return Math.round(price).toString();
  return price.toFixed(price >= 1 ? 1 : 2);
}
