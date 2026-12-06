import { TextInput } from "@/components/TextInput";
import { FormField } from "@/components/FormField";
import { Checkbox } from "@/components/Checkbox";
import { SelectInput } from "@/components/SelectInput";
import { ActionButton } from "@/components/ActionButton";
import { Notice } from "@/components/Notice";
import { MoneyInput } from "@/components/MoneyInput";
import { db } from "@/services/storage.js";
import { proposedCode } from "@/features/sku/skuOperations.js";
import { num, vnd } from "@/utils/format.js";
import { previewSku } from "../../previewSku.js";
import { CostPair } from "@/features/pricing/components/CostPair/index.jsx";
import { PriceBreakdown } from "@/features/pricing/components/PriceBreakdown/index.jsx";
import { PriceComparison } from "@/features/pricing/components/PriceComparison/index.jsx";
import { catNames, supplierList } from "@/data/defaultSettings.js";
export function SkuForm({
  x,
  parent,
  scope,
  onDraft,
  editing = false,
  oldPrice = null,
}) {
  const settings = db.settings;
  const preview = previewSku(x, parent, settings, editing);
  const result = preview.result;
  const hideException = result?.forced || settings.current === settings.base;
  const autoCode =
    !editing && x.autoCode && result
      ? proposedCode(db, parent, result.group)
      : x.code;
  const warning =
    result &&
    (result.group.error ||
      (result.group.parent !== parent.group
        ? "Nhóm tính " +
          result.group.full +
          " khác nhóm cha " +
          parent.group +
          ". Vẫn cho lưu; không tự chuyển."
        : ""));
  function edit(event) {
    const { name, type, checked, value } = event.target;
    if (!name) return;
    const next = {
      ...x,
      code: autoCode,
    };
    if (type === "checkbox") next[name] = checked;
    else if (["actual", "silver", "xi", "labor", "manualPrice"].includes(name))
      next[name] = num(value);
    else if (name === "stock")
      next.stock = value.trim() === "" ? NaN : Number(value);
    else next[name] = value;
    onDraft(next);
  }
  function editControlled(event) {
    event.stopPropagation();
    edit(event);
  }
  function step(delta) {
    onDraft({
      ...x,
      code: autoCode,
      stock: Math.max(0, (Number.isSafeInteger(x.stock) ? x.stock : 0) + delta),
    });
  }
  return (
    <div
      className={"sku-fields " + (scope === "modal" ? "sku-modal-layout" : "")}
      data-scope={scope}
      onChange={edit}
    >
      <div className="sku-input-pane">
        {scope === "modal" ? (
          <div className="banner">
            <strong>{String(parent.name ?? "")}</strong>
            <br />
            <small>
              {"Nhóm cha "}
              {String(parent.group ?? "")}
              {" · "}
              {catNames[parent.cat]}
              {" · "}
              {String(parent.material ?? "")}
            </small>
          </div>
        ) : (
          ""
        )}
        <div className="grid2">
          {editing ? (
            <FormField
              label="Mã SKU"
              control={
                <TextInput
                  name="code"
                  initialValue={x.code}
                  options={{
                    required: true,
                  }}
                />
              }
              help="Không tự đổi khi nhóm thay đổi."
            />
          ) : (
            <FormField
              label="Mã SKU"
              control={
                <>
                  <TextInput
                    name="code"
                    initialValue={autoCode}
                    options={{
                      value: autoCode,
                      onChange: editControlled,
                      readOnly: x.autoCode,
                      required: !x.autoCode,
                    }}
                  />
                  <Checkbox
                    name="autoCode"
                    initialChecked={x.autoCode}
                    label="Tạo tự động (giả lập)"
                  />
                </>
              }
            />
          )}
          <FormField
            label="Nhà cung cấp *"
            control={
              editing ? (
                <TextInput
                  name="supplier"
                  initialValue={x.supplier}
                  options={{
                    readOnly: true,
                  }}
                />
              ) : (
                <SelectInput
                  name="supplier"
                  choices={supplierList}
                  initialValue={x.supplier}
                />
              )
            }
          />
          <FormField
            label="Loại kích cỡ"
            control={
              <SelectInput
                name="sizeType"
                choices={[["", "Không chọn"], "Ni", "Li"]}
                initialValue={x.sizeType}
              />
            }
          />
          <FormField
            label="Kích cỡ"
            control={
              <TextInput
                name="size"
                initialValue={x.size}
                options={{
                  placeholder: "Tùy chọn",
                }}
              />
            }
          />
          <FormField
            label="Trọng lượng (chỉ)"
            control={
              <TextInput
                name="weight"
                initialValue={x.weight}
                options={{
                  type: "number",
                  step: "any",
                  min: "0",
                }}
              />
            }
          />
          <FormField
            label={editing ? "Tồn kho hiện tại" : "Tồn kho ban đầu *"}
            control={
              <div className="sku-qty">
                <ActionButton
                  label="−"
                  action="sku-qty-minus"
                  className="small"
                  options={{
                    "aria-label": "Giảm tồn kho",
                    onClick: () => step(-1),
                  }}
                />
                <TextInput
                  name="stock"
                  initialValue={x.stock}
                  options={{
                    value: Number.isFinite(x.stock) ? x.stock : "",
                    onChange: editControlled,
                    type: "number",
                    min: "0",
                    step: "1",
                    required: true,
                  }}
                />
                <ActionButton
                  label="+"
                  action="sku-qty-plus"
                  className="small"
                  options={{
                    "aria-label": "Tăng tồn kho",
                    onClick: () => step(1),
                  }}
                />
              </div>
            }
            help={
              editing
                ? "Được chỉnh trực tiếp trong bản thử nghiệm."
                : "Số lượng ban đầu."
            }
          />
        </div>
        <div className="divider" />
        <h3>Thông tin giá nhập</h3>
        <div className="purchase-pair" data-cost-pair="">
          {preview.error ? (
            <Notice variant="warn">
              {"Nhập giá và mốc bạc hợp lệ để xem hai giá nhập."}
            </Notice>
          ) : (
            <CostPair s={preview.sku} r={result} settings={settings} />
          )}
        </div>
        <div className="grid2">
          <FormField
            label="Giá nhập *"
            control={
              <MoneyInput
                name="actual"
                initialValue={x.actual}
                options={{
                  required: true,
                }}
              />
            }
            help="Giá nhập từ nhà cung cấp."
          />
          <FormField
            label="Giá bạc của giá nhập *"
            control={
              <MoneyInput
                name="silver"
                initialValue={x.silver}
                options={{
                  required: true,
                }}
              />
            }
            help="Mốc bạc tương ứng với giá nhập."
          />
        </div>
        <small data-purchase-hint="">
          {result &&
            "Giá đang nhập: " +
              vnd(x.actual) +
              " tại bạc " +
              vnd(x.silver) +
              ". Bật/tắt ngoại lệ tự đổi căn cứ tính, không đổi giá đã nhập."}
        </small>
        {editing ? (
          <small>
            Khi lưu, cập nhật giá nhập hiện hành, giữ lịch sử giá cũ. Tồn kho
            chỉ đổi khi sửa ô tồn.
          </small>
        ) : (
          ""
        )}
        <div data-group-warning="">
          {warning && <Notice variant="warn">{warning}</Notice>}
        </div>
        <div className="divider" />
        <h3>Giá bán</h3>
        <div className={"exception-fields " + (hideException ? "hide" : "")}>
          <Checkbox
            name="exception"
            initialChecked={x.exception}
            label="Không áp dụng điều chỉnh trong đợt bạc hiện tại"
          />
        </div>
        <div className="grid2">
          <FormField
            label="Tiền xi"
            control={<MoneyInput name="xi" initialValue={x.xi} />}
          />
          <FormField
            label="Tiền công"
            control={<MoneyInput name="labor" initialValue={x.labor} />}
          />
        </div>
        <Checkbox
          name="manual"
          initialChecked={x.manual}
          label="Nhập giá bán thủ công"
        />
        <div className={"manual-fields " + (x.manual ? "" : "hide")}>
          <FormField
            label="Giá bán thủ công"
            control={
              <MoneyInput name="manualPrice" initialValue={x.manualPrice} />
            }
            help="Giữ nguyên khi thay đổi giá bạc."
          />
        </div>
      </div>
      <aside
        className="sku-price-pane"
        id={scope === "modal" ? "skuPricePanel" : undefined}
      >
        {scope === "modal" && (
          <div className="sku-price-heading">
            <strong>Chi tiết cách tính giá</strong>
            <small>Cập nhật trực tiếp khi nhập liệu</small>
          </div>
        )}
        <div className="form-preview" data-preview={scope}>
          {preview.error ? (
            <>
              <Notice variant="warn">{preview.error}</Notice>
              {editing && (
                <PriceComparison
                  oldPrice={oldPrice}
                  r={{
                    error: preview.error,
                  }}
                />
              )}
            </>
          ) : (
            <>
              {scope !== "modal" && <h3>Chi tiết cách tính giá</h3>}
              <div className="price-break-content">
                <PriceBreakdown
                  s={preview.sku}
                  r={result}
                  settings={settings}
                  oldPrice={oldPrice}
                />
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
