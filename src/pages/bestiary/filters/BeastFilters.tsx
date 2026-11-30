import { useContext } from "solid-js";
import { BestiaryContext } from "../context";
import { families, groups } from "../data";
import { FilterSelect } from "~/components/FilterSelect";

export function BeastFilters() {
  const { applyFilters, state } = useContext(BestiaryContext);

  return (
    <div class="flex flex-wrap items-center gap-3">
      <FilterSelect
        allLabel="Все"
        label="Группа"
        onChange={(group) => applyFilters({ group })}
        options={groups}
        value={state().group}
      />
      <FilterSelect
        allLabel="Все"
        label="Семейство"
        onChange={(family) => applyFilters({ family })}
        options={families}
        value={state().family}
      />
    </div>
  );
}
