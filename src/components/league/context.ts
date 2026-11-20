import { type Accessor, createContext } from "solid-js";

export type LeagueControls = {
  league: Accessor<string>;
  defaultLeague: Accessor<string>;
  leagues: Accessor<string[]>;
  setLeague: (league: string) => void;
};

export const LeagueContext = createContext<LeagueControls>({} as unknown as LeagueControls);

export function isPermanentLeague(name: string): boolean {
  return name === "Standard" || name === "Hardcore";
}
