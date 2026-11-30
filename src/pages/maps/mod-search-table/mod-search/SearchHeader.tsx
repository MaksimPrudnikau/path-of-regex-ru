import type { JSXElement, ParentProps } from "solid-js";

type Props = {
  compact?: boolean;
  title?: string | JSXElement;
};

export function SearchHeader(props: ParentProps<Props>) {
  return (
    <div class="col w-full items-start gap-2" classList={{ "h-24": !props.compact, "min-h-20 sm:min-h-16": props.compact }}>
      <h2 classList={{ "max-sm:text-base!": props.compact }}>{props.title}</h2>
      <div class={"flex flex-1"}>{props.children}</div>
    </div>
  );
}
