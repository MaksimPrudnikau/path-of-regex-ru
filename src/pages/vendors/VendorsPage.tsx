import { Show, useContext } from "solid-js";
import { WindowList } from "./card/WindowList";
import { VendorsContext } from "./context";
import { ProfileHeader } from "./ProfileHeader";
import { RegexPanel } from "./regex-panel/RegexPanel";

export function VendorsPage() {
  const { addWindow, state } = useContext(VendorsContext);

  return (
    <main class="mx-auto flex w-full max-w-[90rem] flex-col gap-4 py-5 sm:gap-5">
      <ProfileHeader />
      <RegexPanel />
      <section aria-labelledby="vendor-filters" class="min-w-0">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-base" id="vendor-filters">Условия поиска</h3>
          <button
            class="btn btn-sm border-base-content/20"
            classList={{ "btn-primary": state().windows.length === 0 }}
            onClick={() => addWindow({})}
            type="button"
          >
            + Добавить окно
          </button>
        </div>
        <Show when={state().windows.length} fallback={
          <p class="rounded-box border border-dashed border-base-content/20 bg-base-200 p-4 text-sm text-base-content/80">
            Добавьте окно и выберите базы предметов, гнёзда или свойства.
          </p>
        }>
          <WindowList />
        </Show>
      </section>
    </main>
  );
}
