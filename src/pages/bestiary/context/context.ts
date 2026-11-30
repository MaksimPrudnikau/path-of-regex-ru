import { type Accessor, createContext } from "solid-js";
import type { ProfileControls } from "~/components/profile";
import type { Beast } from "../data";
import type { Currency } from "~/components/price/currency";
import type { ItemMatchMode, ItemSearchSelection } from "~/lib/buildItemSearchBatches";

export type BestiaryTab = "recipes" | "list";

export type BestiaryStore = {
  selected: string[];
  exclude: boolean;
  listMatchMode: ItemMatchMode;
  listSelection: ItemSearchSelection;
  currency: Currency;
  group: string;
  family: string;
  minChaos: number | null;
  maxChaos: number | null;
};

export type Context = ProfileControls & {
  state: Accessor<BestiaryStore>;
  update: (patch: Partial<BestiaryStore>) => void;
  applyFilters: (patch: Partial<BestiaryStore>) => void;
  regex: Accessor<string>;
  batches: Accessor<string[]>;
  batchIndex: Accessor<number>;
  setBatchIndex: (index: number) => void;
  visibleBeasts: Accessor<Beast[]>;
  tab: Accessor<BestiaryTab>;
  setTab: (tab: BestiaryTab) => void;
  setListMatchMode: (mode: ItemMatchMode) => void;
  toggleListBeast: (rule: keyof ItemSearchSelection, id: string) => void;
  priceOf: (id: string) => number | undefined;
  divineChaos: Accessor<number | null>;
  currency: Accessor<Currency>;
  chaosPerUnit: Accessor<number>;
  search: Accessor<string>;
  setSearch: (value: string) => void;
  isSelected: (id: string) => boolean;
  toggleBeast: (id: string) => void;
  selectBeasts: (ids: string[], selected: boolean) => void;
  reset: () => void;
};

export const BestiaryContext = createContext<Context>({} as unknown as Context);

export function initialBestiaryState(): BestiaryStore {
  return {
    currency: "chaos",
    exclude: false,
    family: "",
    group: "",
    listMatchMode: "any",
    listSelection: { include: [], exclude: [] },
    maxChaos: null,
    minChaos: null,
    selected: [],
  };
}
