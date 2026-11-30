import { createMemo, useContext } from "solid-js";
import { VendorWindowContext } from "../context";
import type { VendorMod } from "../data";
import { tierAlternatives } from "../regex-panel/buildVendorRegex";
import { ModSelect } from "./ModSelect";
import { OverlapHint } from "./OverlapHint";
import { TierSelect } from "./TierSelect";

type Props = {
  mod: VendorMod;
};

export function AffixLine(props: Props) {
  const { replaceMod, setTiers, tiersOf } = useContext(VendorWindowContext);
  const overlaps = createMemo(() => {
    const regexes = tierAlternatives(props.mod, tiersOf(props.mod.id) ?? []);
    const sources = [props.mod, ...props.mod.tiers].filter((source) => source.regex !== null && regexes.includes(source.regex));
    const found = [...new Set(sources.flatMap((source) => source.overlaps ?? []))];
    return found.length > 0 ? found : undefined;
  });

  return (
    <div class="flex min-w-0 items-center gap-1">
      <TierSelect mod={props.mod} />
      <ModSelect
        affix={props.mod.affix}
        class="min-w-0 flex-1 border-base-content/25 bg-base-100 font-semibold"
        onSelect={(modId) => replaceMod(props.mod.id, modId)}
        placeholder="Свойство"
        value={props.mod.id}
      />
      <OverlapHint overlaps={overlaps()} />
      <button
        aria-label="Убрать свойство"
        class="btn btn-ghost btn-sm btn-square shrink-0 text-base-content/60"
        onClick={() => setTiers(props.mod.id, undefined)}
        type="button"
      >
        ✕
      </button>
    </div>
  );
}
