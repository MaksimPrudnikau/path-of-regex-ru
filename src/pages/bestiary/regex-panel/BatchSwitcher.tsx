import { useContext } from "solid-js";
import { BatchSwitcher as RegexBatchSwitcher } from "~/components/regex";
import { BestiaryContext } from "../context";
import { MAX_REGEX_LENGTH } from "./buildBestiaryRegex";

export function BatchSwitcher(props: { isLocked: boolean }) {
  const { batches, batchIndex, setBatchIndex } = useContext(BestiaryContext);

  return (
    <RegexBatchSwitcher
      count={batches().length}
      hint="В зверинце вставляется первая часть, разбирается подсвеченное, затем вставляется вторая часть и так далее."
      index={batchIndex()}
      isLocked={props.isLocked}
      maxLength={MAX_REGEX_LENGTH}
      onChange={setBatchIndex}
    />
  );
}
