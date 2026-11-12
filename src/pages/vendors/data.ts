import vendors from "@/data/vendors.json";

export type VendorOption = {
  id: string;
  label: string;
  regex: string;
};

export type VendorGroup = {
  id: string;
  title: string;
  options: VendorOption[];
};

export const SOCKET_GROUP_IDS = ["links3", "links2"];

export const groups: VendorGroup[] = vendors.groups;
export const options: VendorOption[] = groups.flatMap((group) => group.options);
