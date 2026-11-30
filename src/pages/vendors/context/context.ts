import { type Accessor, createContext } from "solid-js";
import type { ProfileControls } from "~/components/profile";
import { EMPTY_LAYOUT } from "../sockets/layout";

export type VendorWindow = {
  id: string;
  bases: string[];
  sockets: string;
  mods: Record<string, number[]>;
  matchBoth: boolean;
};

export type VendorsStore = {
  windows: VendorWindow[];
};

export type Context = ProfileControls & {
  state: Accessor<VendorsStore>;
  searches: Accessor<string[]>;
  searchIndex: Accessor<number>;
  setSearchIndex: (index: number) => void;
  regex: Accessor<string>;
  importRegex: (text: string) => boolean;
  updateWindow: (id: string, patch: Partial<VendorWindow>) => void;
  addWindow: (patch: Partial<VendorWindow>) => void;
  duplicateWindow: (id: string) => void;
  removeWindow: (id: string) => void;
  reset: () => void;
};

export const VendorsContext = createContext<Context>({} as unknown as Context);

export function initialVendorsState(): VendorsStore {
  return { windows: [] };
}

export function emptyWindow(): VendorWindow {
  return { bases: [], id: crypto.randomUUID(), matchBoth: true, mods: {}, sockets: EMPTY_LAYOUT };
}
