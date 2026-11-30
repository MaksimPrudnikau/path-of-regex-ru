import type { VendorWindow } from "../context";
import { basesByClass, type VendorBase, type VendorClass, vendorData } from "../data";
import { EMPTY_LAYOUT } from "../sockets/layout";
import { maxSockets } from "../sockets/maxSockets";

export type ClassSelection = {
  itemClass: VendorClass;
  bases: VendorBase[];
  isFull: boolean;
};

export function classSelections(window: VendorWindow): ClassSelection[] {
  const selected = new Set(window.bases);
  return vendorData.classes.flatMap((itemClass) => {
    const all = basesByClass.get(itemClass.id) ?? [];
    const bases = all.filter((base) => selected.has(base.id));
    return bases.length === 0 ? [] : [{ bases, isFull: bases.length === all.length, itemClass }];
  });
}

export function selectedGroups(window: VendorWindow): string[] | undefined {
  if (window.bases.length === 0) return undefined;
  const selected = new Set(window.bases);
  const bases = vendorData.bases.filter((base) => selected.has(base.id));
  return [...new Set(bases.flatMap((base) => base.groups))];
}

export function canHaveSockets(window: VendorWindow): boolean {
  return window.sockets !== EMPTY_LAYOUT || maxSockets(window.bases) > 0;
}
