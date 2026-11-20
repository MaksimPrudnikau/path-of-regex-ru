import { createAsync } from "@solidjs/router";
import { batch, createEffect, createSignal, onMount, type ParentProps } from "solid-js";
import { LeagueContext } from "./context";
import { getLeagues } from "./getLeagues";
import { readSavedLeague, writeSavedLeague } from "./storage";

export function LeagueProvider(props: ParentProps) {
  const fetched = createAsync(() => getLeagues());
  const [chosen, setChosen] = createSignal("");
  const [isRestored, setIsRestored] = createSignal(false);
  const leagues = () => fetched() ?? [];
  const defaultLeague = () => leagues()[0] ?? "";
  const league = () => (leagues().includes(chosen()) ? chosen() : defaultLeague());

  onMount(() =>
    batch(() => {
      setChosen(readSavedLeague());
      setIsRestored(true);
    }),
  );

  createEffect(() => {
    const value = chosen();
    if (isRestored()) writeSavedLeague(value);
  });

  return (
    <LeagueContext.Provider value={{ defaultLeague, league, leagues, setLeague: setChosen }}>
      {props.children}
    </LeagueContext.Provider>
  );
}
