import { basesByClass, type VendorClass, vendorData } from "../data";
import { MAX_SOCKETS } from "./socketCode";

export function maxSockets(baseIds: string[]): number {
  if (baseIds.length === 0) return MAX_SOCKETS;
  const selected = new Set(baseIds);
  const classes = vendorData.classes.filter((itemClass) => (basesByClass.get(itemClass.id) ?? []).some((base) => selected.has(base.id)));
  return Math.max(0, ...classes.map(classMaxSockets));
}

function classMaxSockets(itemClass: VendorClass): number {
  if (itemClass.category === "jewellery") return 0;
  if (itemClass.category === "weapon") return itemClass.hands === "two" ? MAX_SOCKETS : 3;
  if (itemClass.id === "body_armours") return MAX_SOCKETS;
  return itemClass.id === "shields" ? 3 : 4;
}
