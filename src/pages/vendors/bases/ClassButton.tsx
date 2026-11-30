import { createMemo, Show } from "solid-js";
import { basesByClass, classIcon, type VendorClass } from "../data";

type Props = {
  itemClass: VendorClass;
  isActive: boolean;
  selected: string[];
  onClick: () => void;
  onSelect: (baseIds: string[], selected: boolean) => void;
};

export function ClassButton(props: Props) {
  const ids = createMemo(() => (basesByClass.get(props.itemClass.id) ?? []).map((base) => base.id));
  const count = createMemo(() => {
    const selected = new Set(props.selected);
    return ids().filter((id) => selected.has(id)).length;
  });

  return (
    <li class="flex-row flex-nowrap items-center">
      <button aria-current={props.isActive ? "true" : undefined} class="flex-1 gap-2 border border-transparent" classList={{ "border-primary/50! bg-primary/10! font-semibold": props.isActive }} onClick={() => props.onClick()} type="button">
        <img alt="" class="size-8 object-contain" height={32} src={classIcon(props.itemClass.id)} width={32} />
        <span class="flex-1">{props.itemClass.name}</span>
        <Show when={count() > 0}>
          <span class="badge badge-sm badge-primary">{count()}</span>
        </Show>
      </button>
      <button
        aria-label={`Снять все базы: ${props.itemClass.name}`}
        class="btn btn-ghost btn-xs btn-square ml-1 text-base-content/50 hover:text-error"
        classList={{ invisible: count() === 0 }}
        disabled={count() === 0}
        onClick={() => props.onSelect(ids(), false)}
        title={`Снять все базы: ${props.itemClass.name}`}
        type="button"
      >
        ✕
      </button>
    </li>
  );
}
