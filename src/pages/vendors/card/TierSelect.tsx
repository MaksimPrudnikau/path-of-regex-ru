import { createMemo, createUniqueId, For, Show, useContext } from "solid-js";
import { TierOption } from "~/pages/flasks/card/TierOption";
import { VendorWindowContext } from "../context";
import type { VendorMod } from "../data";
import { includedValues } from "./modValues";
import { visibleTiers } from "./selectedMods";

type Props = {
  mod: VendorMod;
};

export function TierSelect(props: Props) {
  const { groups, setTiers, tiersOf } = useContext(VendorWindowContext);
  const selected = createMemo(() => tiersOf(props.mod.id) ?? []);
  const visible = createMemo(() => visibleTiers(props.mod, groups()));
  const label = createMemo(() => tierLabel(selected(), visible()));
  const toggle = (index: number) => setTiers(props.mod.id, toggled(selected(), index, props.mod.tiers.length));
  const id = `tiers-${createUniqueId()}`;

  return (
    <Show fallback={<span class="select select-sm select-disabled w-[clamp(4.5rem,23%,6rem)] shrink-0">Любой</span>} when={visible().length > 1}>
      <button aria-label="Тиры" class="select select-sm w-[clamp(4.5rem,23%,6rem)] shrink-0 items-center" popovertarget={id} style={{ "anchor-name": `--${id}` }} type="button">
        <span class="truncate">{label()}</span>
      </button>
      <ul
        class="dropdown menu my-1 w-56 rounded-box border border-base-content/15 bg-base-100 p-1 shadow-lg [position-try-fallbacks:flip-block]"
        id={id}
        popover
        style={{ "position-anchor": `--${id}` }}
      >
        <TierOption checked={selected().length === 0} label={`Любой: ${includedValues(props.mod, visible())}`} onChange={() => setTiers(props.mod.id, [])} />
        <For each={visible()}>
          {(tierIndex, position) => (
            <TierOption
              checked={selected().includes(tierIndex)}
              label={`T${position() + 1}: ${includedValues(props.mod, [tierIndex])}, ${props.mod.tiers[tierIndex].name}`}
              onChange={() => toggle(tierIndex)}
            />
          )}
        </For>
      </ul>
    </Show>
  );
}

function tierLabel(tiers: number[], visible: number[]): string {
  if (tiers.length === 0) return "Любой";
  return tiers.map((index) => (visible.includes(index) ? `T${visible.indexOf(index) + 1}` : "T?")).join(", ");
}

function toggled(tiers: number[], index: number, total: number): number[] {
  const next = tiers.includes(index) ? tiers.filter((tier) => tier !== index) : [...tiers, index].sort((a, b) => a - b);
  return next.length === total ? [] : next;
}
