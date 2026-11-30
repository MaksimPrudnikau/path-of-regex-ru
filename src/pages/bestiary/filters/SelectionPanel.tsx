import { useContext } from "solid-js";
import { PricePicker } from "~/components/price";
import { BestiaryContext } from "../context";
import { BeastFilters } from "./BeastFilters";

export function SelectionPanel() {
  const { tab } = useContext(BestiaryContext);

  return (
    <section class="card bg-base-200">
      <div class="card-body gap-3 p-5">
        <h3 class="text-lg">Подбор зверей</h3>
        <BeastFilters />
        <PricePicker />
        <p class="text-xs text-base-content/60">
          {tab() === "recipes"
            ? "Фильтры действуют на список зверей и на выбор по цене. Если задан диапазон цен, выбор сразу заменяется зверями из него."
            : "Группа и семейство фильтруют обе колонки. Диапазон цен обновляет выбор в колонке «Включить» с учётом исключений."}
        </p>
      </div>
    </section>
  );
}
