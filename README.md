# QLVB - PA02

Ứng dụng quản lý văn bản và theo dõi thời hạn báo cáo. Giao diện dùng biểu trưng Công an nhân dân; tên hiển thị là QLVB - PA02.

## Chức năng

- Tổng quan tiến độ và các báo cáo cần ưu tiên.
- Quản lý văn bản, tìm kiếm, lọc và sắp xếp.
- Theo dõi kỳ báo cáo theo danh sách và lịch tháng.
- Quét văn bản bằng OCR, nhập/xuất Excel và sao lưu JSON.
- Đồng bộ Google Sheets/Drive và nhận thông báo hạn.
- Tạo tài khoản cục bộ bằng tên đăng nhập và mật khẩu.

## Tài khoản và dữ liệu

Tài khoản được tạo trên thiết bị, không cần Gmail hay kết nối mạng. Mỗi tài khoản có vùng dữ liệu riêng trong trình duyệt/ứng dụng trên thiết bị đó; không tự đồng bộ giữa các thiết bị. Mật khẩu không thể khôi phục nếu quên. Google Drive/Sheets và các chức năng AI trực tuyến vẫn cần mạng.

## Chạy và kiểm tra

Yêu cầu Node.js 20 trở lên và npm.

```bash
npm install
npm run dev
npm run lint
npm run build
```

Để build cho GitHub Pages ở repo dạng project page, đặt `GITHUB_PAGES=true` và `VITE_BASE_PATH=/ten-repo/`. URL của bản này là `https://nhl140197.github.io/QLVBcanhanpro/`.

## Dùng trên điện thoại

QLVB - PA02 là PWA cài trên điện thoại từ `https://nhl140197.github.io/QLVBcanhanpro/`: Chrome Android chọn **Cài đặt ứng dụng/Thêm vào màn hình chính**; Safari iPhone chọn **Chia sẻ → Thêm vào màn hình chính**. Sau khi tải ứng dụng lần đầu, có thể tạo tài khoản và làm việc ngoại tuyến. Tài khoản và dữ liệu lưu riêng theo thiết bị; AI trực tuyến và đồng bộ Google cần mạng.

## Biểu trưng

Biểu trưng hiện tại theo hình ảnh do người dùng cung cấp. Người dùng gửi kèm đường dẫn tham khảo tới [trang thông tin Cảnh Vinh, Gia Lai](https://canhvinh.gialai.gov.vn/danh-muc-phai-tren/van-ban-chi-dao-dieu-hanh/quyet-dinh-cong-bo-danh-muc-thu-tuc-hanh-chinh-duoc-sua-doi-bo-sung-theo-phuong-an-cat-giam-thoi-gian-giai-quyet-chi-phi.html). Biểu trưng được dùng trong tiêu đề, màn hình đăng nhập, màn hình khởi động và icon cài đặt.

