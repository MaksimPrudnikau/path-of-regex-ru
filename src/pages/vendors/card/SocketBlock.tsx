import { createMemo, Show, useContext } from "solid-js";
import { VendorWindowContext } from "../context";
import { EMPTY_LAYOUT, layoutCodes } from "../sockets/layout";
import { maxSockets } from "../sockets/maxSockets";
import { SocketBoard } from "../sockets/SocketBoard";

export function SocketBlock() {
  const { setSockets, state } = useContext(VendorWindowContext);
  const max = createMemo(() => maxSockets(state().bases));
  const hasRequirement = createMemo(() => layoutCodes(state().sockets, max()).length > 0);

  return (
    <div class="col gap-2 rounded-field border border-base-content/10 bg-base-300 p-3">
      <div class="flex items-center gap-2">
        <h5 class="text-sm">Гнёзда</h5>
        <Show when={state().sockets !== EMPTY_LAYOUT}>
          <button class="btn btn-ghost btn-xs ml-auto font-normal text-base-content/60" onClick={() => setSockets(EMPTY_LAYOUT)} type="button">
            Очистить
          </button>
        </Show>
      </div>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <SocketBoard layout={state().sockets} max={max()} onChange={setSockets} />
        <div class="min-w-32 flex-1 text-xs leading-relaxed text-base-content/80">
          <p class="mb-1 font-semibold">{hasRequirement() ? "Учитываются выбранные гнёзда" : "Любые гнёзда"}</p>
          <p>Нажмите на круг, чтобы выбрать цвет. Нажмите на перемычку, чтобы связать два гнезда.</p>
        </div>
      </div>
    </div>
  );
}
