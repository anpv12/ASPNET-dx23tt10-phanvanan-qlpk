<!-- Báo cáo tuần 1: Tìm hiểu ngôn ngữ C# -->
# Báo cáo tiến độ - Tuần 1

- **Đề tài:** Xây dựng website đặt lịch hẹn khám bệnh ngoài giờ (Phòng khám Sơn Tâm)
- **Họ tên sinh viên:** Phan Văn Ân  
- **MSSV:** 170123231  
- **Lớp:** DX23TT10  
- **Giảng viên hướng dẫn:** TS. Nguyễn Nhứt Lam  
- **Thời gian thực hiện:** Tuần 1 (từ ngày 12/07/2026 đến ngày 19/07/2026)  
- **Loại công việc:** Nghiên cứu, chuẩn bị  

---

## 1. Mục tiêu tuần

Nghiên cứu sâu về ngôn ngữ lập trình C# hiện đại trên nền tảng .NET 8, nắm vững các nguyên lý lập trình hướng đối tượng (OOP), cơ chế xử lý bất đồng bộ và cấu hình môi trường phát triển cục bộ chuẩn bị cho việc xây dựng phần mềm quản lý phòng khám y tế.

## 2. Công việc chi tiết đã làm

- **Tìm hiểu kiến trúc nền tảng .NET 8:**
  - Nghiên cứu cơ chế hoạt động của Common Language Runtime (CLR), Base Class Library (BCL) và kiến trúc đa nền tảng (Cross-platform) hỗ trợ macOS, Linux và Windows.
  - So sánh sự cải tiến vượt bậc về hiệu năng giữa .NET Framework truyền thống và các phiên bản .NET Core / .NET 8 hiện đại.
- **Nghiên cứu cú pháp C# hiện đại:**
  - Khảo sát các tính năng mới: Top-level statements, Primary Constructors cho class/struct, Pattern Matching nâng cao, Switch Expressions.
  - Sử dụng Records (`record`, `record struct`) cho các đối tượng truyền nhận dữ liệu bất biến (DTOs).
  - Tìm hiểu cơ chế quản lý an toàn con trỏ rỗng (Nullable Reference Types) giúp hạn chế tối đa lỗi `NullReferenceException`.
- **Lập trình bất đồng bộ (Asynchronous Programming):**
  - Nghiên cứu chuyên sâu mô hình Task-based Asynchronous Pattern (TAP) với từ khóa `async` và `await`.
  - Phân biệt giữa `Task` và `ValueTask` trong việc tối ưu hóa cấp phát bộ nhớ đối với các tác vụ I/O thường xuyên.
  - Ứng dụng `CancellationToken` trong việc kiểm soát timeout và ngắt kết nối an toàn khi xử lý các truy vấn dài.
- **Xử lý tập dữ liệu & LINQ:**
  - Tìm hiểu Generic Collections (`List<T>`, `Dictionary<TKey, TValue>`, `HashSet<T>`).
  - Thực hành viết các biểu thức LINQ (`Where`, `Select`, `OrderBy`, `GroupBy`, `FirstOrDefault`) để truy vấn và biến đổi dữ liệu trên bộ nhớ.
- **Quản lý tài nguyên và dọn dẹp bộ nhớ:**
  - Cơ chế Garbage Collection (GC) của CLR.
  - Sử dụng giao diện `IDisposable`, `IAsyncDisposable` kết hợp câu lệnh `using` / `await using` để tự động giải phóng kết nối cơ sở dữ liệu và tài nguyên tệp.
- **Thiết lập môi trường phát triển:**
  - Cài đặt .NET SDK 8.0 trên macOS, kiểm tra hoạt động của CLI qua lệnh `dotnet --version`.
  - Cấu hình Visual Studio Code với bộ extension C# Dev Kit và cấu hình trình định dạng code theo chuẩn C# conventions.

## 3. Kết quả đạt được

- Nắm vững cú pháp C# hiện đại và viết thành công các module console thực nghiệm:
  - Thử nghiệm mô hình đa luồng và xử lý bất đồng bộ non-blocking I/O.
  - Thử nghiệm thao tác serialize/deserialize dữ liệu định dạng JSON bằng thư viện `System.Text.Json`.
  - Thử nghiệm xử lý thuật toán lọc danh sách bác sĩ, chuyên khoa và sắp xếp lịch khám bằng LINQ.
- Môi trường phát triển .NET 8 hoạt động ổn định, sẵn sàng chuyển sang nghiên cứu framework web.

## 4. Khó khăn & Giải pháp kỹ thuật

- **Khó khăn:** Cơ chế hoạt động của `CancellationToken` và việc lan truyền token qua chuỗi hàm bất đồng bộ lúc đầu còn bỡ ngỡ, dễ bỏ sót việc truyền token vào các phương thức I/O.
- **Giải pháp:** Tham khảo kỹ tài liệu chính thống *Microsoft Learn: Asynchronous programming with async and await*, tạo các bài tập nhỏ mô phỏng tình huống người dùng hủy request để quan sát ngoại lệ `OperationCanceledException`.

## 5. Kế hoạch tuần tới

- Nghiên cứu nền tảng ASP.NET Core (.NET 8 Minimal APIs).
- Tìm hiểu cơ chế Dependency Injection (DI) và Middleware pipeline.
- Nghiên cứu giải pháp bảo mật Cookie Authentication và Antiforgery Token.