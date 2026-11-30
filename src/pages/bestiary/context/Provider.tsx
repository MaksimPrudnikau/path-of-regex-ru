import { batch, createMemo, createSignal, type ParentProps } from "solid-js";
import { usePageLeague } from "~/components/league";
import { createProfileActions } from "~/components/profile";
import { PriceControlsContext } from "~/components/price";
import { priceSteps } from "~/components/price/priceSteps";
import { beasts, families, groups } from "../data";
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
  const showYellowBeasts = () => league() === "Standard";
  const leagueBeasts = createMemo(() => showYellowBeasts() ? beasts : beasts.filter((beast) => beast.color === "red"));
  const availableIds = createMemo(() => new Set(leagueBeasts().map((beast) => beast.id)));
  const availableGroups = createMemo(() => groups.filter((group) => leagueBeasts().some((beast) => beast.group === group)));
  const availableFamilies = createMemo(() => families.filter((family) => leagueBeasts().some((beast) => beast.family === family)));
  const sortedBeasts = createMemo(() => sortByPrice(leagueBeasts(), prices()));
  const visibleBeasts = createMemo(() => {
    const { colors, family, group } = state();
    const filters = {
      family: availableFamilies().includes(family) ? family : "",
      group: availableGroups().includes(group) ? group : "",
    };
    return sortedBeasts().filter((beast) =>
      matchesFilters(beast, filters) && (!showYellowBeasts() || colors.includes(beast.color)));
  });
  const batches = createMemo(() => tab() === "recipes"
    ? buildBestiaryBatches(state(), sortedBeasts(), MAX_REGEX_LENGTH)
    : buildItemSearchBatches(state().listSelection, sortedBeasts(), MAX_REGEX_LENGTH, state().listMatchMode));
  const currentBatch = createMemo(() => Math.max(0, Math.min(batchIndex(), batches().length - 1)));

  const steps = createMemo(() => priceSteps(visibleBeasts().map((beast) => prices()[beast.id])));

  const update = (patch: Partial<BestiaryStore>) => saved.setProfiles(saved.currentName(), patch);
  const unavailableIds = (ids: string[]) => ids.filter((id) => !availableIds().has(id));
  const applyFilters = (patch: Partial<BestiaryStore>) =>
    batch(() => {
      update(patch);
      if (state().minChaos === null && state().maxChaos === null) return;
      const inRange = visibleBeasts().filter((beast) => isInPriceRange(prices()[beast.id], state())).map((beast) => beast.id);
      if (tab() === "recipes") {
        update({ selected: [...unavailableIds(state().selected), ...inRange] });
      } else {
        const { exclude, include } = state().listSelection;
        update({ listSelection: { exclude, include: [...unavailableIds(include), ...inRange.filter((id) => !exclude.includes(id))] } });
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
        availableFamilies,
        availableGroups,
        batches,
        batchIndex: currentBatch,
        chaosPerUnit,
        currency,
        currentProfileName: saved.currentName,
        divineChaos,
        isBeastAvailable: (id) => availableIds().has(id),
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
        showYellowBeasts,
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
