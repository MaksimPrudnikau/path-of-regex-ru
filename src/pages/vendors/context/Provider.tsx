import { makePersisted } from "@solid-primitives/storage";
import { createMemo, createSignal, type ParentProps, type Signal } from "solid-js";
import { createStore, type SetStoreFunction } from "solid-js/store";
import { createProfileActions } from "~/components/profile";
import { options } from "../data";
import { buildVendorRegex } from "../regex/buildVendorRegex";
import { parseVendorRegex } from "../regex/parseVendorRegex";
import { initialVendorsState, VendorsContext, type VendorsStore } from "./context";

const STORAGE_KEY = "path-of-regex-vendors-profiles";

export function VendorsContextProvider(props: ParentProps) {
  const [profiles, setProfiles] = makePersisted<Profiles, [Profiles, SetStoreFunction<Profiles>]>(
    createStore<Profiles>({ default: initialVendorsState() }),
    { name: STORAGE_KEY },
  );
  const [currentName, setCurrentName] = makePersisted<string, Signal<string>>(createSignal("default"), {
    name: `${STORAGE_KEY}:current`,
  });

  const state = createMemo(() => ({ ...initialVendorsState(), ...profiles[currentName()] }));
  const regex = createMemo(() => buildVendorRegex(state().selected, options));
  const setSelected = (selected: string[]) => setProfiles(currentName(), { ...state(), selected });
  const isSelected = (id: string) => state().selected.includes(id);

  return (
    <VendorsContext.Provider
      value={{
        ...createProfileActions({ currentName, profiles, setCurrentName, setProfiles }, initialVendorsState),
        currentProfileName: currentName,
        importRegex: (text) => {
          const parsed = parseVendorRegex(text, options);
          if (parsed === undefined) return false;
          setSelected(parsed);
          return true;
        },
        isSelected,
        profileNames: () => Object.keys(profiles),
        regex,
        reset: () => setSelected([]),
        state,
        toggleOption: (id) => setSelected(isSelected(id) ? state().selected.filter((item) => item !== id) : [...state().selected, id]),
      }}
    >
      {props.children}
    </VendorsContext.Provider>
  );
}

type Profiles = Record<string, VendorsStore>;
