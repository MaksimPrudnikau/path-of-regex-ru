import { createMemo, For, Show, useContext } from "solid-js";
import { VendorWindowContext } from "../context";
import { AFFIX_LABELS, type Affix } from "../data";
import { AffixLine } from "./AffixLine";
import { ModSelect } from "./ModSelect";
import { selectedMods } from "./selectedMods";

type Props = {
  affix: Affix;
};

export function AffixBlock(props: Props) {
  const { setTiers, state } = useContext(VendorWindowContext);
  const mods = createMemo(() => selectedMods(state(), props.affix));

  return (
    <div class="col gap-2">
      <h5 class="text-sm">{AFFIX_LABELS[props.affix]}</h5>
      <For each={mods()}>
        {(mod, index) => (
          <>
            <Show when={index() > 0}>
              <span class="pl-2 text-xs text-base-content/50">или</span>
            </Show>
            <AffixLine mod={mod} />
          </>
        )}
      </For>
      <ModSelect
        affix={props.affix}
        class="w-auto max-w-full self-start border-base-content/25 bg-base-100"
        onSelect={(modId) => setTiers(modId, [])}
        placeholder={props.affix === "prefix" ? "+ Добавить префикс" : "+ Добавить суффикс"}
        value=""
      />
    </div>
  );
}
