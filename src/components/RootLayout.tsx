import type { RouteSectionProps } from "@solidjs/router";
import { Suspense } from "solid-js";
import { Header } from "~/components/Header";
import { LeagueProvider } from "~/components/league";

export function RootLayout(props: RouteSectionProps) {
  return (
    <LeagueProvider>
      <div class={"w-full"}>
        <Header />
        <Suspense>{props.children}</Suspense>
      </div>
    </LeagueProvider>
  );
}
