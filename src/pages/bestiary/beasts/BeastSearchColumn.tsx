import { createMemo, createSignal, For, Show, useContext } from "solid-js";
import { SearchHeader } from "~/pages/maps/mod-search-table/mod-search/SearchHeader";
import { BestiaryContext } from "../context";
import { BeastMatchMode } from "./BeastMatchMode";
import { RankedBeastRow } from "./RankedBeastRow";

export function BeastSearchColumn(props: { rule: "include" | "exclude" }) {
  const { visibleBeasts } = useContext(BestiaryContext);
  const [search, setSearch] = createSignal("");
  const isInclude = () => props.rule === "include";
  const action = () => isInclude() ? "Включить" : "Исключить";
  const filtered = createMemo(() => {
    const query = normalize(search().trim());
    return visibleBeasts().filter((beast) => normalize(beast.name).includes(query));
  });

  return (
    <section aria-label={`${action()} зверей`} class="col w-full min-w-0 items-start gap-2">
      <SearchHeader compact title={
        <>
          <span class="font-bold uppercase" classList={{ "text-primary": isInclude(), "text-red-500/80": !isInclude() }}>{action()} </span>
          <span>этих зверей</span>
        </>
      }>
        <Show when={isInclude()}><BeastMatchMode /></Show>
      </SearchHeader>
      <label class="input input-sm w-full text-sm">
        <input aria-label={`Найти зверя: ${action()}`} onInput={(event) => setSearch(event.currentTarget.value)} placeholder="Имя зверя" type="search" value={search()} />
      </label>
      <div class="col w-full gap-1">
        <For each={filtered()} fallback={<p class="text-sm text-base-content/60">Звери не найдены</p>}>
          {(beast) => <RankedBeastRow beast={beast} rule={props.rule} />}
        </For>
      </div>
    </section>
  );
}

function normalize(text: string): string {
  return text.toLowerCase().replaceAll("ё", "е");
}
