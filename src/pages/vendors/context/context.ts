import { type Accessor, createContext } from "solid-js";
import type { ProfileControls } from "~/components/profile";

export type VendorsStore = {
  selected: string[];
};

export type Context = ProfileControls & {
  state: Accessor<VendorsStore>;
  regex: Accessor<string>;
  isSelected: (id: string) => boolean;
  toggleOption: (id: string) => void;
  importRegex: (text: string) => boolean;
  reset: () => void;
};

export const VendorsContext = createContext<Context>({} as unknown as Context);

export function initialVendorsState(): VendorsStore {
  return { selected: [] };
}
