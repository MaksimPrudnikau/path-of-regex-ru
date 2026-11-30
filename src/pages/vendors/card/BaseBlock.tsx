import { For, Show, useContext } from "solid-js";
import { BaseDialog } from "../bases/BaseDialog";
import { VendorWindowContext } from "../context";
import { ClassRow } from "./ClassRow";
import { classSelections } from "./selectedBases";

export function BaseBlock() {
  const { selectBases, state } = useContext(VendorWindowContext);
  let dialog!: HTMLDialogElement;

  return (
    <div class="col gap-2">
      <h5 class="text-sm">Базы предметов</h5>
      <For each={classSelections(state())}>
        {(selection, index) => (
          <>
            <Show when={index() > 0}>
              <span class="pl-2 text-xs text-base-content/50">или</span>
            </Show>
            <ClassRow selection={selection} />
          </>
        )}
      </For>
      <Show when={state().bases.length === 0}>
        <p class="text-sm text-base-content/75">Любой предмет</p>
      </Show>
      <button
        class="btn btn-sm btn-outline self-start border-base-content/25"
        onClick={() => dialog.showModal()}
        type="button"
      >
        {state().bases.length === 0 ? "Выбрать базы" : "Изменить базы"}
      </button>
      <BaseDialog onSelect={selectBases} ref={dialog} selected={state().bases} />
    </div>
  );
}
