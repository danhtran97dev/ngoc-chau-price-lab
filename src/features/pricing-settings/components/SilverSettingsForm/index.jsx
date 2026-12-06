import { Notice } from "@/components/Notice";
import { PageHeading } from "@/components/PageHeading";
import { MoneyInput } from "@/components/MoneyInput";
import { FormField } from "@/components/FormField";
import { TextInput } from "@/components/TextInput";
import { Checkbox } from "@/components/Checkbox";
import { ActionButton } from "@/components/ActionButton";
import { Panel } from "@/components/Panel";
import { KeyValueList } from "@/components/KeyValueList";
import { useState } from "react";
import { num } from "@/utils/format.js";
import { validateSettings } from "@/features/pricing/engine.js";
import { configModal } from "../../configPreview.jsx";
import { toast } from "@/components/Modal/dialogStore.js";
import { db } from "@/services/storage.js";
import { vnd } from "@/utils/format.js";
import { signed, direction } from "@/features/pricing/format.js";
export function SilverSettingsForm() {
  const s = db.settings;
  const [revision, setRevision] = useState(0);
  const [draft, setDraft] = useState(s);
  function change(event) {
    const { name, type, checked, value } = event.target;
    setDraft({
      ...draft,
      [name]:
        type === "checkbox"
          ? checked
          : name === "pct"
            ? Number(value)
            : num(value),
    });
  }
  function preview(event) {
    event.preventDefault();
    event.stopPropagation();
    try {
      configModal(draft, "Thay đổi giá bạc / chính sách");
    } catch (error) {
      toast(error.message, true);
    }
  }
  let status;
  try {
    validateSettings(draft);
    status = (
      <Notice variant="good">
        {"Tỷ lệ hiệu lực: " +
          signed(direction(draft)) +
          (draft.base !== s.base ? " · Sẽ quy đổi toàn bộ giá gốc." : "") +
          (draft.current !== s.current ? " · Đợt bạc mới." : "")}
      </Notice>
    );
  } catch (error) {
    status = <Notice variant="bad">{error.message}</Notice>;
  }
  return (
    <>
      <PageHeading
        title={"Giá bạc & điều chỉnh"}
        description="Chỉnh cấu hình nháp, xem trước ảnh hưởng, xác nhận mới áp dụng."
      />
      <div className="split">
        <Panel>
          <form
            id="silverForm"
            key={revision}
            onChange={change}
            onSubmit={preview}
          >
            <h2>Cấu hình</h2>
            <FormField
              label="Giá bạc gốc (₫/chỉ)"
              control={
                <MoneyInput
                  name="base"
                  initialValue={draft.base}
                  options={{
                    required: true,
                  }}
                />
              }
              help="Đổi mốc gốc sẽ quy đổi toàn bộ từ căn cứ nguồn đã lưu."
            />
            <FormField
              label="Giá bạc hiện tại (₫/chỉ)"
              control={
                <MoneyInput
                  name="current"
                  initialValue={draft.current}
                  options={{
                    required: true,
                  }}
                />
              }
            />
            <FormField
              label="Tỷ lệ điều chỉnh đồ món (%)"
              control={
                <TextInput
                  name="pct"
                  initialValue={draft.pct}
                  options={{
                    type: "number",
                    min: "0",
                    max: "100",
                    step: "1",
                    required: true,
                  }}
                />
              }
            />
            <div className="divider" />
            <Checkbox
              name="protect"
              initialChecked={draft.protect}
              label="Cưỡng chế không điều chỉnh dưới ngưỡng"
            />
            <FormField
              label="Ngưỡng giá nhập gốc"
              control={
                <MoneyInput
                  name="threshold"
                  initialValue={draft.threshold}
                  options={{
                    required: true,
                    disabled: !draft.protect,
                  }}
                />
              }
              help="Dưới ngưỡng; đúng bằng ngưỡng áp dụng bình thường."
            />
            <div id="silverStatus">{status}</div>
            <div className="form-actions">
              <ActionButton
                label="Hoàn tác"
                action="silver-undo"
                className=""
                options={{
                  onClick: () => {
                    setDraft(s);
                    setRevision((n) => n + 1);
                  },
                }}
              />
              <button type="submit" className="primary">
                Xem trước thay đổi
              </button>
            </div>
          </form>
        </Panel>
        <Panel>
          <h2>Đang áp dụng</h2>
          <KeyValueList
            pairs={[
              ["Mốc bạc gốc", vnd(s.base)],
              ["Mốc bạc hiện tại", vnd(s.current)],
              ["Tỷ lệ hiệu lực", signed(direction(s))],
              ["Ngưỡng cưỡng chế", s.protect ? vnd(s.threshold) : "Tắt"],
              ["Đợt bạc", s.epoch],
              ["Phiên bản", s.version],
            ]}
          />
          <Notice variant="">
            {
              "Đổi bạc hiện tại: tắt ngoại lệ của đợt cũ. Chỉ đổi tỷ lệ: giữ ngoại lệ. Đổi bạc gốc: tính lại từ căn cứ nguồn, giữ nguyên mã, tồn, giá thủ công và lịch sử."
            }
          </Notice>
        </Panel>
      </div>
    </>
  );
}
