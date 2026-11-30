import { Index } from "solid-js";
import { AnyBeastSlot } from "./AnyBeastSlot";

type Props = {
  count: number;
};

export function AnyBeastSlots(props: Props) {
  return (
    <span
      class="tooltip tooltip-left flex shrink-0 items-center gap-1"
      data-tip={props.count === 1 ? "Подходит любой красный зверь" : `Подойдут любые красные звери, всего ${props.count}`}
    >
      <Index each={Array.from({ length: props.count })}>{() => <AnyBeastSlot />}</Index>
    </span>
  );
}
