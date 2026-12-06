import { defaultSettings, supplierList } from "./defaultSettings.js";
import { convert, groupFor } from "../features/pricing/engine.js";
import { uid, vnd } from "../utils/format.js";

export const sourceRows = [
  [
    "Nhẫn nữ hột màu XV N2",
    "N",
    "Nhẫn nữ",
    "Xi Vàng",
    "Hột màu",
    "N2",
    "6aed68424c08d797a1f6b539",
    0,
    Array.from(
      {
        length: 9,
      },
      (_, i) => [
        i < 2 ? "VN2-NNHM" + (i + 1) + "B" : "VN2-NNHM" + (i - 1) + "D",
        i < 2 ? 10017713 + i : 10018379 + i - 2,
        i < 2 ? 175000 : 200000,
        0,
        i < 2 ? 350000 : 400000,
        i === 8 ? 5 : 1,
        i === 8 ? 3 : 1,
        "",
        "",
        true,
      ],
    ),
  ],
  [
    "Nhẫn nam xoàn XV N8",
    "N",
    "Nhẫn nam",
    "Xi Vàng",
    "Xoàn",
    "N8",
    "6aab92844a4d4ddf8b71ed82",
    0,
    [
      ["VN8-NNX1A", 10001436, 558824, 0, 950000, 1, 2, "", "", true],
      ["VN8-NNX1C", 10001437, 558824, 0, 950000, 2, 3, "", "", true],
      ["VN8-NNX1B", 10017555, 600000, 0, 1000000, 1, 1, "", "", true],
    ],
  ],
  [
    "Nhẫn nữ trái tim XV N1",
    "N",
    "Nhẫn nữ",
    "Xi Vàng",
    "Trái tim",
    "N1",
    "6b12353e11228496adb7d94b",
    0,
    [["VN1-NNTT1A", 10019830, 100000, 0, 200000, 1, 1, "", "", true]],
  ],
  [
    "Nhẫn bản mm XK N1 (M)",
    "N",
    "",
    "Xi Kim",
    "Móc máy",
    "N1",
    "6af96ef752f1630c9434b1b9",
    0,
    [
      [
        "KN1-NBMM2L5",
        10018904,
        65000,
        30000,
        160000,
        15,
        3,
        "Li 2.5",
        "",
        true,
      ],
    ],
  ],
  [
    "Nhẫn nữ chữ mm XK N1 (M)",
    "N",
    "",
    "Xi Kim",
    "Chữ",
    "N1",
    "6ace2fe3740b626539eed91a",
    2,
    [["KN1-NNCMM1B", 10015871, 122000, 30000, 280000, 3, 4, "", "", false]],
  ],
  [
    "Nhẫn xoắn XK N2 (M)",
    "N",
    "",
    "Xi Kim",
    "Xoắn",
    "N2",
    "6af03ad58b9d7bca947ddbef",
    1,
    [["KN2-NXM1A", 10018170, 156000, 30000, 350000, 6, 1, "", "", false]],
  ],
  [
    "Nhẫn nữ đá hồ ly XV N2",
    "N",
    "Nhẫn nữ",
    "Xi Vàng",
    "Đá hồ ly",
    "N2",
    "6b12a80711228496adbc56a5",
    0,
    [["VN2-NNDHL1B", 10019870, 175000, 0, 350000, 1, 2, "", "", true]],
  ],
  [
    "Nhẫn nữ vuông xoàn XK N4 (M)",
    "N",
    "Nhẫn nữ",
    "Xi Kim",
    "Vuông xoàn",
    "N4",
    "6af9326b52f1630c9432d190",
    0,
    [["KN4-NNVXM1A", 10018878, 283000, 50000, 600000, 5, 4, "", "", true]],
  ],
  [
    "Bông 1 hột 2li XV B1",
    "B",
    "",
    "Xi Vàng",
    "Xoàn",
    "B1",
    "6ab5daa63fb904c689b5cb34",
    1,
    [["VB1-B1H2L", 10014291, 45000, 0, 90000, 0, 1, "", "", false]],
  ],
  [
    "Bông bật mm XV B3",
    "B",
    "",
    "Xi Vàng",
    "Khóa",
    "B3",
    "6aad6f908b634ae06e734a7d",
    1,
    [["VB3-BBM", 10008325, 75000, 0, 150000, 0, 1, "", "1 chỉ", false]],
  ],
  [
    "Bông bấm 1 hàng 6 hột nhỏ XK B3",
    "B",
    "",
    "Xi Kim",
    "Khóa",
    "B3",
    "6aad6fbc8b634ae06e735e6e",
    1,
    [["KB3-BB1H6HN", 10008429, 90000, 30000, 210000, 0, 2, "", "1 chỉ", false]],
  ],
  [
    "Bông đẩy giọt tt mm 7 tầng XV B12",
    "B",
    "",
    "Xi Vàng",
    "Khóa",
    "B12",
    "6aad6e553cb4abe8f9c4d43d",
    1,
    [["V-BDGTM7T", 10007661, 647059, 0, 1100000, 2, 1, "", "1 chỉ", false]],
  ],
  [
    "Bông vặn full Moi hoa tia 2 tầng XK B13",
    "B",
    "Bông vặn",
    "Xi Kim",
    "Moi",
    "B13",
    "6aef28ad4c08d797a102b2e9",
    1,
    [
      [
        "KB13-FMHT2T4L5",
        10018069,
        800000,
        30000,
        1330000,
        1,
        1,
        "Li 4.5",
        "",
        false,
      ],
    ],
  ],
];

