import { PageHeading } from "@/components/PageHeading";
import { ActionButton } from "@/components/ActionButton";
import { Notice } from "@/components/Notice";
import { Panel } from "@/components/Panel";
import { useState } from "react";
import { selectRoundingSet } from "../../roundingPreference.js";
import { clone, num } from "@/utils/format.js";
import { db } from "@/services/storage.js";
import { rr } from "@/data/defaultSettings.js";
import { validateRange } from "@/features/pricing/engine.js";
import { RangeEditor } from "../RangeEditor/index.jsx";
import { configModal } from "../../configPreview.jsx";
import { toast } from "@/components/Modal/dialogStore.js";
export function RangeSettings({ kind: initialKind }) {
  const [kind, setKind] = useState(initialKind);
  const [cfg, setConfig] = useState(() => clone(db.settings[initialKind]));
  const [revision, setRevision] = useState(0);
  const round = kind !== "bands";
  function reset(next = kind) {
    if (next !== "bands") selectRoundingSet(next);
    setKind(next);
    setConfig(clone(db.settings[next]));
    setRevision((n) => n + 1);
  }
  function edit(event) {
    const field = event.target;
    if (!(field.hasAttribute("data-range-start") || field.dataset.range))
      return;
    const draft = structuredClone(cfg);
    if (field.hasAttribute("data-range-start")) draft.start = num(field.value);
    else {
      const key = field.dataset.range;
      draft.rows[Number(field.dataset.i)][key] = [
        "end",
        "cycle",
        "rate",
      ].includes(key)
        ? num(field.value)
        : field.value;
    }
    setConfig(draft);
  }
  function add() {
    const draft = structuredClone(cfg);
    const last = draft.rows.at(-1);
    if (kind === "bands") {
      if (last.end === null) {
        const from =
          draft.rows.length > 1 ? draft.rows.at(-2).end : draft.start;
        last.end = from + 100000;
      }
      draft.rows.push({
        end: null,
        rate: last.rate,
      });
    } else draft.rows.push(rr((Number(last.end) || 0) + 1000000));
    setConfig(draft);
    setRevision((n) => n + 1);
  }
  function remove(index) {
    if (cfg.rows.length <= 1) return;
    const draft = structuredClone(cfg);
    draft.rows.splice(index, 1);
    if (kind === "bands") draft.rows.at(-1).end = null;
    setConfig(draft);
    setRevision((n) => n + 1);
  }
  function preview() {
    try {
      validateRange(cfg, kind);
      configModal(
        {
          ...clone(db.settings),
          [kind]: clone(cfg),
        },
        kind === "bands"
          ? "Thay đổi bậc cộng"
          : "Thay đổi bộ làm tròn " + (kind === "roundA" ? "A" : "B"),
      );
    } catch (error) {
      toast(error.message, true);
    }
  }
  let error;
  try {
    validateRange(cfg, kind);
  } catch (invalid) {
    error = invalid.message;
  }
  return (
    <>
      <PageHeading
        title={round ? "Mốc làm tròn" : "Bậc cộng giá"}
        description={
          round
            ? "Hai bộ độc lập: A không điều chỉnh, B có điều chỉnh."
            : "Khoảng liên tục, ưu tiên mốc Từ [Từ, Đến)."
        }
      />
      <Panel>
        {round && (
          <div className="sticky-tools tab-bar">
            <ActionButton
              label="Bộ A · Không điều chỉnh"
              action="round-tab"
              className={kind === "roundA" ? "active" : ""}
              options={{
                onClick: () => reset("roundA"),
              }}
            />
            <ActionButton
              label="Bộ B · Có điều chỉnh"
              action="round-tab"
              className={kind === "roundB" ? "active" : ""}
              options={{
                onClick: () => reset("roundB"),
              }}
            />
          </div>
        )}
        <div id="rangeEditor" onChange={edit}>
          <RangeEditor key={revision} cfg={cfg} kind={kind} onRemove={remove} />
        </div>
        <div id="rangeStatus">
          {error ? (
            <Notice variant="bad">{error}</Notice>
          ) : (
            <Notice variant="good">{"Các khoảng liên tục và hợp lệ."}</Notice>
          )}
        </div>
        <div className="settings-actions row">
          <ActionButton
            label="＋ Thêm giai đoạn"
            action="range-add"
            className=""
            options={{
              onClick: add,
            }}
          />
          <ActionButton
            label="Hoàn tác"
            action="range-undo"
            className=""
            options={{
              onClick: () => reset(),
            }}
          />
          <ActionButton
            label={"Xem trước & lưu"}
            action="range-save"
            className="primary"
            options={{
              disabled: Boolean(error),
              onClick: preview,
            }}
          />
        </div>
      </Panel>
    </>
  );
}
