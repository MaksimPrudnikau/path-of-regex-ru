import { useContext } from "solid-js";
import { JoinToggle } from "~/pages/flasks/card/JoinToggle";
import { VendorWindowContext } from "../context";

export function AffixJoin() {
  const { state, update } = useContext(VendorWindowContext);

  return (
    <div class="divider my-1 h-8 gap-2">
      <JoinToggle
        compact
        isAnd={state().matchBoth}
        onChange={(matchBoth) => update({ matchBoth })}
        title="И: нужны префикс и суффикс сразу. ИЛИ: хватит любого из них"
      />
    </div>
  );
}
