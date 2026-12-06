import { ActionButton } from "@/components/ActionButton";
import { previewSku } from "../../previewSku.js";
import { db } from "@/services/storage.js";
import { vnd } from "@/utils/format.js";
import { SkuForm } from "@/features/sku/components/SkuForm/index.jsx";
export function SkuDraftList({ parent, drafts, onDraft, onRemove }) {
  return drafts.map((x, i) => {
    const { result } = previewSku(x, parent, db.settings);
    return (
      <section key={x.key} className="sku-block" data-key={x.key}>
        <div className="sku-block-head">
          <div className="row start">
            <ActionButton
              label={x.expanded ? "▾" : "▸"}
              action="toggle-sku"
              className="small"
              options={{
                "data-key": x.key,
                "aria-label": "Thu gọn/mở rộng SKU",
                onClick: () =>
                  onDraft({
                    ...x,
                    expanded: !x.expanded,
                  }),
              }}
            />
            <strong>
              {"SKU "}
              {String(i + 1).padStart(2, "0")}
            </strong>
            <span className="muted" data-block-summary={x.key}>
              {result?.group?.full || "—"} · {vnd(result?.final)}
            </span>
          </div>
          <ActionButton
            label="Xóa"
            action="remove-sku"
            className="small danger"
            options={{
              "data-key": x.key,
              onClick: () => onRemove(x.key),
              ...(drafts.length === 1
                ? {
                    disabled: true,
                  }
                : {}),
            }}
          />
        </div>
        <div
          className="sku-block-body collapse-content"
          {...(!x.expanded
            ? {
                hidden: true,
              }
            : {})}
        >
          <SkuForm x={x} parent={parent} scope={x.key} onDraft={onDraft} />
        </div>
      </section>
    );
  });
}
