import { createSignal, onMount, useContext } from "solid-js";
import { LeagueContext } from "./context";

export function usePageLeague() {
  const { defaultLeague, league } = useContext(LeagueContext);
  const [isMounted, setIsMounted] = createSignal(false);
  onMount(() => setIsMounted(true));
  return { league: () => (isMounted() ? league() : defaultLeague()) };
}
