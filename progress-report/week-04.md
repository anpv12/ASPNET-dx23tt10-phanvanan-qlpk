<!-- Báo cáo tuần 4: Xây dựng ứng dụng -->
# Báo cáo tiến độ - Tuần 4

- **Đề tài:** Xây dựng website đặt lịch hẹn khám bệnh ngoài giờ (Phòng khám Sơn Tâm)
- **Họ tên sinh viên:** Phan Văn Ân  
- **MSSV:** 170123231  
- **Lớp:** DX23TT10  
- **Giảng viên hướng dẫn:** TS. Nguyễn Nhứt Lam  
- **Thời gian thực hiện:** Tuần 4 (từ ngày 03/08/2026 đến ngày 30/08/2026)  
- **Loại công việc:** Phát triển ứng dụng  

---

## 1. Mục tiêu tuần

Hoàn thiện bản đề cương chi tiết đề tài; tập trung toàn lực lập trình và hiện thực hóa toàn bộ ứng dụng bao gồm tầng Backend ASP.NET Core (.NET 8 Minimal APIs), giao diện công khai cho bệnh nhân (React, Vite, Vanilla CSS) và khu vực quản trị CMS Native chuyên biệt cho nhân viên phòng khám.

## 2. Công việc chi tiết đã làm

- **Hoàn thiện đề cương chi tiết:**
  - Xác định rõ tính cấp thiết, mục tiêu nghiên cứu, phạm vi ứng dụng và phương pháp thực hiện.
  - Xây dựng kế hoạch phân bổ thời gian thực hiện qua từng tuần và lập danh mục tài liệu tham khảo chính thống (Microsoft Learn, MDN, PostgreSQL Docs).
- **Phát triển Backend ASP.NET Core (.NET 8 Minimal APIs):**
  - **Nhóm Public APIs:**
    * `GET /api/health`: Kiểm tra trạng thái sẵn sàng của dịch vụ backend và kết nối CSDL.
    * `GET /api/public/site-content`: Cung cấp nội dung toàn bộ website (thông tin giới thiệu, sứ mệnh, bảng giá, bác sĩ, đối tác, FAQ).
    * `GET /api/public/articles/{slug}`: Lấy nội dung chi tiết bài viết cẩm nang y khoa đã xuất bản.
    * `GET /api/public/booking/availability`: Thuật toán tính toán khung giờ còn trống trong ngày dựa trên cấu hình ca làm việc, ngày nghỉ và loại trừ các ca đã có người đặt.
    * `POST /api/public/appointments`: Tiếp nhận yêu cầu đặt lịch hẹn mới của bệnh nhân; tích hợp Fixed-Window Rate Limiter chống spam.
  - **Thuật toán tạo mã đặt lịch chuẩn hóa:**
    * Phát sinh mã lịch hẹn ngẫu nhiên 14 ký tự có tính nhận diện cao dạng `ST-XXXX-XXXX` giúp bệnh nhân dễ dàng tra cứu và nhân viên lễ tân dễ đối soát.
  - **Nhóm Admin APIs (CMS Native):**
    * `POST /api/admin/auth/login`: Xác thực tài khoản với mật khẩu băm PBKDF2-SHA512, cấp phát cookie bảo mật `HttpOnly`.
    * `GET /api/admin/request-token`: Cấp phát token CSRF bảo vệ phiên làm việc.
    * `GET` & `PUT /api/admin/content`: Đọc và cập nhật nội dung website với cơ chế Optimistic Concurrency Control.
    * `GET`, `POST`, `DELETE /api/admin/media`: Upload, tối ưu và quản lý thư viện hình ảnh phòng khám.
    * `GET`, `PATCH /api/admin/appointments`: Điều phối, cập nhật trạng thái lịch hẹn (`pending` ➔ `confirmed` / `cancelled`) và ghi chú nội bộ.
    * Ghi vết toàn bộ hành vi quản trị vào bảng `nhat_ky_he_thong`.
