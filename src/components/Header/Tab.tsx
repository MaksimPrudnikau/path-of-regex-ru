import { A, useLocation } from "@solidjs/router";
import { children, createMemo, type ParentProps } from "solid-js";

type Props = {
  icon: string;
  disabled?: boolean;
};

export function Tab(props: ParentProps<Props>) {
  const c = children(() => props.children);
  const params = useLocation();

  const isActive = createMemo(() => params.pathname.includes(props.icon));

  return (
    <div
      classList={{
        tooltip: props.disabled,
        "hidden sm:inline-block": props.disabled,
      }}
      data-tip={"Скоро..."}
    >
      <A
        aria-current={isActive() ? "page" : undefined}
        aria-disabled={props.disabled}
        class={
          "flex items-center gap-1.5 rounded-field border border-transparent px-2 py-1.5 text-sm hover:bg-base-300 sm:gap-2 sm:px-3"
        }
        classList={{
          "bg-base-300 border-base-content/15": isActive(),
          "pointer-events-none opacity-30 line-through": props.disabled,
        }}
        href={`/${props.icon}`}
        tabindex={props.disabled ? -1 : undefined}
      >
        <img alt="" class="size-6 object-contain sm:size-8" height={32} src={`/icons/${props.icon}.png`} width={32} />
        {c()}
      </A>
    </div>
  );
}
