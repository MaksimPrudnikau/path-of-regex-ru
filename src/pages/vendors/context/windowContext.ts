import { type Accessor, createContext } from "solid-js";
import type { VendorWindow } from "./context";

export type WindowContext = {
  state: Accessor<VendorWindow>;
  groups: Accessor<string[] | undefined>;
  update: (patch: Partial<VendorWindow>) => void;
  selectBases: (ids: string[], selected: boolean) => void;
  setSockets: (layout: string) => void;
  tiersOf: (modId: string) => number[] | undefined;
  setTiers: (modId: string, tiers: number[] | undefined) => void;
  replaceMod: (oldId: string, newId: string) => void;
};

export const VendorWindowContext = createContext<WindowContext>({} as unknown as WindowContext);
