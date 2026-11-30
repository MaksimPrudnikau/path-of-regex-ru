import { For, useContext } from "solid-js";
import { CURRENCIES, type Currency, formatPrice } from "~/components/price/currency";
import { BestiaryContext } from "../context";
import type { Beast } from "../data";

export function RankedBeastRow(props: { beast: Beast; rule: "include" | "exclude" }) {
  const { divineChaos, priceOf, state, toggleListBeast } = useContext(BestiaryContext);
  const active = () => state().listSelection[props.rule].includes(props.beast.id);
  const price = (currency: Currency) => {
    const chaos = priceOf(props.beast.id);
    const rate = currency === "chaos" ? 1 : divineChaos();
    return chaos === undefined || rate === null || rate <= 0 ? "—" : formatPrice(chaos, currency, rate);
  };

  return (
    <button
      aria-pressed={active()}
      class="btn grid h-auto min-h-8 w-full min-w-0 grid-cols-1 items-center gap-x-2 gap-y-0 px-1 py-1 text-start text-sm leading-4 text-wrap sm:flex sm:px-2 sm:leading-5"
      classList={{ "btn-primary": active() && props.rule === "include", "btn-error": active() && props.rule === "exclude" }}
      onClick={() => toggleListBeast(props.rule, props.beast.id)}
      type="button"
    >
      <span class="min-w-0 grow wrap-anywhere" classList={{ "text-warning": props.beast.color === "yellow" && !active() }}>{props.beast.name}</span>
      <span class="flex min-w-0 shrink-0 flex-wrap items-center gap-x-1 tabular-nums sm:gap-x-3">
        <For each={priceCurrencies}>
          {(currency) => (
            <span class="inline-flex items-center gap-1">
              {price(currency)}
              <img alt={CURRENCIES[currency].label} class="size-5" height={20} src={CURRENCIES[currency].icon} width={20} />
            </span>
          )}
        </For>
      </span>
    </button>
  );
}

const priceCurrencies = ["chaos", "divine"] as const;
