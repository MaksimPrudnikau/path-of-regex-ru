import { makePersisted } from "@solid-primitives/storage";
import { batch, createMemo, createSignal, type ParentProps, type Signal } from "solid-js";
import { createStore, type SetStoreFunction, unwrap } from "solid-js/store";
import { createProfileActions } from "~/components/profile";
import { vendorData } from "../data";
import { buildVendorSearches } from "../regex-panel/buildVendorSearches";
import { parseVendorRegex } from "../regex-panel/parseVendorRegex";
import { emptyWindow, initialVendorsState, type VendorWindow, VendorsContext, type VendorsStore } from "./context";
import { withDefaults } from "./savedProfile";
import { duplicated } from "./windows";

const STORAGE_KEY = "path-of-regex-vendors-profiles";

export function VendorsContextProvider(props: ParentProps) {
  const [profiles, setProfiles] = makePersisted<Profiles, [Profiles, SetStoreFunction<Profiles>]>(
    createStore<Profiles>({ default: initialVendorsState() }),
    { name: STORAGE_KEY },
  );
  const [currentName, setCurrentName] = makePersisted<string, Signal<string>>(createSignal("default"), {
    name: `${STORAGE_KEY}:current`,
  });
  const [searchIndex, setSearchIndex] = createSignal(0);

  const state = createMemo(() => {
    const saved = profiles[currentName()];
    return withDefaults(saved && { selected: unwrap(saved.selected), windows: unwrap(saved.windows) });
  });
  const searches = createMemo(() => buildVendorSearches(state().windows, vendorData));
  const currentSearch = createMemo(() => Math.max(0, Math.min(searchIndex(), searches().length - 1)));
  const setWindows = (windows: VendorWindow[]) => setProfiles(currentName(), { windows });

  return (
    <VendorsContext.Provider
      value={{
        ...createProfileActions({ currentName, profiles, setCurrentName, setProfiles }, initialVendorsState),
        addWindow: (patch) => setWindows([...state().windows, { ...emptyWindow(), ...patch }]),
        currentProfileName: currentName,
        duplicateWindow: (id) => setWindows(duplicated(state().windows, id)),
        importRegex: (text) => {
          const parsed = parseVendorRegex(text, vendorData);
          if (parsed === undefined) return false;
          batch(() => {
            setSearchIndex(0);
            setWindows(parsed.map((window) => ({ ...emptyWindow(), ...window })));
          });
          return true;
        },
        profileNames: () => Object.keys(profiles),
        regex: () => searches()[currentSearch()] ?? "",
        removeWindow: (id) => setWindows(state().windows.filter((window) => window.id !== id)),
        reset: () => setWindows([]),
        searches,
        searchIndex: currentSearch,
        setSearchIndex,
        state,
        updateWindow: (id, patch) => setWindows(state().windows.map((window) => (window.id === id ? { ...window, ...patch } : window))),
      }}
    >
      {props.children}
    </VendorsContext.Provider>
  );
}

type Profiles = Record<string, VendorsStore & { selected?: string[] }>;
