# Báo cáo refactor React theo feature

## Kiến trúc và phạm vi

Bản đầu chia giao diện theo `view.jsx` nhưng vẫn gom nhiều thành phần trong một file. Bộ điều khiển ở cấp ứng dụng tìm phần tử theo selector, gắn sự kiện trên document và dựng lại từng vùng giao diện. Màn hình SKU nằm xen trong module sản phẩm và nhập kho. Nghiệp vụ đọc, tạo SKU, ghi tồn và áp dụng cấu hình dùng chung một file domain.

Sau refactor, mỗi route gọi component của feature. Form, bộ lọc, tab, hộp thoại và phần xem trước cập nhật qua props, state và event handler React. UI dùng chung có thư mục PascalCase và `index.jsx`. CSS riêng được chuyển tới `style.css` cạnh component, còn CSS nền nằm trong `src/styles/`. Hộp thoại dùng portal trong cùng cây React.

## Tổ chức theo nghiệp vụ

| Feature            | Phạm vi                                                                     |
| ------------------ | --------------------------------------------------------------------------- |
| `pricing`          | Bộ máy tính giá thuần JS, máy tính thử, giá cũ/mới và chi tiết cách tính.   |
| `inventory`        | Danh sách và biểu mẫu sản phẩm cha, nhập thêm và giảm tồn.                  |
| `products`         | Danh sách SKU, lọc, phân trang, chuyển bảng/thẻ và tra mã.                  |
| `sku`              | Tạo và sửa SKU, tính thử từ bản nháp, so sánh giá, chi tiết và lịch sử SKU. |
| `suppliers`        | Danh sách nhà cung cấp và điều hướng tới danh sách SKU theo nguồn.          |
| `price-groups`     | Cấu hình khoảng nhóm cha/con và điều chỉnh dây chuyền.                      |
| `pricing-settings` | Giá bạc, bậc cộng, mốc làm tròn và xem trước thay đổi cấu hình.             |
| `history`          | Lịch sử nhập kho, lịch sử cấu hình và ghi sự kiện SKU.                      |
| `overview`, `data` | Tổng quan thử nghiệm và thao tác sao lưu, khôi phục, reset dữ liệu.         |

## Di chuyển, tạo mới và loại bỏ

- Thay các file `src/features/*/view.jsx` bằng component có điểm vào riêng. Các phần SKU từ `products` và `inventory` chuyển về `features/sku`. Các màn hình `groups` chuyển về `price-groups`. Các màn hình `ranges` và `settings` chuyển về `pricing-settings`.
- Tách nghiệp vụ thuần JS từ `services/domain.js` thành `inventoryOperations.js`, `skuOperations.js`, `applyConfig.js`, `priceSnapshot.js`, `recordSkuEvent.js` và `validateSnapshot.js`. Tra cứu chung chuyển vào `services/catalog.js`. Điểm vào `services/domain.js` giữ các export cũ cho mã gọi hiện có và bộ kiểm thử.
- Tách `components/uiTemplates.jsx` thành các component như `ActionButton`, `SelectInput`, `DataTable` và `PageHeading`. Tách CSS từ `styles/sku-editor.css` và `styles/sale-comparison.css` đến các component tương ứng.
- Thay `app/controller.jsx`, `app/interactions.jsx` và `app/uiState.js` bằng `app/App/index.jsx`, điều hướng và các handler/state tại feature. Loại bỏ `RouteSurface` và `RenderRegion`. Bổ sung `Modal`, `DialogLayer` và `dialogStore.js`.
- Rà lại vùng cấu hình và biểu mẫu để giữ danh sách danh mục con theo ZIP gốc, giá cũ/mới, xem trước giá tức thời và trạng thái panel giá trên màn hình nhỏ. Các ghi thay đổi đi qua Mock API và Storage Service hiện có.

## Kiểm thử và giới hạn

