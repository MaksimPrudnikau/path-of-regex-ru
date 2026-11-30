import { Show } from "solid-js";

type Props = {
  overlaps: string[] | undefined;
};

export function OverlapHint(props: Props) {
  return (
    <Show when={props.overlaps?.length}>
      <span class="tooltip tooltip-left shrink-0 before:max-w-72" data-tip={`Строка поиска подсветит и это: ${props.overlaps?.join("; ")}`}>
        <span aria-label="Есть лишние совпадения" class="badge badge-warning badge-xs font-bold">
          !
        </span>
      </span>
    </Show>
  );
}
