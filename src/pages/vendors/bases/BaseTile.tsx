import { Show } from "solid-js";
import { baseIcon, type VendorBase } from "../data";

type Props = {
  base: VendorBase;
  isSelected: boolean;
  onClick: () => void;
};

export function BaseTile(props: Props) {
  return (
    <button
      aria-pressed={props.isSelected}
      class="btn relative h-auto min-w-0 flex-col gap-1 px-2 py-2 font-normal"
      classList={{ "btn-ghost border-base-content/25 bg-base-200": !props.isSelected, "btn-soft btn-primary border-primary": props.isSelected }}
      onClick={() => props.onClick()}
      title={props.base.name}
      type="button"
    >
      <Show when={props.isSelected}><span aria-hidden="true" class="absolute top-2 right-2 text-sm font-bold">✓</span></Show>
      <img alt="" class="h-14 w-full object-contain" height={56} loading="lazy" src={baseIcon(props.base.id)} width={56} />
      <span class="text-center text-xs leading-tight">{props.base.name}</span>
      <span class="text-xs opacity-75">Ур. {props.base.level}</span>
    </button>
  );
}
