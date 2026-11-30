import { BeastSearchColumn } from "./BeastSearchColumn";

export function RankedBeastList() {
  return (
    <div class="grid w-full grid-cols-2 gap-3 sm:gap-6 lg:gap-20">
      <BeastSearchColumn rule="include" />
      <BeastSearchColumn rule="exclude" />
    </div>
  );
}
