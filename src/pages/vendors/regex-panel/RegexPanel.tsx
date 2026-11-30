import { createMemo, useContext } from "solid-js";
import { RegexBlock } from "~/components/regex";
import { VendorsContext } from "../context";
import { MAX_REGEX_LENGTH } from "./buildVendorRegex";
import { SearchSwitcher } from "./SearchSwitcher";

export function RegexPanel() {
  const { importRegex, regex, reset, state } = useContext(VendorsContext);
  const errorMessage = createMemo(() =>
    regex().length > MAX_REGEX_LENGTH
      ? `Строка длиннее ${MAX_REGEX_LENGTH} символов, игра её обрежет. Уберите часть свойств, баз или гнёзд.`
      : undefined,
  );
  let resetDialog!: HTMLDialogElement;

  return (
    <>
      <RegexBlock
        class="md:sticky top-0 z-10 shadow-lg"
        controls={<SearchSwitcher />}
        emptyHint="Выберите базы, гнёзда или свойства ниже, и здесь появится строка для поиска у торговца"
        errorMessage={errorMessage}
        importPlaceholder="Вставьте готовую строку поиска…"
        maxLength={MAX_REGEX_LENGTH}
        onImport={importRegex}
        onReset={() => {
          if (state().windows.length) resetDialog.showModal();
        }}
        regex={regex}
      />
      <dialog aria-labelledby="vendor-reset" class="modal" ref={resetDialog}>
        <div class="modal-box">
          <h3 id="vendor-reset">Сбросить условия поиска?</h3>
          <p class="mt-2 text-sm">Все окна текущего профиля будут удалены.</p>
          <form class="modal-action" method="dialog">
            <button autofocus class="btn btn-sm" type="submit">Отмена</button>
            <button class="btn btn-error btn-sm" onClick={reset} type="submit">Сбросить окна</button>
          </form>
        </div>
        <form class="modal-backdrop" method="dialog"><button type="submit">Закрыть</button></form>
      </dialog>
    </>
  );
}
