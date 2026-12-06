# Ngọc Châu — Thử nghiệm nhập kho và định giá v0.9.0

Website **nghiên cứu**, không phải CMS vận hành chính thức. Không có Backend, Database, xác thực riêng, in tem thật hoặc kết nối dữ liệu CMS thật. Dữ liệu tham khảo CMS chỉ là snapshot của HTML v0.8.5; dữ liệu bổ sung là giả lập.

## Cài đặt và chạy

- Node.js 24.11.1 (yêu cầu dòng Node 24, môi trường QA 24.22.3).
- npm. Mở terminal VS Code trong thư mục chứa package.json:

```bash
node -v
npm -v
npm ci
npm run dev
```

Mở URL localhost được Vite hiển thị (thường là http://localhost:5173). Dừng bằng Ctrl+C.

```bash
npm test
npm run build
npm run preview
```

Thư mục `dist/` được tạo khi build. React Router dùng HashRouter để truy cập trực tiếp các trang trên host tĩnh và khi tải lại mà không cần rewrite server.

## Cấu trúc và cách chỉnh sửa

- `src/app/` khởi tạo ứng dụng, khai báo router và điều phối điều hướng.
- `src/layouts/` chứa bố cục, header và sidebar. `src/pages/` ghép nội dung theo route.
- `src/components/` chứa UI dùng chung như trường nhập, bảng, hộp thoại và thông báo.
- `src/features/` chứa `pricing`, `inventory`, `products`, `sku`, `suppliers`, `price-groups`, `pricing-settings` và `history`. Các màn hình tổng quan và sao lưu có feature `overview` và `data`.
- `src/data/` chứa cấu hình mặc định và dữ liệu mẫu. `src/services/` cung cấp Mock API bất đồng bộ, LocalStorage và tra cứu danh mục.
- `src/styles/` chứa CSS chung. CSS riêng nằm trong `style.css` cạnh component và được nạp theo thứ tự trong `src/app/main.jsx`.
- `src/utils/` chứa tiện ích định dạng và kiểm tra. `tests/` chứa kiểm thử Node và fixture đối chiếu với baseline.

Mỗi component có thư mục PascalCase và điểm vào `index.jsx`. Đặt state và trình xử lý sự kiện ở feature sở hữu biểu mẫu. Các trang truy cập component qua alias `@/` được khai báo trong `vite.config.js`. Module nghiệp vụ thuần JS dùng import tương đối để Node chạy kiểm thử trực tiếp.

`src/features/pricing/engine.js` là bộ máy định giá dùng chung cho tính thử, SKU và xem trước cấu hình. Các thao tác ghi dùng Mock API và cùng một Storage Service để lưu giao dịch.

Xem cây thư mục thực tế, các thay đổi và phạm vi kiểm thử trong [báo cáo refactor](BAO-CAO-REFACTOR.md).

## Lưu trữ

Namespace `ngocchau.dinhgia.react.v090`. Không đọc hoặc ghi namespace HTML v0.8.5. JSON vẫn dùng schema 8 của baseline để nhập/xuất tương thích có kiểm tra. LocalStorage phụ thuộc origin/trình duyệt; dữ liệu localhost không tự đồng bộ với bản Sites. Nếu storage không khả dụng, sử dụng tạm trong phiên và xuất JSON trước khi đóng. Không dùng dữ liệu khách hàng thật.

## Kiểm tra sau khi sửa code

Chạy `npm test`, `npm run build`; kiểm tra lại các luồng được mô tả trong báo cáo. Không tự thay đổi công thức tính giá hoặc dữ liệu mẫu khi refactor giao diện.
