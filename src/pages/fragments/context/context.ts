import { type Accessor, createContext } from "solid-js";
import type { Currency } from "~/components/price";
import type { ProfileControls } from "~/components/profile";
import type { FragmentItem } from "../data";
import type { TabId } from "../tabs";

export type FragmentsSelection = {
  include: string[];
  exclude: string[];
};

export type FragmentsStore = {
  tab: TabId;
  currency: Currency;
  minChaos: number | null;
  maxChaos: number | null;
  selections: Record<TabId, FragmentsSelection>;
};

export type ListName = keyof FragmentsSelection;

export type Context = ProfileControls & {
  state: Accessor<FragmentsStore>;
  setTab: (tab: TabId) => void;
  tabItems: Accessor<FragmentItem[]>;
  visibleItems: Accessor<FragmentItem[]>;
  search: Accessor<string>;
  setSearch: (value: string) => void;
  importRegex: (text: string) => boolean;
  tabItemCount: (tab: TabId) => number;
  priceOf: (id: string) => number | undefined;
  isSelected: (list: ListName, id: string) => boolean;
  toggleItem: (list: ListName, id: string) => void;
  regex: Accessor<string>;
  batches: Accessor<string[]>;
  batchIndex: Accessor<number>;
  setBatchIndex: (index: number) => void;
  reset: () => void;
};

export const FragmentsContext = createContext<Context>({} as unknown as Context);

export function initialFragmentsState(): FragmentsStore {
  return {
    currency: "chaos",
    maxChaos: null,
    minChaos: null,
    selections: {
      eldritch: emptySelection(),
      general: emptySelection(),
      thread: emptySelection(),
    },
    tab: "general",
  };
}

function emptySelection(): FragmentsSelection {
  return { exclude: [], include: [] };
}
