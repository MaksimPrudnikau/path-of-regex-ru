import { createMemo, For, Show } from "solid-js";
import type { VendorBase } from "../data";
import { BaseTile } from "./BaseTile";

type Props = {
  bases: VendorBase[];
  selected: string[];
  showAll?: boolean;
  onSelect: (baseIds: string[], selected: boolean) => void;
};

export function BaseGrid(props: Props) {
  const ids = createMemo(() => props.bases.map((base) => base.id));
  const selected = createMemo(() => new Set(props.selected));
  const isAllSelected = createMemo(() => ids().length > 0 && ids().every((id) => selected().has(id)));
  const isSelected = (id: string) => selected().has(id);

  return (
    <div class="col min-w-0 gap-2">
      <Show when={props.showAll}>
        <button class="btn btn-sm self-start" classList={{ "btn-primary": isAllSelected(), "btn-ghost border-base-content/20": !isAllSelected() }} onClick={() => props.onSelect(ids(), !isAllSelected())} type="button">
          {isAllSelected() ? "Снять все базы класса" : "Выбрать все базы класса"}
        </button>
      </Show>
      <div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,7rem),1fr))] content-start gap-2 md:max-h-[53dvh] md:overflow-y-auto md:overscroll-contain md:pr-1">
        <For each={props.bases.toSorted((a, b) => a.level - b.level)} fallback={<p class="col-span-full p-2 text-sm text-base-content/75">Базы с таким названием не найдены.</p>}>
          {(base) => <BaseTile base={base} isSelected={isSelected(base.id)} onClick={() => props.onSelect([base.id], !isSelected(base.id))} />}
        </For>
      </div>
    </div>
  );
}
