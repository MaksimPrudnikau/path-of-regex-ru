import { Show, Suspense, useContext } from "solid-js";
import { FilterSelect } from "../FilterSelect";
import { LeagueContext } from "./context";
import { usePageLeague } from "./usePageLeague";

export function LeagueSelect() {
  const { leagues, setLeague } = useContext(LeagueContext);
  const { league } = usePageLeague();

  return (
    <Suspense>
      <Show keyed when={leagues().length > 0 && league()}>
        {(current) => <FilterSelect label="Лига" onChange={setLeague} options={leagues()} value={current} />}
      </Show>
    </Suspense>
  );
}
