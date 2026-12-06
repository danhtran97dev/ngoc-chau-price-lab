import { MoneyInput } from "@/components/MoneyInput";
import { ActionButton } from "@/components/ActionButton";
import { Checkbox } from "@/components/Checkbox";
import { groupLabel } from "../../groupEditor.js";
import { Fragment } from "react";
export function GroupTable({
  cat,
  draft,
  expanded,
  diagnostics,
  onToggle,
  onChild,
  onChange,
}) {
  const cfg = draft.groups[cat];
  let prev = cfg.start;
  return (
    <div className="table-scroll group-edit">
      <table>
        <thead>
          <tr>
            <th>Nhóm cha</th>
            <th>Từ giá (₫)</th>
            <th>Đến giá (₫)</th>
            <th>Nhóm con</th>
            <th>Kiểm tra</th>
          </tr>
        </thead>
        <tbody>
          {cfg.rows.map((r, i) => {
            const from = prev;
            prev = r.end;
            const open = expanded.has(r.code);
            return (
              <Fragment key={i}>
                <>
                  <tr className="parent-row" data-gr-row={i}>
                    <td>
                      <strong>{String(r.code ?? "")}</strong>
                    </td>
                    <td>
                      {i === 0 ? (
                        <MoneyInput
                          name="groupStart"
                          initialValue={cfg.start}
                          options={{
                            "data-gr-start": "",
                            onChange,
                            value:
                              draft.raw[cat + "-start"] ??
                              groupLabel(cfg.start),
                            className:
                              "end-input" +
                              (diagnostics.invalidStart ? " invalid" : ""),
                          }}
                        />
                      ) : (
                        <MoneyInput
                          name="from"
                          initialValue={from}
                          options={{
                            readOnly: true,
                            "data-gr-from": i,
                            value: groupLabel(from),
                            className: "end-input",
                          }}
                        />
                      )}
                    </td>
                    <td>
                      <MoneyInput
                        name="groupEnd"
                        initialValue={r.end}
                        options={{
                          "data-gr-end": i,
                          onChange,
                          value: draft.raw[cat + "-" + i] ?? groupLabel(r.end),
                          className:
                            "end-input" +
                            (diagnostics.rowErrors[i] ? " invalid" : ""),
                        }}
                      />
                    </td>
                    <td>
                      {cfg.useChildren ? (
                        <ActionButton
                          label={(open ? "▾ " : "▸ ") + r.children.length}
                          action="group-expand"
                          className="small"
                          options={{
                            "data-code": String(r.code ?? ""),
                            onClick: () => onToggle(r.code),
                          }}
                        />
                      ) : (
                        "Không"
                      )}
                    </td>
                    <td className="err" data-gr-error={i}>
                      {diagnostics.rowErrors[i]}
                    </td>
                  </tr>
                  {cfg.useChildren && open ? (
                    <tr className="child-row">
                      <td colSpan="5">
                        <div className="child-table">
                          <div className="row">
                            <strong>
                              {"Nhóm con "}
                              {String(r.code ?? "")}
                            </strong>
                            <Checkbox
                              name="childCascade"
                              initialChecked={
                                !!draft.cascades[cat + "-" + r.code]
                              }
                              label="Điều chỉnh dây chuyền"
                              options={{
                                "data-cascade": cat + "-" + r.code,
                                checked: !!draft.cascades[cat + "-" + r.code],
                                onChange,
                              }}
                            />
                          </div>
                          <table>
                            <thead>
                              <tr>
                                <th>Mã</th>
                                <th>Từ giá</th>
                                <th>Đến giá</th>
                                <th>Kiểm tra</th>
                                <th />
                              </tr>
                            </thead>
                            <tbody>
                              {r.children.map((c, j) => (
                                <tr key={j} data-child-row={i + "-" + j}>
                                  <td>
                                    <strong>
                                      {r.code}
                                      {c.code}
                                    </strong>
                                  </td>
                                  <td>
                                    <MoneyInput
                                      name="childFrom"
                                      initialValue={
                                        j ? r.children[j - 1].end : from
                                      }
                                      options={{
                                        readOnly: true,
                                        "data-child-from": i + "-" + j,
                                        value: groupLabel(
                                          j ? r.children[j - 1].end : from,
                                        ),
                                        className: "end-input",
                                      }}
                                    />
                                  </td>
                                  <td>
                                    <MoneyInput
                                      name="childEnd"
                                      initialValue={c.end}
                                      options={{
                                        ...(j === r.children.length - 1
                                          ? {
                                              readOnly: true,
                                            }
                                          : {}),
                                        "data-child-end": i + "-" + j,
                                        onChange,
                                        value:
                                          (j === r.children.length - 1
                                            ? undefined
                                            : draft.raw[
                                                cat + "-" + r.code + "-" + j
                                              ]) ?? groupLabel(c.end),
                                        className:
                                          "end-input" +
                                          (diagnostics.childErrors[i + "-" + j]
                                            ? " invalid"
                                            : ""),
                                      }}
                                    />
                                    {j === r.children.length - 1 ? (
                                      <small>Kế thừa nhóm cha</small>
                                    ) : (
                                      ""
                                    )}
                                  </td>
                                  <td
                                    className="err"
                                    data-child-error={i + "-" + j}
                                  >
                                    {diagnostics.childErrors[i + "-" + j]}
                                  </td>
                                  <td>
                                    {r.children.length > 1 ? (
                                      <ActionButton
                                        label="Xóa"
                                        action="child-delete"
                                        className="small danger"
                                        options={{
                                          "data-i": i,
                                          "data-j": j,
                                          onClick: () => onChild(i, j),
                                        }}
                                      />
                                    ) : (
                                      ""
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <ActionButton
                            label="＋ Thêm nhóm con"
                            action="child-add"
                            className="small"
                            options={{
                              "data-i": i,
                              onClick: () => onChild(i),
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  ) : (
                    ""
                  )}
                </>
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
