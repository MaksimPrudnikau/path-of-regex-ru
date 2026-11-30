import { For, Show, useContext } from "solid-js";
import { VendorWindowContext } from "../context";
import { classIcon } from "../data";
import { BaseChip } from "./BaseChip";
import type { ClassSelection } from "./selectedBases";

type Props = {
  selection: ClassSelection;
};

export function ClassRow(props: Props) {
  const { selectBases } = useContext(VendorWindowContext);
  const removeAll = () => selectBases(props.selection.bases.map((base) => base.id), false);

  return (
    <div class="flex items-start gap-2 rounded-box bg-base-200 p-2">
      <img alt="" class="size-14 shrink-0 object-contain" src={classIcon(props.selection.itemClass.id)} />
      <div class="col min-w-0 flex-1 gap-1">
        <span class="font-semibold">{props.selection.itemClass.name}</span>
        <Show fallback={<span class="text-sm text-base-content/60">Все базы</span>} when={!props.selection.isFull}>
          <div class="flex flex-wrap gap-1.5">
            <For each={props.selection.bases}>{(base) => <BaseChip base={base} />}</For>
          </div>
        </Show>
      </div>
      <button aria-label={`Убрать ${props.selection.itemClass.name}`} class="btn btn-ghost btn-sm btn-square text-base-content/50" onClick={removeAll} type="button">
        ✕
      </button>
    </div>
  );
}
