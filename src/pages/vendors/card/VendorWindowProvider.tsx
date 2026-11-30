import { createMemo, type ParentProps, useContext } from "solid-js";
import { type VendorWindow, VendorsContext, VendorWindowContext } from "../context";
import { withSelected } from "../context/windows";
import { selectedGroups } from "./selectedBases";

type Props = {
  window: VendorWindow;
};

export function VendorWindowProvider(props: ParentProps<Props>) {
  const { updateWindow } = useContext(VendorsContext);
  const update = (patch: Partial<VendorWindow>) => updateWindow(props.window.id, patch);
  const groups = createMemo(() => selectedGroups(props.window));

  return (
    <VendorWindowContext.Provider
      value={{
        groups,
        replaceMod: (oldId, newId) => {
          const entries = Object.entries(props.window.mods).map(([id, tiers]) => (id === oldId ? [newId, []] : [id, tiers]));
          update({ mods: Object.fromEntries(entries) });
        },
        selectBases: (ids, selected) => update({ bases: withSelected(props.window.bases, ids, selected) }),
        setTiers: (modId, tiers) => {
          const { [modId]: _, ...rest } = props.window.mods;
          update({ mods: tiers === undefined ? rest : { ...props.window.mods, [modId]: tiers } });
        },
        state: () => props.window,
        tiersOf: (modId) => props.window.mods[modId],
        setSockets: (sockets) => update({ sockets }),
        update,
      }}
    >
      {props.children}
    </VendorWindowContext.Provider>
  );
}
