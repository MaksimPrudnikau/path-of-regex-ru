import { For, useContext } from "solid-js";
import { Profile } from "~/components/profile";
import { RegexBlock } from "~/components/regex";
import { VendorsContext } from "./context";
import { groups } from "./data";
import { OptionGroup } from "./options/OptionGroup";

export function VendorsPage() {
  const context = useContext(VendorsContext);

  return (
    <main class="w-full p-4 col gap-4">
      <div class="relative z-20 w-full row justify-between">
        <h2 class="max-[550px]:hidden">Регулярное выражение для поиска у торговцев:</h2>
        <Profile controls={context} />
      </div>
      <RegexBlock
        class="md:sticky top-0 z-10 shadow-lg"
        emptyHint="Выберите гнёзда, свойства или тип оружия ниже, и здесь появится строка для поиска у торговца. Подсветится всё, что подходит хотя бы под один вариант"
        importPlaceholder="Вставьте готовую строку поиска, и варианты выберутся сами"
        onImport={context.importRegex}
        onReset={context.reset}
        regex={context.regex}
      />
      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <For each={groups}>{(group) => <OptionGroup group={group} />}</For>
      </div>
    </main>
  );
}
