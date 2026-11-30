import { useContext } from "solid-js";
import { VendorWindowContext } from "../context";
import { baseIcon, type VendorBase } from "../data";
import { OverlapHint } from "./OverlapHint";

type Props = {
  base: VendorBase;
};

export function BaseChip(props: Props) {
  const { selectBases } = useContext(VendorWindowContext);

  return (
    <div class="relative col w-20 items-center gap-1 rounded-box border border-base-content/15 p-1">
      <button
        aria-label={`Убрать ${props.base.name}`}
        class="group col w-full items-center gap-1"
        onClick={() => selectBases([props.base.id], false)}
        type="button"
      >
        <img alt="" class="h-14 w-full object-contain transition-opacity group-hover:opacity-40" src={baseIcon(props.base.id)} />
        <span class="text-center text-xs leading-tight">{props.base.name}</span>
        <span class="btn btn-circle btn-xs btn-error pointer-events-none absolute top-5 opacity-0 transition-opacity group-hover:opacity-100">✕</span>
      </button>
      <span class="absolute top-0.5 right-0.5">
        <OverlapHint overlaps={props.base.overlaps} />
      </span>
    </div>
  );
}
