import { For, Show } from "solid-js";
import type { VendorClass } from "../data";
import { ClassButton } from "./ClassButton";
import { classSections } from "./classSections";
import { SelectAllTitle } from "./SelectAllTitle";

type Props = {
  active: string;
  selected: string[];
  onActivate: (classId: string) => void;
  onSelect: (baseIds: string[], selected: boolean) => void;
};

export function ClassList(props: Props) {
  const buttons = (classes: VendorClass[]) => (
    <For each={classes}>
      {(itemClass) => (
        <ClassButton isActive={props.active === itemClass.id} itemClass={itemClass} onClick={() => props.onActivate(itemClass.id)} onSelect={props.onSelect} selected={props.selected} />
      )}
    </For>
  );

  return (
    <ul class="menu max-h-40 w-full flex-nowrap gap-0.5 overflow-y-auto overscroll-contain rounded-field border border-base-content/15 bg-base-200 p-1 md:max-h-[58dvh]">
      <For each={classSections()}>
        {(section) => (
          <>
            <SelectAllTitle classes={section.classes} label={section.label} onSelect={props.onSelect} selected={props.selected} />
            <Show fallback={buttons(section.classes)} when={section.parts.length > 0}>
              <For each={section.parts}>
                {(part) => (
                  <>
                    <SelectAllTitle classes={part.classes} isNested label={part.label} onSelect={props.onSelect} selected={props.selected} />
                    {buttons(part.classes)}
                  </>
                )}
              </For>
            </Show>
          </>
        )}
      </For>
    </ul>
  );
}
