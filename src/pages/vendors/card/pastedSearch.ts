export function pastedSearch(event: ClipboardEvent, importRegex: (text: string) => boolean): boolean {
  const text = event.clipboardData?.getData("text") ?? "";
  if (!/["|]|^\s*!/.test(text) || !importRegex(text)) return false;
  event.preventDefault();
  (event.currentTarget as HTMLInputElement).value = "";
  return true;
}
