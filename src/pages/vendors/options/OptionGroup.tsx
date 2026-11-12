import { For } from "solid-js";
import { SOCKET_GROUP_IDS, type VendorGroup } from "../data";
import { OptionButton } from "./OptionButton";

type Props = {
  group: VendorGroup;
};

export function OptionGroup(props: Props) {
  return (
    <section class="card bg-base-200">
      <div class="card-body gap-3 p-5">
        <h3 class="card-title text-base">{props.group.title}</h3>
        <div class="flex flex-wrap gap-2">
          <For each={props.group.options}>
            {(option) => <OptionButton isSocket={SOCKET_GROUP_IDS.includes(props.group.id)} option={option} />}
          </For>
        </div>
      </div>
    </section>
  );
}