- **Phát triển Frontend (React, Vite, Vanilla CSS):**
  - **Giao diện công khai (Website phòng khám):**
    * Trải nghiệm Intro cinematic mở đầu ấn tượng thể hiện tính chuyên nghiệp và nhân văn của phòng khám tâm thần – tâm lý.
    * Thiết kế giao diện trang chủ theo phong cách hiện đại với tông màu be - nâu ấm áp: Hero banner, Giá trị cốt lõi, Nhu cầu hỗ trợ, Dịch vụ thăm khám, Lý do chọn phòng khám, Quy trình khám bệnh, Đội ngũ bác sĩ, Đối tác, Câu hỏi thường gặp (Accordion FAQ), Chân trang pháp lý.
    * Xây dựng trang đọc cẩm nang y tế `ArticlePage` và trang nội dung `PublicPage`.
  - **Biểu mẫu đặt lịch khám trực tuyến 6 bước:**
    * *Bước 1 - Thông tin cơ bản:* Họ tên, ngày sinh, giới tính, địa chỉ, số điện thoại liên hệ.
    * *Bước 2 - Vấn đề lâm sàng:* Mô tả triệu chứng, khó khăn tâm lý đang gặp phải, mong đợi khi đi khám.
    * *Bước 3 - Sàng lọc an toàn:* Bộ câu hỏi trắc nghiệm an toàn (ý nghĩ tự hại, mức độ nguy cơ, ảo giác, tiền sử điều trị).
    * *Bước 4 - Nhu cầu hỗ trợ:* Lựa chọn loại hình khám (khám tâm thần hoặc tham vấn tâm lý), hình thức (trực tiếp hoặc online), chuyên gia mong muốn.
    * *Bước 5 - Chọn thời gian khám:* Giao diện chọn ngày và tự động hiển thị các khung giờ khả dụng thực tế.
    * *Bước 6 - Xác nhận lịch hẹn:* Đối soát lại toàn bộ thông tin và nhận mã đặt lịch hẹn thực tế.
  - **Bàn làm việc Quản trị viên (CMS Native tại `/admin`):**
    * Màn hình tổng quan (Dashboard) hiển thị lịch hẹn cần xử lý theo ngày, tuần, tháng.
    * Modal xem chi tiết hồ sơ bệnh nhân, hiển thị cờ cảnh báo rủi ro an toàn (Risk Flag) để ưu tiên xử lý trường hợp khẩn cấp, lưu ghi chú lâm sàng nội bộ.
    * Trình biên tập nội dung website dạng trực quan, cập nhật thông tin và danh mục dịch vụ theo thời gian thực.
    * Trình quản lý tài nguyên media cho phép tải ảnh lên phòng khám và sao chép đường dẫn sử dụng.

## 3. Kết quả đạt được

- Hoàn thành 100% các chức năng cốt lõi đã đề ra trong đề tài.
- Backend .NET 8 và Frontend React kết nối đồng bộ, mượt mà thông qua cơ chế reverse proxy của Vite dev server.
- Hệ thống hoạt động trơn tru trên môi trường phát triển cục bộ, không xuất hiện lỗi xung đột dữ liệu hay lỗi bảo mật.

## 4. Khó khăn & Giải pháp kỹ thuật

- **Khó khăn:** Tại Bước 3 của biểu mẫu đặt lịch, các câu hỏi sàng lọc an toàn (ý nghĩ tự hại, ảo giác) là dữ liệu y tế rất nhạy cảm. Cần có giải pháp để nhân viên y tế nhận diện ngay trường hợp khẩn cấp mà không làm gián đoạn luồng đặt lịch bình thường của bệnh nhân.
- **Giải pháp:** Thiết lập trường `can_uu_tien_xem_xet` (boolean) trong CSDL. Khi bệnh nhân phản hồi có ý nghĩ tự hại hoặc ảo giác, hệ thống tự động gắn nhãn "Cần ưu tiên xem xét" với cảnh báo màu đỏ nổi bật trên bàn điều phối CMS để nhân viên phòng khám chủ động liên hệ hỗ trợ ngay lập tức.

## 5. Kế hoạch tuần tới

- Kiểm thử tích hợp toàn diện luồng người dùng và luồng quản trị trên các môi trường.
- Đánh giá hiệu năng và tính tương thích trên các thiết bị di động (Responsive).
- Viết và hoàn thiện báo cáo tốt nghiệp đề tài theo đúng biểu mẫu học thuật.