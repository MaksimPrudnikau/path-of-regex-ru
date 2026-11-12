import { Show, useContext } from "solid-js";
import { VendorsContext } from "../context";
import type { VendorOption } from "../data";
import { SocketLetters } from "./SocketLetters";

type Props = {
  option: VendorOption;
  isSocket: boolean;
};

export function OptionButton(props: Props) {
  const { isSelected, toggleOption } = useContext(VendorsContext);

  return (
    <button
      aria-pressed={isSelected(props.option.id)}
      class="btn btn-sm h-auto min-h-9 py-1"
      classList={{
        "btn-ghost border-base-content/20": !isSelected(props.option.id),
        "btn-primary": isSelected(props.option.id),
      }}
      onClick={() => toggleOption(props.option.id)}
      title={props.option.regex}
      type="button"
    >
      <Show when={props.isSocket} fallback={props.option.label}>
        <SocketLetters letters={props.option.label} />
      </Show>
    </button>
  );
}
