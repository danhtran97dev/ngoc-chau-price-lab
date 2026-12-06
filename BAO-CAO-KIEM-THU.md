# Báo cáo kiểm thử kỹ thuật — v0.9.0

Tài liệu này ghi kết quả của bản ZIP ban đầu. Kiến trúc và kết quả kiểm thử sau khi tổ chức lại mã nguồn nằm trong [báo cáo refactor](BAO-CAO-REFACTOR.md).

Ngày: 05/12/2026 (Việt Nam). Baseline trực tiếp: Ngọc Châu - HTML v0.8.5.html, SHA-256 9fd2ea31fa112ea1efa4bbca80d758b16a5b60046be70748477dfc568c5365eb.

## Phạm vi và kết quả
| Hạng mục | Phương pháp | Kết quả |
|---|---|---|
| Dữ liệu mẫu | Unit test so sánh products, skus, receipts, settings với baseline | Đạt: 24/38/23/15/28/46; 4 NCC; tồn 105; không đổi mã hoặc barcode |
| Pricing Engine | Kiểm thử 1.824 tổ hợp giá (38 SKU × 3 mốc × 4 tỷ lệ × 2 trạng thái ngoại lệ × 2 manual) | Đạt, deepEqual toàn bộ kết quả với baseline |
| Quy đổi và ranh giới nhóm/bậc | Unit test 224.000 tại 180.000 về 220.000 = 273.778; nhóm ưu tiên Đến, bậc ưu tiên Từ | Đạt |
| Ngưỡng, ngoại lệ, tham chiếu | Unit test ngưỡng 99.999/100.000; lịch sử nhiều giá; dự phòng; A/B | Đạt |
| Làm tròn | Unit test gần nhất, lên, xuống, không làm tròn; UI chuyển Bộ A/B và lưu hướng | Đạt |
| Tạo cha / SKU | UI thật tạo sản phẩm QA, một SKU tồn 2, thêm SKU thứ hai; domain test | Đạt |
| Chỉnh SKU và hai thẻ | UI S001, giá nhập 180.000 ở bạc 180.000, bật ngoại lệ, tồn 4 | Đạt: gốc 220.000, hiện tại 180.000 đang dùng; giá cũ cố định 330.000, mới 350.000, +20.000; lưu thành công |
| Tồn và lịch sử | UI thêm 3 & in giả lập từ 2 lên 5. Domain test giảm tồn, chống trùng operation, điều chỉnh trực tiếp không tạo receipt | Đạt |
| Giá cũ/mới | UI hai bảng cùng S001, lọc mã, tải lại. Unit test nguồn CMS fallback và SKU chưa có lịch sử | Đạt: 330.000 → 350.000, 220.000 giá gốc, tồn 4; nhất quán sau reload |
| Cấu hình bạc | UI thay 5% → 8%, đổi bạc hiện tại 180.000 → 190.000; xem trước / áp dụng | Đạt; cảnh báo tắt ngoại lệ đợt cũ. Unit test kiểm tra giữ ngoại lệ khi chỉ đổi tỷ lệ, giữ manual |
| Bạc gốc | UI xem trước và áp dụng 220.000 → 250.000. Unit test 220.000 → 180.000 → 250.000 → 190.000 → 220.000 | Đạt; anchor/ref/mã/barcode giữ nguyên, không drift |
| Nhóm giá | UI bật dây chuyền, N1 300.000 → 310.000 kéo N2 400.000 → 410.000; mốc 90.000 gây lỗi và vô hiệu Lưu; hoàn tác | Đạt |
| Bậc cộng | UI 100% → 95%, xem trước/xác nhận | Đạt |
| JSON | UI xuất file thực tế, nhập lại, nhận toast Đã khôi phục dữ liệu (25 cha, 40 SKU); UI reset về 24/38. Unit test import lỗi và fallback dữ liệu phiên | Đạt |
| JS | Console Chrome qua các luồng đã chạy | Không thấy lỗi từ app; có log extension ngoài app, không quy kết lỗi website |
| Build | npm run build | Đạt |
| Cài đặt từ lockfile | npm ci trên thư mục ZIP giải nén độc lập; npm test và npm run build | Xem kết quả bàn giao |
| Responsive | CSS baseline được giữ theo byte và thứ tự, desktop thực tế | Desktop kiểm tra; chưa chạy thiết bị / viewport mobile riêng |
| Hồi quy toàn diện | Đối chiếu tất cả hàm baseline chuyển thành module; kiểm thử tương tác những luồng trên | Không cam kết mọi nhánh UI đã chạy (ví dụ thao tác nhóm con, tất cả dạng lỗi modal, đầy đủ thiết bị và browser) |

## Kết luận
12/12 nhóm Node test đạt. Các kết quả chứng minh tính tương đương thuật toán trong tổ hợp đã thử, không phải nghiệm thu chính thức nghiệp vụ. Bản demo chỉ sử dụng dữ liệu local.

## Khác biệt / tồn đọng
- React + Vite + HashRouter thay shell/router HTML. Namespace mới. Logo WebP tách khỏi data URI vào public. Cập nhật version và nhãn ReactJS; CSS, giá và seed mặc định giữ nguyên.
- View template baseline được chia theo feature, tạo phần tử React qua adapter và duy trì một số xử lý DOM trực tiếp. Chưa phải chuyển đổi JSX/state declarative hoàn toàn; không dùng dangerouslySetInnerHTML. Các trang có router entry thật; cần refactor sâu hơn nếu muốn bỏ adapter.
- Mock API async cho ghi transaction và truy vấn; realtime preview đọc từ snapshot local. JSON schema 8 giữ để tương thích bản sao.
- Node 24.22.3 và npm 11.19.1 là môi trường chạy QA; chưa trực tiếp kiểm tra đúng patch 24.11.1. Package engines giới hạn Node 24 từ 24.11.1.
- Không có backend, server DB, in tem thật, ảnh upload, đồng bộ nhiều máy, dữ liệu CMS thật; giá và NCC chỉ phục vụ thử nghiệm. Không thay đổi nguồn quản lý dự án.
