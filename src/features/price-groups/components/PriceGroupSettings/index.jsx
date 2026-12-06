import { PageHeading } from "@/components/PageHeading";
import { ActionButton } from "@/components/ActionButton";
import { Notice } from "@/components/Notice";
import { Checkbox } from "@/components/Checkbox";
import { Panel } from "@/components/Panel";
import { useState } from "react";
import { groupPreferences } from "../../groupPreferences.js";
import { db } from "@/services/storage.js";
import { catNames } from "@/data/defaultSettings.js";
import { GroupTable } from "../GroupTable/index.jsx";
import {
  createGroupDraft,
  changeGroup,
  editChild,
  groupDiagnostics,
} from "../../groupEditor.js";
import { configModal } from "@/features/pricing-settings/configPreview.jsx";
import { toast } from "@/components/Modal/dialogStore.js";
export function PriceGroupSettings() {
  const [draft, setDraft] = useState(() =>
    createGroupDraft(db.settings.groups),
  );
  const [cat, setCategory] = useState(groupPreferences.category);
  const [expanded, setExpanded] = useState(groupPreferences.expanded);
  const cfg = draft.groups[cat];
  const diagnostics = groupDiagnostics(draft.groups, cfg);
  function edit(event) {
    const next = structuredClone(draft);
    changeGroup(next, cat, event.target);
    setDraft(next);
  }
  function updateChild(index, removeIndex) {
    try {
      const next = structuredClone(draft);
      editChild(next, cat, index, removeIndex);
      setDraft(next);
    } catch (error) {
      toast(error.message, true);
    }
  }
  function toggle(code) {
    const next = new Set(expanded);
    if (next.has(code)) next.delete(code);
    else next.add(code);
    groupPreferences.expanded = next;
    setExpanded(next);
  }
  return (
    <>
      <PageHeading
        title="Nhóm giá"
        description="Theo danh mục · giá phân nhóm trước điều chỉnh, làm tròn và phí."
      />
      <Panel>
        <div className="sticky-tools tab-bar">
          {Object.entries(catNames).map(([code, title]) => (
            <ActionButton
              label={title}
              action="group-cat"
              className={cat === code ? "active" : ""}
              key={code}
              options={{
                "data-cat": code,
                onClick: () => {
                  groupPreferences.category = code;
                  setCategory(code);
                },
              }}
            />
          ))}
        </div>
        <Notice>
          {
            "Ưu tiên mốc Đến: nhóm đầu [Từ, Đến], các nhóm sau (Từ, Đến]. Cấu hình đã chuẩn hóa từ CMS."
          }
        </Notice>
        <div className="row">
          <Checkbox
            name="useChildren"
            initialChecked={cfg.useChildren}
            label="Danh mục sử dụng nhóm giá con"
            options={{
              id: "useChildren",
              checked: cfg.useChildren,
              onChange: edit,
            }}
          />
          <Checkbox
            name="cascade"
            initialChecked={!!draft.cascades[cat]}
            label="Điều chỉnh dây chuyền nhóm cha"
            options={{
              "data-cascade": cat,
              checked: !!draft.cascades[cat],
              onChange: edit,
            }}
          />
        </div>
        <div
          id="groupTable"
          onBlur={(event) => {
            const field = event.target;
            if (
              !field.matches(
                "[data-gr-start], [data-gr-end], [data-child-end]:not([readonly])",
              )
            )
              return;
            const next = structuredClone(draft);
            next.raw = {};
            setDraft(next);
          }}
        >
          <GroupTable
            cat={cat}
            draft={draft}
            expanded={expanded}
            diagnostics={diagnostics}
            onChange={edit}
            onToggle={toggle}
            onChild={updateChild}
          />
        </div>
        <div id="groupStatus">
          {diagnostics.error ? (
            <Notice variant="bad">{diagnostics.error}</Notice>
          ) : (
            <Notice variant="good">
              {
                "Các khoảng hợp lệ, liên tục. Mốc cuối chỉ đổi trực tiếp hoặc kế thừa nhóm cha."
              }
            </Notice>
          )}
        </div>
        <div className="settings-actions row">
          <ActionButton
            label="Hoàn tác"
            action="group-undo"
            className=""
            options={{
              onClick: () => {
                setDraft(createGroupDraft(db.settings.groups));
                toast("Đã hoàn tác nhóm giá nháp.");
              },
            }}
          />
          <ActionButton
            label={"Xem trước & lưu nhóm giá"}
            action="group-save"
            className="primary"
            options={{
              disabled: Boolean(diagnostics.error),
              onClick: () =>
                configModal(
                  {
                    ...db.settings,
                    groups: draft.groups,
                  },
                  "Thay đổi nhóm giá",
                ),
            }}
          />
        </div>
      </Panel>
    </>
  );
}
