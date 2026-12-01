# QLVB

Ứng dụng quản lý văn bản và theo dõi thời hạn báo cáo, dựa trên bản QLVB mẫu. Giao diện dùng biểu trưng Công an nhân dân; tài khoản email/mật khẩu được xác thực qua Firebase Authentication.

## Chức năng

- Tổng quan tiến độ và các báo cáo cần ưu tiên.
- Quản lý văn bản, tìm kiếm, lọc và sắp xếp.
- Theo dõi kỳ báo cáo theo danh sách và lịch tháng.
- Quét văn bản bằng OCR, nhập/xuất Excel và sao lưu JSON.
- Đồng bộ Google Sheets/Drive và nhận thông báo hạn.
- Tạo tài khoản, đăng nhập, đặt lại mật khẩu và đăng xuất.

## Bật đăng nhập

1. Trong Firebase Console, mở **Authentication → Sign-in method** và bật **Email/Password**.
2. Trong **Authentication → Settings → Authorized domains**, thêm `localhost` và tên miền triển khai của ứng dụng.
3. Xác nhận cấu hình Firebase trong `firebase-applet-config.json` trỏ tới đúng Firebase project.

QLVB lưu dữ liệu nghiệp vụ trên thiết bị, với khóa lưu trữ riêng theo Firebase UID. Đăng nhập không tự tải dữ liệu lên Firebase; để dùng nhiều thiết bị, hãy cấu hình đồng bộ Google Sheets hoặc Google Drive trong ứng dụng.

## Chạy và kiểm tra

Yêu cầu Node.js 20 trở lên và npm.

```bash
npm install
npm run dev
npm run lint
npm run build
```

Để build cho GitHub Pages ở repo dạng project page, đặt `GITHUB_PAGES=true` và `VITE_BASE_PATH=/ten-repo/`. Nếu dùng custom domain hoặc localhost, giữ base path `/`.

## Biểu trưng

Biểu trưng được lấy từ [Cổng thông tin điện tử xã Cảnh Vinh, tỉnh Gia Lai](https://canhvinh.gialai.gov.vn/danh-muc-phai-tren/van-ban-chi-dao-dieu-hanh/quyet-dinh-cong-bo-danh-muc-thu-tuc-hanh-chinh-duoc-sua-doi-bo-sung-theo-phuong-an-cat-giam-thoi-gian-giai-quyet-chi-phi.html) và được dùng trong header, màn hình đăng nhập, splash screen và icon cài đặt.
