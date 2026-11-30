import { createMemo, createSignal, Show } from "solid-js";
import { basesByClass, type VendorClass } from "../data";
import { afterPaint } from "./afterPaint";

type Props = {
  label: string;
  classes: VendorClass[];
  isNested?: boolean;
  selected: string[];
  onSelect: (baseIds: string[], selected: boolean) => void;
};

export function SelectAllTitle(props: Props) {
  const [isPending, setIsPending] = createSignal(false);
  const ids = createMemo(() => props.classes.flatMap((itemClass) => (basesByClass.get(itemClass.id) ?? []).map((base) => base.id)));
  const isAllSelected = createMemo(() => {
    const selected = new Set(props.selected);
    return ids().every((id) => selected.has(id));
  });

  async function toggleAll() {
    if (isPending()) return;
    setIsPending(true);
    await afterPaint();
    props.onSelect(ids(), !isAllSelected());
    setIsPending(false);
  }

  return (
    <li class="menu-title flex-row items-center justify-between" classList={{ "pl-6 text-xs normal-case": props.isNested }}>
      {props.label}
      <button
        aria-busy={isPending()}
        aria-pressed={isAllSelected()}
        class="btn btn-xs min-w-12 font-normal normal-case"
        classList={{ "btn-ghost border-base-content/20": !isAllSelected(), "btn-primary": isAllSelected() }}
        disabled={isPending()}
        onClick={toggleAll}
        title={isAllSelected() ? `Снять все базы: ${props.label}` : `Выбрать все базы: ${props.label}`}
        type="button"
      >
        <Show fallback="Все" when={isPending()}>
          <span aria-label="Выбираю базы" class="loading loading-spinner loading-xs" />
        </Show>
      </button>
    </li>
  );
}
