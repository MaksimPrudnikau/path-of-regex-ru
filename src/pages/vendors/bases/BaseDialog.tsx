import { createMemo, createSignal, createUniqueId, Show, useContext, type Ref } from "solid-js";
import { pastedSearch } from "../card/pastedSearch";
import { VendorsContext } from "../context";
import { vendorData } from "../data";
import { BaseGrid } from "./BaseGrid";
import { ClassList } from "./ClassList";

type Props = {
  ref: Ref<HTMLDialogElement>;
  selected: string[];
  onSelect: (baseIds: string[], selected: boolean) => void;
};

export function BaseDialog(props: Props) {
  const { importRegex } = useContext(VendorsContext);
  const heading = createUniqueId();
  const [classId, setClassId] = createSignal(vendorData.classes[0].id);
  const [query, setQuery] = createSignal("");
  const found = createMemo(() => {
    const words = query().toLowerCase().split(/\s+/).filter(Boolean);
    return words.length === 0 ? undefined : vendorData.bases.filter((base) => words.every((word) => base.name.toLowerCase().includes(word)));
  });
  const classBases = createMemo(() => vendorData.bases.filter((base) => base.class === classId()));

  return (
    <dialog aria-labelledby={heading} class="modal" ref={props.ref}>
      <div class="modal-box col max-h-[90dvh] max-w-6xl gap-3 overflow-y-auto overscroll-contain p-0">
        <div class="sticky top-0 z-10 grid gap-2 border-b border-base-content/15 bg-base-100 px-4 py-3 sm:grid-cols-[1fr_minmax(12rem,20rem)_auto] sm:items-center sm:px-6">
          <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 class="text-lg" id={heading}>Выбор баз</h3>
            <span aria-live="polite" class="text-xs text-base-content/75">Выбрано {props.selected.length}</span>
          </div>
          <input
            aria-label="Поиск базы"
            class="input input-sm col-span-2 row-start-2 w-full sm:col-span-1 sm:col-start-2 sm:row-start-1"
            onInput={(e) => setQuery(e.currentTarget.value)}
            onPaste={(e) => {
              if (pastedSearch(e, importRegex)) setQuery("");
            }}
            placeholder="Поиск по названию…"
            type="search"
            value={query()}
          />
          <form class="col-start-2 row-start-1 justify-self-end sm:col-start-3" method="dialog">
            <button autofocus class="btn btn-primary btn-sm" type="submit">Готово</button>
          </form>
        </div>
        <div class="px-4 pb-4 sm:px-6 sm:pb-6">
          <Show
            fallback={
              <div class="grid items-start gap-3 md:grid-cols-[17rem_minmax(0,1fr)]">
                <ClassList active={classId()} onActivate={setClassId} onSelect={props.onSelect} selected={props.selected} />
                <BaseGrid bases={classBases()} onSelect={props.onSelect} selected={props.selected} showAll />
              </div>
            }
            when={found()}
          >
            {(bases) => <BaseGrid bases={bases()} onSelect={props.onSelect} selected={props.selected} />}
          </Show>
        </div>
      </div>
      <form class="modal-backdrop" method="dialog">
        <button type="submit">Закрыть</button>
      </form>
    </dialog>
  );
}
