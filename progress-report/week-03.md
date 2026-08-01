<!-- Báo cáo tuần 3: Thiết kế hệ thống -->
# Báo cáo tiến độ - Tuần 3

- **Đề tài:** Xây dựng website đặt lịch hẹn khám bệnh ngoài giờ (Phòng khám Sơn Tâm)
- **Họ tên sinh viên:** Phan Văn Ân  
- **MSSV:** 170123231  
- **Lớp:** DX23TT10  
- **Giảng viên hướng dẫn:** TS. Nguyễn Nhứt Lam  
- **Thời gian thực hiện:** Tuần 3 (từ ngày 26/07/2026 đến ngày 02/08/2026)  
- **Loại công việc:** Phát triển (Phân tích & Thiết kế)  

---

## 1. Mục tiêu tuần

Khảo sát và phân tích bài toán thực tế của phòng khám tâm thần – tâm lý Sơn Tâm tại TP.HCM; xây dựng biểu đồ Use Case, mô hình cơ sở dữ liệu quan hệ (ERD) gồm 8 bảng PostgreSQL, thiết kế kiến trúc hệ thống tổng thể và phân bổ cấu trúc thư mục mã nguồn.

## 2. Công việc chi tiết đã làm

- **Khảo sát & Phân tích yêu cầu bài toán:**
  - Khảo sát thực tế quy trình tiếp nhận khám ngoài giờ (buổi tối và cuối tuần) dành cho đối tượng bệnh nhân bận rộn trong giờ hành chính.
  - Phân tích 2 phân hệ người dùng chính:
    * *Bệnh nhân / Khách hàng:* Tìm hiểu thông tin y khoa, danh mục dịch vụ, bảng giá, thực hiện đặt lịch khám qua biểu mẫu nhiều bước mà không bắt buộc tạo tài khoản; trả lời câu hỏi sàng lọc an toàn.
    * *Ban quản trị (CMS Native):* Quản lý danh sách lịch hẹn, phê duyệt hoặc từ chối lịch hẹn, cấu hình khung giờ làm việc theo ngày, biên tập nội dung website và quản lý bài viết y khoa.
- **Xây dựng biểu đồ luồng nghiệp vụ & Lược đồ Use Case:**
  - Thiết kế quy trình đặt lịch chuẩn 6 bước: Thông tin cơ bản ➔ Vấn đề lâm sàng ➔ Sàng lọc an toàn ➔ Chọn dịch vụ & Chuyên gia ➔ Chọn khung giờ trống theo thời gian thực ➔ Xác nhận & Nhận mã đặt lịch.
  - Thiết kế luồng xử lý của quản trị viên: Xem lịch tổng quan, mở chi tiết hồ sơ bệnh nhân, cập nhật trạng thái lịch hẹn và lưu ghi chú nội bộ.
- **Thiết kế mô hình cơ sở dữ liệu (ERD) trên PostgreSQL:**
  Thiết kế chuẩn hóa 8 bảng native đảm bảo toàn vẹn dữ liệu:
  1. `nguoi_dung`: Quản lý tài khoản quản trị (email, mật khẩu băm PBKDF2-SHA512, vai trò admin/editor, trạng thái hoạt động).
  2. `noi_dung_website`: Lưu toàn bộ nội dung trang tĩnh dạng JSONB, có cột `phien_ban` phục vụ kiểm soát xung đột ghi đè.
  3. `bai_viet`: Quản lý bài viết cẩm nang sức khỏe tinh thần (slug duy nhất, tiêu đề, tóm tắt, ảnh bìa, dữ liệu JSONB, trạng thái nháp/xuất bản).
  4. `tai_nguyen_hinh_anh`: Quản lý thư viện ảnh (tên gốc, định dạng tệp, dung lượng byte, alt text, khóa lưu trữ).
  5. `nhat_ky_he_thong`: Ghi vết kiểm toán (Audit Log) mọi hành vi thêm/sửa/xóa nhạy cảm của quản trị viên.
  6. `cau_hinh_lich_hen`: Cấu hình số ngày mở lịch (mặc định 30 ngày) và số giờ báo trước tối thiểu (mặc định 4 giờ).
  7. `quy_tac_lich_hen`: Thiết lập các ca khám theo ngày trong tuần (thời lượng mỗi ca, trạng thái hoạt động).
  8. `lich_hen_kham`: Lưu trữ toàn bộ thông tin đăng ký khám của bệnh nhân, kết quả sàng lọc rủi ro, mã hẹn độc nhất và trạng thái phê duyệt.
- **Thiết kế cơ chế chống trùng lịch khám:**
  - Thiết lập chỉ mục duy nhất có điều kiện (Partial Unique Index) trên bảng `lich_hen_kham`:
    `CREATE UNIQUE INDEX lich_hen_kham_khung_gio_hieu_luc_uniq ON lich_hen_kham (khoa_khung_gio) WHERE trang_thai IN ('pending', 'confirmed');`
    đảm bảo không thể xảy ra hiện tượng đặt trùng một khung giờ cho 2 bệnh nhân khác nhau.
- **Thiết kế kiến trúc hệ thống & cấu trúc mã nguồn:**
  - Mô hình Hybrid: Frontend (React, Vite, Vanilla CSS) chạy độc lập và giao tiếp với Backend (.NET 8 Minimal APIs) qua RESTful API có Vite Reverse Proxy trung gian.
  - Phân bổ thư mục dự án trực quan:
    * `source/backend/`: Toàn bộ mã nguồn máy chủ C# ASP.NET Core (.NET 8).
    * `source/frontend/`: Giao diện người dùng React + Vite.
    * `source/database/`: Chứa file script CSDL hoàn chỉnh `sontam_native.sql`.
    * `source/scripts/`: Script khởi chạy tự động `dev.mjs`.

## 3. Kết quả đạt được

- Hoàn thiện sơ đồ mô tả bài toán, biểu đồ Use Case và sơ đồ kiến trúc hệ thống đưa vào báo cáo đồ án.
- Hoàn thiện file script CSDL `NativeSchema.cs` và file SQL độc lập `source/database/sontam_native.sql` với cấu trúc 8 bảng và dữ liệu seed mẫu đầy đủ.
- Thiết lập xong bộ khung thư mục `backend/` và `frontend/` sạch sẽ, sẵn sàng bước vào giai đoạn lập trình chức năng.

## 4. Khó khăn & Giải pháp kỹ thuật

- **Khó khăn:** Thiết kế cấu trúc lưu trữ nội dung website sao cho người quản trị có thể tùy biến linh hoạt văn bản, hình ảnh của từng khối trên trang mà không phải tạo ra quá nhiều bảng CSDL nhỏ lẻ, đồng thời tránh việc hai quản trị viên cùng sửa một lúc làm mất dữ liệu của nhau.
- **Giải pháp:** Sử dụng kiểu dữ liệu `JSONB` của PostgreSQL để lưu cấu trúc nội dung phong phú và áp dụng cơ chế kiểm soát đồng thời lạc quan (Optimistic Concurrency Control) dựa vào số phiên bản `phien_ban`. Khi cập nhật, backend kiểm tra nếu `phien_ban` gửi lên không khớp với CSDL thì từ chối (HTTP 409 Conflict) và yêu cầu tải lại dữ liệu mới nhất.

## 5. Kế hoạch tuần tới

- Hoàn thiện đề cương chi tiết của đồ án tốt nghiệp.
- Lập trình toàn bộ các API Backend (.NET 8).
- Lập trình giao diện Frontend công khai và CMS Native quản trị phòng khám.