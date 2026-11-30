import { For, Show, useContext } from "solid-js";
import { BestiaryContext } from "../context";
import { FilterSelect } from "~/components/FilterSelect";

export function BeastFilters() {
  const { applyFilters, availableFamilies, availableGroups, showYellowBeasts, state } = useContext(BestiaryContext);

  return (
    <div class="flex flex-wrap items-center gap-3">
      <Show when={showYellowBeasts()}>
        <For each={colors}>
          {([color, label, style]) => (
            <label class="label cursor-pointer gap-2">
              <input
                checked={state().colors.includes(color)}
                class={`checkbox checkbox-sm ${style}`}
                onChange={(event) => applyFilters({
                  colors: event.currentTarget.checked
                    ? [...state().colors, color]
                    : state().colors.filter((selected) => selected !== color),
                })}
                type="checkbox"
              />
              {label}
            </label>
          )}
        </For>
      </Show>
      <FilterSelect
        allLabel="Все"
        label="Группа"
        onChange={(group) => applyFilters({ group })}
        options={availableGroups()}
        value={availableGroups().includes(state().group) ? state().group : ""}
      />
      <FilterSelect
        allLabel="Все"
        label="Семейство"
        onChange={(family) => applyFilters({ family })}
        options={availableFamilies()}
        value={availableFamilies().includes(state().family) ? state().family : ""}
      />
    </div>
  );
}

const colors = [["red", "Красные", "checkbox-error"], ["yellow", "Жёлтые", "checkbox-warning"]] as const;