| Kiểm tra                        | Kết quả                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run build`                 | Đạt, Vite tạo bản build trong `dist/`.                                                                                                                                                                                                                                                                                                            |
| `npm test`                      | 12/12 đạt, gồm 1.824 tổ hợp giá so với baseline, lịch sử, lưu trữ, JSON và transaction.                                                                                                                                                                                                                                                           |
| Chrome headless, Vite localhost | Đạt các route, tính giá khi nhập, lọc sản phẩm, tab lịch sử SKU, chỉnh giá và lưu SKU, nhập thêm tồn, mở sửa sản phẩm cha, thêm/xóa dòng SKU rồi tạo sản phẩm, lỗi khoảng nhóm và hoàn tác, áp dụng cấu hình bạc, thêm bậc và chuyển Bộ A/B, nhập lại JSON và khôi phục seed. Console ứng dụng không báo lỗi hoặc cảnh báo React trong lượt chạy. |
| Chrome viewport 390 × 844       | Đạt kiểm tra panel giá của hộp thoại SKU mặc định thu gọn và có thể mở lại.                                                                                                                                                                                                                                                                       |
| Rà mã nguồn                     | Không phát hiện import nội bộ vòng, import thiếu hoặc tham chiếu JSX thiếu. Dự án chưa cấu hình lệnh lint.                                                                                                                                                                                                                                        |
| Git diff                        | Thư mục giải nén thiếu `.git`. Đã đối chiếu cây nguồn với ZIP và chạy kiểm thử trên workspace.                                                                                                                                                                                                                                                    |

Công thức trong `features/pricing/engine.js`, namespace `ngocchau.dinhgia.react.v090`, dữ liệu mẫu, routes và cấu hình phụ thuộc được giữ trong đợt refactor. Luồng JSON tiếp tục dùng schema 8. Phạm vi kiểm thử trình duyệt tập trung các luồng chính và một viewport mobile. Các trình duyệt khác, mọi tổ hợp biểu mẫu và đối chiếu giao diện từng pixel chưa được kiểm tra riêng.

Đề xuất commit message

```text
refactor(react): organize pricing workspace by feature
```

## Cây thư mục nguồn thực tế

```text
src/
├── app/
│   ├── App/
│   │   └── index.jsx
│   ├── main.jsx
│   ├── navigation.js
│   └── router.jsx
├── components/
│   ├── ActionButton/
│   │   └── index.jsx
│   ├── ActiveDialog/
│   │   └── index.jsx
│   ├── AppLink/
│   │   └── index.jsx
│   ├── Checkbox/
│   │   └── index.jsx
│   ├── DataTable/
│   │   └── index.jsx
│   ├── DialogLayer/
│   │   ├── index.jsx
│   │   └── style.css
│   ├── FormField/
│   │   └── index.jsx
│   ├── KeyValue/
│   │   └── index.jsx
│   ├── KeyValueList/
│   │   └── index.jsx
│   ├── Metric/
│   │   └── index.jsx
│   ├── Modal/
│   │   ├── dialogStore.js
│   │   └── index.jsx
│   ├── MoneyInput/
│   │   └── index.jsx
│   ├── Notice/
│   │   └── index.jsx
│   ├── PageHeading/
│   │   └── index.jsx
│   ├── Panel/
│   │   └── index.jsx
│   ├── ProductPhoto/
│   │   └── index.jsx
│   ├── ProductThumbnail/
│   │   └── index.jsx
│   ├── SelectInput/
│   │   └── index.jsx
│   ├── StockTag/
│   │   └── index.jsx
│   ├── Tag/
│   │   └── index.jsx
│   └── TextInput/
│       └── index.jsx
├── data/
│   ├── defaultSettings.js
│   └── seed.js
├── features/
│   ├── data/
│   │   ├── components/
│   │   │   └── DataManagement/
│   │   │       └── index.jsx
│   │   ├── exportSnapshot.js
│   │   └── validateSnapshot.js
│   ├── history/
│   │   ├── components/
│   │   │   ├── ConfigHistoryTable/
│   │   │   │   └── index.jsx
│   │   │   ├── PricingHistory/
│   │   │   │   └── index.jsx
│   │   │   └── ReceiptTable/
│   │   │       └── index.jsx
│   │   ├── configDetails.jsx
│   │   └── recordSkuEvent.js
│   ├── inventory/
│   │   ├── components/
│   │   │   ├── CreateProduct/
│   │   │   │   └── index.jsx
│   │   │   ├── InventoryCatalog/
│   │   │   │   └── index.jsx
│   │   │   ├── InventoryResults/
│   │   │   │   └── index.jsx
│   │   │   ├── ParentDetails/
│   │   │   │   └── index.jsx
│   │   │   ├── ParentEditor/
│   │   │   │   └── index.jsx
│   │   │   ├── ParentFields/
│   │   │   │   └── index.jsx
│   │   │   └── StockEditor/
│   │   │       └── index.jsx
│   │   ├── catalogFilters.js
│   │   ├── inventoryDialogs.jsx
│   │   └── inventoryOperations.js
│   ├── overview/
│   │   └── components/
│   │       └── OverviewDashboard/
│   │           └── index.jsx
│   ├── price-groups/
│   │   ├── components/
│   │   │   ├── GroupTable/
│   │   │   │   └── index.jsx
│   │   │   └── PriceGroupSettings/
│   │   │       └── index.jsx
│   │   ├── groupEditor.js
│   │   └── groupPreferences.js
│   ├── pricing/
│   │   ├── components/
│   │   │   ├── CostPair/
│   │   │   │   ├── index.jsx
│   │   │   │   └── style.css
│   │   │   ├── CurrentSale/
│   │   │   │   ├── index.jsx
│   │   │   │   └── style.css
│   │   │   ├── PreviousSale/
│   │   │   │   ├── index.jsx
│   │   │   │   └── style.css
│   │   │   ├── PriceBreakdown/
│   │   │   │   ├── index.jsx
│   │   │   │   └── style.css
│   │   │   ├── PriceCalculator/
│   │   │   │   └── index.jsx
│   │   │   ├── PriceComparison/
│   │   │   │   ├── index.jsx
│   │   │   │   └── style.css
│   │   │   └── SaleListNote/
│   │   │       ├── index.jsx
│   │   │       └── style.css
│   │   ├── calculatorDraft.js
│   │   ├── engine.js
│   │   ├── format.js
│   │   ├── priceSnapshot.js
│   │   └── summarizePricing.js
│   ├── pricing-settings/
│   │   ├── components/
│   │   │   ├── ConfigPreview/
│   │   │   │   └── index.jsx
│   │   │   ├── RangeEditor/
│   │   │   │   └── index.jsx
│   │   │   ├── RangeSettings/
│   │   │   │   └── index.jsx
│   │   │   ├── RoundingPreview/
│   │   │   │   └── index.jsx
│   │   │   └── SilverSettingsForm/
│   │   │       └── index.jsx
│   │   ├── applyConfig.js
│   │   ├── configPreview.jsx
│   │   └── roundingPreference.js
│   ├── products/
│   │   ├── components/
│   │   │   ├── ProductCatalog/
│   │   │   │   └── index.jsx
│   │   │   └── ProductResults/
│   │   │       ├── index.jsx
│   │   │       └── style.css
│   │   ├── catalogFilters.js
│   │   └── matchSku.js
│   ├── sku/
│   │   ├── components/
│   │   │   ├── SkuDetails/
│   │   │   │   └── index.jsx
│   │   │   ├── SkuDraftList/
│   │   │   │   └── index.jsx
│   │   │   ├── SkuEditorDialog/
│   │   │   │   ├── index.jsx
│   │   │   │   └── style.css
│   │   │   ├── SkuEventList/
│   │   │   │   └── index.jsx
│   │   │   ├── SkuForm/
│   │   │   │   ├── index.jsx
│   │   │   │   └── style.css
│   │   │   └── SkuReferenceTable/
│   │   │       └── index.jsx
│   │   ├── createDraft.js
│   │   ├── previewSku.js
│   │   ├── skuEditor.jsx
│   │   └── skuOperations.js
│   └── suppliers/
│       └── components/
│           └── SupplierDirectory/
│               └── index.jsx
├── layouts/
│   ├── AdminLayout/
│   │   ├── index.jsx
│   │   └── style.css
│   ├── Header/
│   │   └── index.jsx
│   └── Sidebar/
│       ├── index.jsx
│       └── navigation.js
├── pages/
│   ├── Bands/
│   │   └── index.jsx
│   ├── Calculator/
│   │   └── index.jsx
│   ├── CreateInventory/
│   │   └── index.jsx
│   ├── Data/
│   │   └── index.jsx
│   ├── Groups/
│   │   └── index.jsx
│   ├── History/
│   │   └── index.jsx
│   ├── Inventory/
│   │   └── index.jsx
│   ├── NotFound/
│   │   └── index.jsx
│   ├── Overview/
│   │   └── index.jsx
│   ├── ParentDetail/
│   │   └── index.jsx
│   ├── Products/
│   │   └── index.jsx
│   ├── Rounding/
│   │   └── index.jsx
│   ├── SilverSettings/
│   │   └── index.jsx
│   ├── SkuDetail/
│   │   └── index.jsx
│   └── Suppliers/
│       └── index.jsx
├── services/
│   ├── catalog.js
│   ├── domain.js
│   ├── mockApi.js
│   └── storage.js
├── styles/
│   ├── base.css
│   └── workspace.css
└── utils/
    └── format.js
```
