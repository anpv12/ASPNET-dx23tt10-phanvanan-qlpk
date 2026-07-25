<!-- Báo cáo tuần 2: Tìm hiểu ngôn ngữ ASP.NET -->
# Báo cáo tiến độ - Tuần 2

- **Đề tài:** Xây dựng website đặt lịch hẹn khám bệnh ngoài giờ (Phòng khám Sơn Tâm)
- **Họ tên sinh viên:** Phan Văn Ân  
- **MSSV:** 170123231  
- **Lớp:** DX23TT10  
- **Giảng viên hướng dẫn:** TS. Nguyễn Nhứt Lam  
- **Thời gian thực hiện:** Tuần 2 (từ ngày 20/07/2026 đến ngày 26/07/2026)  
- **Loại công việc:** Nghiên cứu, chuẩn bị  

---

## 1. Mục tiêu tuần

Nghiên cứu kiến trúc backend web với framework ASP.NET Core trên .NET 8, làm chủ mô hình Minimal APIs hiệu năng cao, cơ chế Dependency Injection, Middleware pipeline và xây dựng nền tảng bảo mật vững chắc (Cookie Authentication, chống tấn công CSRF và giới hạn tần suất request).

## 2. Công việc chi tiết đã làm

- **Khảo sát kiến trúc ASP.NET Core & Middleware Pipeline:**
  - Nghiên cứu chu trình xử lý HTTP Request: `WebApplicationBuilder` ➔ Cấu hình Service Collection ➔ Xây dựng `WebApplication` ➔ Đi qua chuỗi Middleware pipeline (CORS, Authentication, Authorization, Rate Limiter, Routing, Endpoints).
  - Nắm rõ thứ tự sắp xếp middleware để đảm bảo luồng kiểm tra bảo mật diễn ra trước khi request đi tới tầng xử lý nghiệp vụ.
- **Nghiên cứu mô hình Minimal APIs trong .NET 8:**
  - So sánh Minimal APIs với Controller-based API truyền thống: Minimal APIs loại bỏ overhead cấu trúc của Controller, giúp khởi động nhanh hơn và chiếm ít tài nguyên bộ nhớ hơn.
  - Tổ chức code dạng modular bằng các Extension Methods (`app.MapPublicEndpoints()`, `app.MapAdminEndpoints()`).
  - Sử dụng các phương thức ánh xạ route: `app.MapGet`, `app.MapPost`, `app.MapPut`, `app.MapPatch`, `app.MapDelete`.
  - Nghiên cứu lớp đóng gói dữ liệu phản hồi API chuẩn mực (`ApiEnvelope.Ok`, `ApiEnvelope.Error`).
- **Nghiên cứu cơ chế Dependency Injection (DI):**
  - Phân tích và lựa chọn vòng đời dịch vụ (Service Lifetimes):
    * `Singleton`: Dùng cho các service dùng chung toàn hệ thống, quản trị kết nối dữ liệu (Connection Pool) và bộ nhớ đệm cấu hình.
    * `Scoped`: Dùng cho các nghiệp vụ xử lý request độc lập như tạo lịch hẹn khám bệnh.
    * `Transient`: Dùng cho các dịch vụ tiện ích nhẹ.
- **Thiết kế giải pháp xác thực & bảo mật cho ứng dụng y tế:**
  - **Cookie Authentication:** Sử dụng scheme `CookieAuthenticationDefaults` với cấu hình cờ bảo mật nghiêm ngặt: `HttpOnly = true` (chống XSS đánh cắp phiên đăng nhập), `SameSite = SameSiteMode.Strict` (ngăn gửi cookie từ website thứ ba), `SecurePolicy`.
  - **Chống tấn công CSRF (Cross-Site Request Forgery):** Tích hợp dịch vụ `IAntiforgery`, cấp phát token bảo mật qua endpoint `/api/admin/request-token` và bắt buộc mọi thao tác chỉnh sửa quản trị phải đính kèm header `X-Sontam-Request-Token`.
  - **Giới hạn tần suất gọi API (Rate Limiting):** Cấu hình Fixed-Window Rate Limiter để chống brute-force mật khẩu quản trị và ngăn chặn spam tạo lịch hẹn giả mạo.
- **Nghiên cứu giao tiếp cơ sở dữ liệu PostgreSQL:**
  - Tìm hiểu thư viện kết nối tốc độ cao `Npgsql` và kiến trúc `NpgsqlDataSource` quản lý Connection Pool.
  - Nghiên cứu công cụ .NET Secret Manager (`dotnet user-secrets`) để lưu trữ chuỗi kết nối cục bộ, tuyệt đối không hard-code mật khẩu DB trong mã nguồn.

## 3. Kết quả đạt được

- Dựng thành công máy chủ backend thử nghiệm chạy tại cổng nội bộ `http://127.0.0.1:1337`.
- Xây dựng thành công cơ chế xác thực đăng nhập qua cookie an toàn cho ban quản trị và bộ lọc chặn truy cập trái phép.
- Cấu hình thành công kết nối từ ứng dụng .NET tới PostgreSQL thông qua `NpgsqlDataSource`.
- Cấu hình pipeline phản hồi chuẩn JSON, không để lộ thông tin nhạy cảm của hệ thống khi phát sinh lỗi ngoại lệ (`UseExceptionHandler`).

## 4. Khó khăn & Giải pháp kỹ thuật

- **Khó khăn:** Mặc định khi chưa đăng nhập, Cookie Authentication tự động chuyển hướng HTTP 302 về trang `/Account/Login`. Điều này gây lỗi với các request gọi API dạng JSON từ client vì client mong đợi mã HTTP 401 Unauthorized thay vì mã 302 Redirect.
- **Giải pháp:** Can thiệp vào sự kiện `options.Events.OnRedirectToLogin` và `OnRedirectToAccessDenied` trong cấu hình Cookie: kiểm tra nếu đường dẫn request bắt đầu bằng `/api` thì lập tức trả về `StatusCodes.Status401Unauthorized` hoặc `StatusCodes.Status403Forbidden` kèm JSON thông báo lỗi.

## 5. Kế hoạch tuần tới

- Phân tích chi tiết quy trình khám bệnh thực tế của phòng khám Sơn Tâm.
- Thiết kế mô hình cơ sở dữ liệu quan hệ (ERD) gồm 8 bảng PostgreSQL.
- Thiết kế kiến trúc hệ thống và khung giao diện website.