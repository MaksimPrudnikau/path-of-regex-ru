import type { VendorWindow } from "./context";

export function duplicated(windows: VendorWindow[], id: string): VendorWindow[] {
  const index = windows.findIndex((window) => window.id === id);
  if (index === -1) return windows;
  const source = windows[index];
  const copy = { ...source, bases: [...source.bases], id: crypto.randomUUID(), mods: copiedMods(source.mods) };
  return windows.toSpliced(index + 1, 0, copy);
}

export function withSelected(list: string[], ids: string[], selected: boolean): string[] {
  if (selected) return [...new Set([...list, ...ids])];
  const removed = new Set(ids);
  return list.filter((id) => !removed.has(id));
}

function copiedMods(mods: VendorWindow["mods"]): VendorWindow["mods"] {
  return Object.fromEntries(Object.entries(mods).map(([id, tiers]) => [id, [...tiers]]));
}
