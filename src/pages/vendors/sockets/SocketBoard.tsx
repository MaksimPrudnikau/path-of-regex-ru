import { createMemo, For, Index, Show } from "solid-js";
import { formatLayout, parseLayout, type SocketSlot } from "./layout";
import { SOCKET_ART_DIR, SOCKET_COLORS } from "./socketArt";

type Props = {
  layout: string;
  max: number;
  onChange: (layout: string) => void;
};

export function SocketBoard(props: Props) {
  const layout = createMemo(() => parseLayout(props.layout));
  const setSlot = (index: number, slot: SocketSlot) => {
    const { links, slots } = layout();
    props.onChange(formatLayout({ links, slots: slots.with(index, slot) }));
  };
  const toggleLink = (index: number) => {
    const { links, slots } = layout();
    props.onChange(formatLayout({ links: links.with(index, !links[index]), slots }));
  };

  return (
    <div class="grid w-fit shrink-0 grid-cols-[2.5rem_1.5rem_2.5rem] grid-rows-[2.5rem_1.5rem_2.5rem_1.5rem_2.5rem] place-items-center">
      <Index each={layout().slots}>
        {(slot, index) => {
          const isLinked = () => layout().links[index - 1] || (index < props.max - 1 && layout().links[index]);
          const color = () => slotColor(slot());
          return (
            <Show when={index < props.max}>
              <label
                class="relative z-1 grid size-10 place-items-center rounded-full text-sm font-bold ring-base-content/60 hover:ring-2 focus-within:ring-2"
                style={SLOT_POSITIONS[index]}
              >
                <Show when={color()} fallback={
                  <span aria-hidden="true" class="grid size-full place-items-center rounded-full border-2 border-dashed border-base-content/35 bg-base-300 text-base-content/75">
                    {slot() === "?" || isLinked() ? "?" : "+"}
                  </span>
                }>
                  {(art) => <img alt="" class="size-full object-contain" height={40} src={art().icon} width={40} />}
                </Show>
                <select
                  aria-label={`Цвет гнезда ${index + 1}`}
                  class="absolute inset-0 size-full cursor-pointer opacity-0"
                  onChange={(event) => setSlot(index, (event.currentTarget.value || null) as SocketSlot)}
                  title={color()?.name ?? (slot() === "?" || isLinked() ? "Любой цвет" : "Не задано")}
                  value={slot() ?? ""}
                >
                  <option value="">{isLinked() ? "Любой цвет (связано)" : "Не задано"}</option>
                  <option value="?">Любой цвет</option>
                  <For each={Object.entries(SOCKET_COLORS)}>
                    {([key, art]) => <option value={key}>{art.name}</option>}
                  </For>
                </select>
              </label>
            </Show>
          );
        }}
      </Index>
      <Index each={layout().links}>
        {(isLinked, index) => (
          <Show when={index < props.max - 1}>
            <button
              aria-label={`Связь между гнёздами ${index + 1} и ${index + 2}`}
              aria-pressed={isLinked()}
              class="group relative grid size-full place-items-center rounded-field focus-visible:outline-2"
              onClick={() => toggleLink(index)}
              style={LINK_POSITIONS[index]}
              type="button"
            >
              <Show when={isLinked()} fallback={
                <span class="rounded-full bg-base-content/30 group-hover:bg-base-content/60" classList={{
                  "h-1.5 w-full": index % 2 === 0,
                  "h-full w-1.5": index % 2 === 1,
                }} />
              }>
                <img
                  alt=""
                  class="pointer-events-none absolute w-9 max-w-none object-contain"
                  classList={{ "rotate-90": index % 2 === 1 }}
                  height={15}
                  src={`${SOCKET_ART_DIR}/link.webp`}
                  width={36}
                />
              </Show>
            </button>
          </Show>
        )}
      </Index>
    </div>
  );
}

const SLOT_POSITIONS = [cell(1, 1), cell(3, 1), cell(3, 3), cell(1, 3), cell(1, 5), cell(3, 5)];
const LINK_POSITIONS = [cell(2, 1), cell(3, 2), cell(2, 3), cell(1, 4), cell(2, 5)];

function cell(column: number, row: number) {
  return { "grid-column": `${column}`, "grid-row": `${row}` };
}

function slotColor(slot: SocketSlot) {
  return slot === null || slot === "?" ? undefined : SOCKET_COLORS[slot];
}
