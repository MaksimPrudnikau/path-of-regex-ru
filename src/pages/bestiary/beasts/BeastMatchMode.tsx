import { For, useContext } from "solid-js";
import { BestiaryContext } from "../context";

export function BeastMatchMode() {
  const { state, setListMatchMode } = useContext(BestiaryContext);

  return (
    <div aria-label="Совпадение с выбранными зверями" class="row items-center gap-1 text-sm sm:gap-3" role="radiogroup">
      <For each={options}>
        {([mode, label]) => (
          <label class="row cursor-pointer items-center gap-1 sm:gap-3">
            <input checked={state().listMatchMode === mode} class="radio radio-primary radio-xs shrink-0 rounded-md sm:radio-sm" name="bestiary-match-mode" onChange={() => setListMatchMode(mode)} type="radio" />
            <span>{label}</span>
          </label>
        )}
      </For>
    </div>
  );
}

const options = [["any", "Любой"], ["all", "Все"]] as const;
