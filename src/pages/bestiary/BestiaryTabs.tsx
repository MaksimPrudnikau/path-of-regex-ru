import { For, useContext } from "solid-js";
import { BestiaryContext, type BestiaryTab } from "./context";

export function BestiaryTabs() {
  const { setTab, tab } = useContext(BestiaryContext);

  return (
    <div aria-label="Разделы бестиария" class="tabs tabs-box w-fit gap-2" role="tablist">
      <For each={tabs}>
        {([id, label], index) => (
          <button
            aria-controls={`bestiary-panel-${id}`}
            aria-selected={tab() === id}
            class="tab border border-base-content/15"
            classList={{ "tab-active border-primary": tab() === id }}
            id={`bestiary-tab-${id}`}
            onClick={() => setTab(id)}
            onKeyDown={(event) => {
              const next = nextTab(event.key, index());
              if (!next) return;
              event.preventDefault();
              setTab(next);
              document.getElementById(`bestiary-tab-${next}`)?.focus();
            }}
            role="tab"
            tabindex={tab() === id ? 0 : -1}
            type="button"
          >
            {label}
          </button>
        )}
      </For>
    </div>
  );
}

const tabs: [BestiaryTab, string][] = [["recipes", "Рецепты"], ["list", "Список"]];

function nextTab(key: string, index: number): BestiaryTab | undefined {
  if (key === "Home") return "recipes";
  if (key === "End") return "list";
  if (key === "ArrowLeft" || key === "ArrowRight") return tabs[1 - index][0];
}
