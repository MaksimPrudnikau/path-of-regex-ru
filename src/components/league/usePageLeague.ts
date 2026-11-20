import { createSignal, onMount, useContext } from "solid-js";
import { isPermanentLeague, LeagueContext } from "./context";

export function usePageLeague() {
  const { defaultLeague, league } = useContext(LeagueContext);
  const [isMounted, setIsMounted] = createSignal(false);
  onMount(() => setIsMounted(true));
  const pageLeague = () => (isMounted() ? league() : defaultLeague());
  return { isPermanent: () => isPermanentLeague(pageLeague()), league: pageLeague };
}