export function makeSeed() {
  const settings = defaultSettings(),
    d = {
      schema: 8,
      settings,
      products: [],
      skus: [],
      receipts: [],
      events: [],
      configHistory: [],
      operations: [],
    };
  const at = "2026-12-05T00:00:00+07:00";
  function addP(
    name,
    cat,
    sub,
    material,
    pattern,
    group,
    sourceId,
    photoCount,
  ) {
    const p = {
      id: "P" + String(d.products.length + 1).padStart(3, "0"),
      name,
      cat,
      sub,
      material,
      pattern,
      group,
      source: sourceId ? "CMS" : "Giả lập",
      sourceUrl: sourceId
        ? "https://cms.tiembacngocchau.vn/warehoused-goods/" + sourceId
        : "",
      photoCount,
      images: [],
      at,
    };
    d.products.push(p);
    return p;
  }
  function addS(
    p,
    code,
    barcode,
    actual,
    silver,
    xi,
    labor,
    stock,
    supplier,
    obs,
    size = "",
    weight = "",
    printed = 0,
    testId = "",
  ) {
    const id = "S" + String(d.skus.length + 1).padStart(3, "0"),
      cost = convert(actual, settings.base, silver),
      ref = {
        id: "R-" + id + "-1",
        cost: actual,
        silver,
        at,
        supplier,
      };
    const s = {
      id,
      productId: p.id,
      code,
      barcode: String(barcode),
      supplier,
      sizeType: size.startsWith("Li") ? "Li" : "Ni",
      size: size.replace(/^(Li|Ni)\s*/, ""),
      weight: weight.replace(" chỉ", ""),
      cost,
      initialCost: cost,
      initialBase: settings.base,
      initialAnchor: {
        cost: actual,
        silver,
      },
      anchor: {
        cost: actual,
        silver,
      },
      refs: [ref],
      stockRefId: ref.id,
      exceptionRef: {},
      stock,
      xi,
      labor,
      exceptionEpoch: null,
      manual: false,
      manualPrice: null,
      images: [],
      printed,
      observed: obs,
      testId,
      at,
    };
    d.skus.push(s);
    d.events.push({
      id: uid(),
      skuId: id,
      at,
      type: "create",
      text: "Khởi tạo dữ liệu mẫu",
      detail: {
        "Giá gốc": vnd(cost),
        "Tồn ban đầu": stock,
        Nguồn: obs ? "CMS tham khảo + giả định mốc bạc/NCC" : "Giả lập",
      },
    });
    if (stock > 0)
      d.receipts.push({
        id: "LO-" + id + "-1",
        skuId: id,
        at,
        quantity: stock,
        cost: actual,
        silver,
        supplier,
        base: settings.base,
        converted: cost,
        before: 0,
        after: stock,
        type: "Tồn ban đầu giả lập",
      });
    return s;
  }
  sourceRows.forEach(([name, cat, sub, mat, pat, g, url, pc, rows], i) => {
    const p = addP(name, cat, sub, mat, pat, g, url, pc);
    rows.forEach((r, j) =>
      addS(
        p,
        r[0],
        r[1],
        r[2],
        220000,
        r[3],
        0,
        r[5],
        supplierList[(i + j) % 4],
        {
          cost: r[2],
          sale: r[4],
          stock: r[5],
          xi: r[3],
          labor: 0,
          skuPhoto: r[9],
          parentPhotos: pc,
          sourceUrl: p.sourceUrl,
        },
        r[7],
        r[8],
        r[6],
      ),
    );
  });
  function synthP(name, cat, group, material, pattern, sub = "") {
    return addP(name, cat, sub, material, pattern, group, "", 0);
  }
  let bn = 20000001;
  const p1 = synthP("Bông tai tròn XV B4", "B", "B4", "Xi Vàng", "Tròn");
  [94000, 99000, 100000, 103000].forEach((v, i) =>
    addS(
      p1,
      "VB4-BTT" + (i + 1),
      bn++,
      v,
      220000,
      0,
      0,
      [5, 3, 4, 2][i],
      supplierList[i % 2],
      null,
    ),
  );
  [
    [126000, "B5", "Bông tai hoa XK B5", "Xi Kim", "Hoa", 3, 30000],
    [224000, "B6", "Bông tai hột màu XV B6", "Xi Vàng", "Hột màu", 5, 0],
    [358000, "B9", "Bông tai xoàn XV B9", "Xi Vàng", "Xoàn", 4, 0],
    [499000, "B11", "Bông tai xoàn XK B11", "Xi Kim", "Xoàn", 2, 30000],
  ].forEach(([v, g, n, m, pat, q, xi], i) =>
    addS(
      synthP(n, "B", g, m, pat),
      `${m === "Xi Kim" ? "K" : "V"}${g}-TEST${i + 1}`,
      bn++,
      v,
      220000,
      xi,
      0,
      q,
      supplierList[i % 4],
      null,
    ),
  );
  const kt = [
    [358000, 220000, 5, 0],
    [224000, 180000, 3, 0],
    [533000, 220000, 5, 0],
    [425000, 220000, 5, 1],
    [673000, 220000, 3, 1],
    [700000, 220000, 0, 2],
    [533000, 220000, 5, 1],
  ];
  let shared;
  kt.forEach(([v, ss, q, n], i) => {
    const g = groupFor(settings, "N", convert(v, settings.base, ss));
    const p =
      i === 6
        ? shared
        : synthP(
            `Nhẫn thử nghiệm ${i === 2 ? "cùng mẫu" : String(i + 1).padStart(2, "0")} XV ${g.parent}`,
            "N",
            g.parent,
            "Xi Vàng",
            "Kiểu thử nghiệm",
          );
    if (i === 2) shared = p;
    addS(
      p,
      `V${g.parent}-KT${String(i + 1).padStart(2, "0")}${g.child}`,
      bn++,
      v,
      ss,
      i === 2 ? 13000 : 0,
      i === 2 ? 7000 : 0,
      q,
      supplierList[n],
      null,
      "",
      "",
      0,
      "KT-" + String(i + 1).padStart(2, "0"),
    );
  });
  return d;
}
