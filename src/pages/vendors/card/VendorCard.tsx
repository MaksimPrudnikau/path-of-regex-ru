import { createUniqueId, Show, useContext } from "solid-js";
import { type VendorWindow, VendorsContext } from "../context";
import { AffixBlock } from "./AffixBlock";
import { AffixJoin } from "./AffixJoin";
import { BaseBlock } from "./BaseBlock";
import { canHaveSockets } from "./selectedBases";
import { SocketBlock } from "./SocketBlock";
import { VendorWindowProvider } from "./VendorWindowProvider";

type Props = {
  window: VendorWindow;
  number: number;
};

export function VendorCard(props: Props) {
  const { duplicateWindow, removeWindow } = useContext(VendorsContext);
  const heading = createUniqueId();

  return (
    <VendorWindowProvider window={props.window}>
      <section aria-labelledby={heading} class="card @container w-full min-w-0 border border-base-content/15 bg-base-200">
        <div class="card-body gap-4 p-4 sm:p-5">
          <div class="flex flex-wrap items-center gap-1 border-b border-base-content/15 pb-3">
            <h4 class="mr-auto text-base" id={heading}>Окно {props.number}</h4>
            <button class="btn btn-ghost btn-sm" onClick={() => duplicateWindow(props.window.id)} type="button">
              Дублировать
            </button>
            <button class="btn btn-ghost btn-sm text-error" onClick={() => removeWindow(props.window.id)} type="button">
              Удалить
            </button>
          </div>
          <div class="grid gap-4 @min-[40rem]:grid-cols-2">
            <div class="col min-w-0 gap-4">
              <BaseBlock />
              <Show when={canHaveSockets(props.window)}>
                <SocketBlock />
              </Show>
            </div>
            <div class="col min-w-0 gap-1 border-t border-base-content/15 pt-4 @min-[40rem]:border-t-0 @min-[40rem]:border-l @min-[40rem]:pt-0 @min-[40rem]:pl-4">
              <AffixBlock affix="prefix" />
              <AffixJoin />
              <AffixBlock affix="suffix" />
            </div>
          </div>
        </div>
      </section>
    </VendorWindowProvider>
  );
}
