import { batch, createMemo, createSignal, type ParentProps } from "solid-js";
import { usePageLeague } from "~/components/league";
import { createProfileActions } from "~/components/profile";
import { PriceControlsContext } from "~/components/price";
import { priceSteps } from "~/components/price/priceSteps";
import { beasts } from "../data";
import type { Currency } from "~/components/price/currency";
import { divineChaosOf, type PriceSnapshot, pricesOf } from "~/lib/prices";
import { buildItemSearchBatches } from "~/lib/buildItemSearchBatches";
import { buildBestiaryBatches, MAX_REGEX_LENGTH } from "../regex-panel/buildBestiaryRegex";
import { BestiaryContext, type BestiaryStore, type BestiaryTab, initialBestiaryState } from "./context";
import { isInPriceRange, matchesFilters, sortByPrice } from "./derive";
import { createSavedProfiles } from "./savedState";

export function BestiaryContextProvider(props: ParentProps<{ prices: PriceSnapshot }>) {
  const saved = createSavedProfiles();
  const { league } = usePageLeague();
  const [search, setSearch] = createSignal("");
  const [batchIndex, setBatchIndex] = createSignal(0);
  const [tab, setTab] = createSignal<BestiaryTab>("recipes");

  const state = createMemo(() => saved.profiles[saved.currentName()] ?? initialBestiaryState());
  const selectedIds = createMemo(() => new Set(state().selected));
  const prices = createMemo(() => pricesOf(props.prices, league()));
  const divineChaos = createMemo(() => divineChaosOf(props.prices, league()));
  const currency = createMemo<Currency>(() => (state().currency === "divine" && divineChaos() !== null ? "divine" : "chaos"));
  const chaosPerUnit = createMemo(() => (currency() === "divine" ? (divineChaos() ?? 1) : 1));
  const sortedBeasts = createMemo(() => sortByPrice(beasts, prices()));
  const visibleBeasts = createMemo(() => sortedBeasts().filter((beast) => matchesFilters(beast, state())));
  const batches = createMemo(() => tab() === "recipes"
    ? buildBestiaryBatches(state(), sortedBeasts(), MAX_REGEX_LENGTH)
    : buildItemSearchBatches(state().listSelection, sortedBeasts(), MAX_REGEX_LENGTH, state().listMatchMode));
  const currentBatch = createMemo(() => Math.max(0, Math.min(batchIndex(), batches().length - 1)));

  const steps = createMemo(() => priceSteps(visibleBeasts().map((beast) => prices()[beast.id])));

  const update = (patch: Partial<BestiaryStore>) => saved.setProfiles(saved.currentName(), patch);
  const applyFilters = (patch: Partial<BestiaryStore>) =>
    batch(() => {
      update(patch);
      if (state().minChaos === null && state().maxChaos === null) return;
      const inRange = visibleBeasts().filter((beast) => isInPriceRange(prices()[beast.id], state())).map((beast) => beast.id);
      if (tab() === "recipes") {
        update({ selected: inRange });
      } else {
        const { exclude } = state().listSelection;
        update({ listSelection: { exclude, include: inRange.filter((id) => !exclude.includes(id)) } });
      }
      setBatchIndex(0);
    });
  const selectBeasts = (ids: string[], selected: boolean) => {
    const rest = state().selected.filter((id) => !ids.includes(id));
    update({ selected: selected ? [...rest, ...ids] : rest });
  };

  return (
    <BestiaryContext.Provider
      value={{
        ...createProfileActions(saved, initialBestiaryState),
        applyFilters,
        batches,
        batchIndex: currentBatch,
        chaosPerUnit,
        currency,
        currentProfileName: saved.currentName,
        divineChaos,
        isSelected: (id) => selectedIds().has(id),
        priceOf: (id) => prices()[id],
        profileNames: () => Object.keys(saved.profiles),
        regex: () => batches()[currentBatch()] ?? "",
        reset: () =>
          batch(() => {
            if (tab() === "recipes") {
              update({ exclude: false, selected: [] });
              setSearch("");
            } else update({ listMatchMode: "any", listSelection: { include: [], exclude: [] } });
            setBatchIndex(0);
          }),
        search,
        selectBeasts,
        setBatchIndex,
        setListMatchMode: (listMatchMode) => batch(() => {
          update({ listMatchMode });
          setBatchIndex(0);
        }),
        setSearch,
        setTab: (next) => batch(() => {
          setTab(next);
          setBatchIndex(0);
        }),
        state,
        tab,
        toggleBeast: (id) => selectBeasts([id], !selectedIds().has(id)),
        toggleListBeast: (rule, id) => {
          const selection = state().listSelection;
          const other = rule === "include" ? "exclude" : "include";
          update({
            listSelection: {
              ...selection,
              [rule]: selection[rule].includes(id) ? selection[rule].filter((beast) => beast !== id) : [...selection[rule], id],
              [other]: selection[other].filter((beast) => beast !== id),
            },
          });
          setBatchIndex(0);
        },
        update,
        visibleBeasts,
      }}
    >
      <PriceControlsContext.Provider
        value={{
          chaosPerUnit,
          currency,
          isDivineAvailable: () => divineChaos() !== null,
          maxChaos: () => state().maxChaos,
          minChaos: () => state().minChaos,
          setCurrency: (next) => update({ currency: next }),
          setRange: applyFilters,
          snapshot: () => props.prices,
          steps,
        }}
      >
        {props.children}
      </PriceControlsContext.Provider>
    </BestiaryContext.Provider>
  );
}
