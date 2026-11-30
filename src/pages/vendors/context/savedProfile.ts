import { savedLayout } from "../sockets/legacySockets";
import { emptyWindow, initialVendorsState, type VendorWindow, type VendorsStore } from "./context";

export function withDefaults(saved: SavedProfile | undefined): VendorsStore {
  if (saved?.windows !== undefined) return { ...initialVendorsState(), windows: saved.windows.map(withLayout) };
  const sockets = savedLayout(saved?.selected ?? []);
  return { windows: sockets === emptyWindow().sockets ? [] : [{ ...emptyWindow(), id: "saved", sockets }] };
}

function withLayout(window: SavedWindow): VendorWindow {
  return typeof window.sockets === "string" ? (window as VendorWindow) : { ...window, sockets: savedLayout(window.sockets) };
}

type SavedWindow = Omit<VendorWindow, "sockets"> & { sockets: unknown };

type SavedProfile = {
  windows?: SavedWindow[];
  selected?: string[];
};
