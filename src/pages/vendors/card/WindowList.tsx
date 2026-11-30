import { Index, Show, useContext } from "solid-js";
import { VendorsContext } from "../context";
import { VendorCard } from "./VendorCard";

export function WindowList() {
  const { state } = useContext(VendorsContext);

  return (
    <div class="flex flex-col gap-3">
      <Show when={state().windows.length > 1}>
        <p class="text-sm text-base-content/75">Предмету достаточно подходить под условия одного окна.</p>
      </Show>
      <div class="grid items-start gap-3 xl:grid-cols-[repeat(auto-fit,minmax(min(100%,23rem),1fr))]">
        <Index each={state().windows}>
          {(window, index) => <VendorCard number={index + 1} window={window()} />}
        </Index>
      </div>
    </div>
  );
}
