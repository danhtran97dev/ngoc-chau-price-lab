import { KeyValue } from "@/components/KeyValue";
import { Fragment } from "react";
export function KeyValueList({ pairs }) {
  return (
    <div className="lines">
      {pairs.map(([a, b], itemIndex) => (
        <Fragment key={itemIndex}>
          <KeyValue label={a} value={b} />
        </Fragment>
      ))}
    </div>
  );
}
