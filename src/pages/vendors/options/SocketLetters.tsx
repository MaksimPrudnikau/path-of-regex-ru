import { Index, Show } from "solid-js";

type Props = {
  letters: string;
};

export function SocketLetters(props: Props) {
  return (
    <span aria-label={props.letters} class="flex items-center gap-0.5">
      <Index each={[...props.letters]}>
        {(letter, index) => (
          <>
            <Show when={index > 0}>
              <span aria-hidden="true" class="text-base-content/40">
                -
              </span>
            </Show>
            <span aria-hidden="true" class={`badge badge-sm w-6 px-0 font-bold ${SOCKET_TONES[letter()] ?? "badge-neutral"}`}>
              {letter() === "*" ? "?" : letter()}
            </span>
          </>
        )}
      </Index>
    </span>
  );
}

const SOCKET_TONES: Record<string, string> = {
  З: "badge-success",
  К: "badge-error",
  С: "badge-info",
};
