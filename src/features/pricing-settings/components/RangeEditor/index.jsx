import { ActionButton } from "@/components/ActionButton";
import { MoneyInput } from "@/components/MoneyInput";
import { FormField } from "@/components/FormField";
import { TextInput } from "@/components/TextInput";
import { SelectInput } from "@/components/SelectInput";
import { RoundingPreview } from "../RoundingPreview/index.jsx";
import { money } from "@/utils/format.js";
export function RangeEditor({ cfg, kind, onRemove }) {
  let from = cfg.start;
  return cfg.rows.map((r, i) => {
    const a = from;
    from = r.end;
    return (
      <div key={i} className="group" data-range-row={i}>
        <div className="row">
          <strong>
            {"Giai đoạn "}
            {i + 1}
          </strong>
          {cfg.rows.length > 1 ? (
            <ActionButton
              label="Xóa"
              action="range-remove"
              className="small danger"
              options={{
                "data-i": i,
                onClick: () => onRemove(i),
              }}
            />
          ) : (
            ""
          )}
        </div>
        <div className="grid3">
          <FormField
            label="Từ giá"
            control={
              <MoneyInput
                name="start"
                initialValue={a}
                options={
                  i === 0
                    ? {
                        "data-range-start": "",
                      }
                    : {
                        readOnly: true,
                        value: Number.isFinite(a) ? money(a) : String(a ?? ""),
                      }
                }
              />
            }
          />
          <FormField
            label="Đến giá"
            control={
              r.end === null ? (
                <TextInput
                  name="end"
                  initialValue="Không giới hạn"
                  options={{
                    readOnly: true,
                  }}
                />
              ) : (
                <MoneyInput
                  name="end"
                  initialValue={r.end}
                  options={{
                    "data-range": "end",
                    "data-i": i,
                  }}
                />
              )
            }
          />
          {kind === "bands" ? (
            <FormField
              label="Tỷ lệ cộng (%)"
              control={
                <TextInput
                  name="rate"
                  initialValue={r.rate}
                  options={{
                    type: "number",
                    min: "0",
                    max: "1000",
                    "data-range": "rate",
                    "data-i": i,
                  }}
                />
              }
            />
          ) : (
            <FormField
              label="Phương thức"
              control={
                <SelectInput
                  name="mode"
                  choices={[
                    ["none", "Không làm tròn"],
                    ["10000", "Mốc 10.000"],
                    ["50000", "Mốc 50.000"],
                    ["100000", "Mốc 100.000"],
                    ["custom", "Tùy chỉnh chu kỳ"],
                  ]}
                  initialValue={r.mode}
                  options={{
                    "data-range": "mode",
                    "data-i": i,
                  }}
                />
              }
            />
          )}
        </div>
        {kind !== "bands" ? (
          <>
            <div className="grid3">
              <div
                data-round-dir={i}
                className={r.mode === "none" ? "hide" : ""}
              >
                <FormField
                  label="Hướng"
                  control={
                    <SelectInput
                      name="dir"
                      choices={[
                        ["nearest", "Gần nhất"],
                        ["up", "Lên"],
                        ["down", "Xuống"],
                      ]}
                      initialValue={r.dir}
                      options={{
                        "data-range": "dir",
                        "data-i": i,
                      }}
                    />
                  }
                />
              </div>
              <div
                data-round-cycle={i}
                className={r.mode === "custom" ? "" : "hide"}
              >
                <FormField
                  label="Chu kỳ (₫)"
                  control={
                    <MoneyInput
                      name="cycle"
                      initialValue={r.cycle}
                      options={{
                        "data-range": "cycle",
                        "data-i": i,
                      }}
                    />
                  }
                />
              </div>
              <div
                data-round-marks={i}
                className={r.mode === "custom" ? "" : "hide"}
              >
                <FormField
                  label="Các mốc trong chu kỳ"
                  control={
                    <TextInput
                      name="marks"
                      initialValue={r.marks}
                      options={{
                        "data-range": "marks",
                        "data-i": i,
                      }}
                    />
                  }
                  help="Ví dụ: 0, 20.000, 50.000, 80.000"
                />
              </div>
            </div>
            <div data-mark-preview={i}>
              <RoundingPreview range={r} from={a} />
            </div>
          </>
        ) : (
          ""
        )}
      </div>
    );
  });
}
