import { createMemo, Show, useContext } from "solid-js";
import { RegexBlock } from "~/components/regex";
import { BestiaryContext } from "../context";
import { BatchSwitcher } from "./BatchSwitcher";
import { MAX_REGEX_LENGTH } from "./buildBestiaryRegex";
import { ExcludeToggle } from "./ExcludeToggle";
import { SelectedBeasts } from "./SelectedBeasts";

export function RegexPanel() {
  const { batches, regex, reset, state, tab } = useContext(BestiaryContext);
  const errorMessage = createMemo(() => {
    if (!batches().some((search) => search.length > MAX_REGEX_LENGTH)) return undefined;
    if (tab() === "recipes") return "В режиме исключения строку нельзя разбить на части: каждая часть подсветила бы зверей из остальных. Уберите часть зверей.";
    if (state().listMatchMode === "all") return "Строка превышает лимит игры. Уберите часть зверей или выберите «Любой».";
    return "Строка превышает лимит игры. Снимите часть отметок «Исключить».";
  });

  return (
    <RegexBlock
      class="md:sticky top-0 z-10 shadow-lg"
      controls={
        <>
          <Show when={tab() === "recipes"}><ExcludeToggle /></Show>
          <BatchSwitcher isLocked={!!errorMessage()} />
        </>
      }
      emptyHint={tab() === "recipes" ? "Выберите рецепты или зверей ниже, и здесь появится строка для поиска в Бестиарии" : "Отметьте зверей в списке, чтобы составить строку поиска"}
      errorMessage={errorMessage}
      maxLength={MAX_REGEX_LENGTH}
      onReset={reset}
      regex={regex}
    >
      <Show when={tab() === "recipes"}><SelectedBeasts /></Show>
    </RegexBlock>
  );
}
