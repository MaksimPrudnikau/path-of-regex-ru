export type TabId = "general" | "thread" | "eldritch";

export type Tab = {
  id: TabId;
  label: string;
  iconItem: string;
  ninjaType: string;
  accepts: (englishName: string) => boolean;
};

export const TABS: Tab[] = [
  { accepts: () => true, iconItem: "the-mavens-writ", id: "general", label: "Общий", ninjaType: "Fragment" },
  { accepts: () => true, iconItem: "abyss-thread", id: "thread", label: "Нити", ninjaType: "Thread" },
  {
    accepts: (name) => /^\w+ Eldritch (Ember|Ichor)$/.test(name),
    iconItem: "exceptional-eldritch-ember",
    id: "eldritch",
    label: "Древние сущности",
    ninjaType: "Currency",
  },
];

export const NINJA_TYPES = [...new Set(TABS.map((tab) => tab.ninjaType))];
