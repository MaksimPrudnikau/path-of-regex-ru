import { Show, useContext } from "solid-js";
import { BeastList } from "./beasts/BeastList";
import { RankedBeastList } from "./beasts/RankedBeastList";
import { BestiaryTabs } from "./BestiaryTabs";
import { BestiaryContext } from "./context";
import { SelectionPanel } from "./filters/SelectionPanel";
import { ProfileHeader } from "./ProfileHeader";
import { RecipeList } from "./recipes/RecipeList";
import { RegexPanel } from "./regex-panel/RegexPanel";
import { SearchInput } from "./SearchInput";

export function BestiaryPage() {
  const { tab } = useContext(BestiaryContext);

  return (
    <main class="w-full p-4 col gap-4">
      <ProfileHeader />
      <RegexPanel />
      <BestiaryTabs />
      <SelectionPanel />
      <div aria-labelledby="bestiary-tab-recipes" hidden={tab() !== "recipes"} id="bestiary-panel-recipes" role="tabpanel">
        <Show when={tab() === "recipes"}>
          <div class="col gap-4">
            <SearchInput />
            <div class="grid gap-8 lg:grid-cols-2">
              <RecipeList />
              <BeastList />
            </div>
          </div>
        </Show>
      </div>
      <div aria-labelledby="bestiary-tab-list" hidden={tab() !== "list"} id="bestiary-panel-list" role="tabpanel">
        <Show when={tab() === "list"}><RankedBeastList /></Show>
      </div>
    </main>
  );
}
