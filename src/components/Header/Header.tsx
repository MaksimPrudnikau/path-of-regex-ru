import { A } from '@solidjs/router'
import { LeagueSelect } from '~/components/league'
import { currentVersion } from '~/pages/changelog'
import { Tab } from './Tab'

export function Header() {
  return (
    <header class="mx-auto mt-2 flex w-full max-w-[90rem] flex-col gap-4 border-b border-base-content/10 pb-3 sm:gap-5">
      <div class={"flex w-full flex-wrap items-center justify-between gap-3"}>
        <h1 class="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xl! sm:text-2xl!">
          <A class={"link link-hover"} href={"/"}>
            Path of Regex Ru{" "}
            <span class={"text-sm font-light text-gray-400 items-start"}>3.30</span>
          </A>
          <A class={"link link-hover text-sm text-primary"} href={"/changelog"} title={"Что нового"}>
            v{currentVersion}
          </A>
        </h1>
        <LeagueSelect />
      </div>
      <nav aria-label="Разделы сайта" class="flex flex-wrap gap-1 sm:gap-2">
        <Tab icon={"vendors"}>Торговцы</Tab>
        <Tab icon={"maps"}>Карты</Tab>
        <Tab disabled icon={"items"}>
          Предметы
        </Tab>
        <Tab disabled icon={"expedition"}>
          Экспедиция
        </Tab>
        <Tab disabled icon={"heists"}>
          Кража
        </Tab>
        <Tab icon={"flasks"}>
          Флаконы
        </Tab>
        <Tab icon={"bestiary"}>
          Бестиарий
        </Tab>
        <Tab icon={"fragments"}>
          Фрагменты
        </Tab>
        <Tab disabled icon={"jewels"}>
          Камни
        </Tab>
      </nav>
    </header>
  );
}
