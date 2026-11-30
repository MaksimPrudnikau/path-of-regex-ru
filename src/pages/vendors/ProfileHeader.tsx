import { useContext } from "solid-js";
import { Profile } from "~/components/profile";
import { VendorsContext } from "./context";

export function ProfileHeader() {
  return (
    <div class="relative z-20 flex w-full flex-wrap items-center justify-between gap-3">
      <h2 class="text-xl! sm:text-2xl!">Поиск у торговцев</h2>
      <Profile controls={useContext(VendorsContext)} />
    </div>
  );
}
