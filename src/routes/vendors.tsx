import { clientOnly } from "@solidjs/start";
import { VendorsContextProvider, VendorsPage } from "~/pages/vendors";

export default clientOnly(async () => ({ default: Vendors }), { lazy: true });

function Vendors() {
  return (
    <VendorsContextProvider>
      <VendorsPage />
    </VendorsContextProvider>
  );
}
