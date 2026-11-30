import { CATEGORY_LABELS, type Hands, type ItemCategory, type VendorClass, vendorData } from "../data";

export type ClassSection = {
  label: string;
  classes: VendorClass[];
  parts: { label: string; classes: VendorClass[] }[];
};

export function classSections(): ClassSection[] {
  return (Object.keys(CATEGORY_LABELS) as ItemCategory[]).map((category) => {
    const classes = vendorData.classes.filter((itemClass) => itemClass.category === category);
    const parts = (Object.keys(HAND_LABELS) as Hands[])
      .map((hands) => ({ classes: classes.filter((itemClass) => itemClass.hands === hands), label: HAND_LABELS[hands] }))
      .filter((part) => part.classes.length > 0);
    return { classes, label: CATEGORY_LABELS[category], parts };
  });
}

const HAND_LABELS: Record<Hands, string> = {
  one: "Одноручное",
  two: "Двуручное",
};
