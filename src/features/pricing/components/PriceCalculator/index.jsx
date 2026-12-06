import { Notice } from "@/components/Notice";
import { PageHeading } from "@/components/PageHeading";
import { Metric } from "@/components/Metric";
import { SelectInput } from "@/components/SelectInput";
import { FormField } from "@/components/FormField";
import { MoneyInput } from "@/components/MoneyInput";
import { Checkbox } from "@/components/Checkbox";
import { Panel } from "@/components/Panel";
import { useState } from "react";
import { convert, price } from "@/features/pricing/engine.js";
import { CostPair } from "../CostPair/index.jsx";
import { PriceBreakdown } from "../PriceBreakdown/index.jsx";
import { assert, amount, pos, num, money } from "@/utils/format.js";
import { db } from "@/services/storage.js";
import { calculatorDraft, setCalculatorDraft } from "../../calculatorDraft.js";
import { vnd } from "@/utils/format.js";
import { signed, direction } from "@/features/pricing/format.js";
import { catNames } from "@/data/defaultSettings.js";
export function PriceCalculator() {
  const s = db.settings;
  const [c, setDraft] = useState(
    () =>
      calculatorDraft ?? {
        cat: "N",
        actual: 224000,
        silver: s.current,
        xi: 0,
        labor: 0,
        exception: false,
      },
  );
  function update(event) {
    const { name, type, checked, value } = event.currentTarget;
    const next = {
      ...c,
      [name]:
        type === "checkbox" ? checked : name === "cat" ? value : num(value),
    };
    setCalculatorDraft(next);
    setDraft(next);
  }
  function formatAmount(event) {
    const field = event.currentTarget;
    if (field.value.trim() && Number.isFinite(num(field.value)))
      field.value = money(num(field.value));
  }
  let comparison;
  let breakdown;
  let hideException = s.current === s.base;
  try {
    assert(
      pos(c.actual) && pos(c.silver) && amount(c.xi) && amount(c.labor),
      "Nhập giá và chi phí hợp lệ.",
    );
    const cost = convert(c.actual, s.base, c.silver);
    const forced = s.protect && cost < s.threshold;
    hideException ||= forced;
    const draft = {
      cost,
      xi: c.xi,
      labor: c.labor,
      refs: [
        {
          id: "sim",
          cost: c.actual,
          silver: c.silver,
        },
      ],
      exceptionRef: {},
      exceptionEpoch: c.exception && !forced ? s.epoch : null,
    };
    const result = price(draft, s, c.cat);
    comparison = <CostPair s={draft} r={result} settings={s} />;
    breakdown = <PriceBreakdown s={draft} r={result} settings={s} />;
  } catch (error) {
    breakdown = <Notice variant="warn">{error.message}</Notice>;
  }
  return (
    <>
      <PageHeading
        title="Thử tính giá"
        description="Tính thử tự do bằng cùng bộ máy định giá; không ghi vào SKU."
      />

      <div className="metrics">
        <Metric label="Bạc gốc" value={vnd(s.base)} />
        <Metric label="Bạc hiện tại" value={vnd(s.current)} />
        <Metric label="Điều chỉnh" value={signed(direction(s))} />
        <Metric label="Ngưỡng" value={s.protect ? vnd(s.threshold) : "Tắt"} />
      </div>
      <div className="split">
        <Panel>
          <form id="calcForm">
            <h2>Thông tin thử</h2>
            <FormField
              label="Danh mục"
              control={
                <SelectInput
                  name="cat"
                  choices={Object.entries(catNames)}
                  initialValue={c.cat}
                  options={{
                    onChange: update,
                  }}
                />
              }
            />
            <div className="purchase-pair" id="calcCostPair">
              {comparison}
            </div>
            <FormField
              label="Giá nhập thực tế"
              control={
                <MoneyInput
                  name="actual"
                  initialValue={c.actual}
                  options={{
                    required: true,
                    onChange: update,
                    onBlur: formatAmount,
                  }}
                />
              }
            />
            <FormField
              label="Mốc bạc giá nhập"
              control={
                <MoneyInput
                  name="silver"
                  initialValue={c.silver}
                  options={{
                    required: true,
                    onChange: update,
                    onBlur: formatAmount,
                  }}
                />
              }
            />
            <div className="grid2">
              <FormField
                label="Tiền xi"
                control={
                  <MoneyInput
                    name="xi"
                    initialValue={c.xi}
                    options={{
                      onChange: update,
                      onBlur: formatAmount,
                    }}
                  />
                }
              />
              <FormField
                label="Tiền công"
                control={
                  <MoneyInput
                    name="labor"
                    initialValue={c.labor}
                    options={{
                      onChange: update,
                      onBlur: formatAmount,
                    }}
                  />
                }
              />
            </div>
            <div id="calcException" className={hideException ? "hide" : ""}>
              <Checkbox
                name="exception"
                initialChecked={c.exception}
                label="Không áp dụng điều chỉnh trong đợt hiện tại"
                options={{
                  disabled: hideException,
                  onChange: update,
                }}
              />
            </div>
            <small>
              Giá tham chiếu dùng giá nhập nếu mốc bạc trùng hiện tại; nếu không
              sẽ quy đổi dự phòng.
            </small>
          </form>
        </Panel>
        <Panel className="details-card">
          <h2>Chi tiết tính giá</h2>
          <div id="calcResult">{breakdown}</div>
        </Panel>
      </div>
    </>
  );
}
