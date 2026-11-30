type Props = {
  compact?: boolean;
  isAnd: boolean;
  onChange: (isAnd: boolean) => void;
  title: string;
};

export function JoinToggle(props: Props) {
  return (
    <div class="join" title={props.title}>
      <button
        aria-pressed={props.isAnd}
        class="btn join-item uppercase"
        classList={{ "btn-sm min-w-14": props.compact, "min-w-20": !props.compact, "btn-primary": props.isAnd, "btn-ghost border-base-content/20": !props.isAnd }}
        onClick={() => props.onChange(true)}
        type="button"
      >
        и
      </button>
      <button
        aria-pressed={!props.isAnd}
        class="btn join-item uppercase"
        classList={{ "btn-sm min-w-14": props.compact, "min-w-20": !props.compact, "btn-primary": !props.isAnd, "btn-ghost border-base-content/20": props.isAnd }}
        onClick={() => props.onChange(false)}
        type="button"
      >
        или
      </button>
    </div>
  );
}
