<!-- Báo cáo tuần 5: Hoàn thiện báo cáo đề tài -->
# Báo cáo tiến độ - Tuần 5

- **Đề tài:** Xây dựng website đặt lịch hẹn khám bệnh ngoài giờ (Phòng khám Sơn Tâm)
- **Họ tên sinh viên:** Phan Văn Ân  
- **MSSV:** 170123231  
- **Lớp:** DX23TT10  
- **Giảng viên hướng dẫn:** TS. Nguyễn Nhứt Lam  
- **Thời gian thực hiện:** Tuần 5 (từ ngày 31/08/2026 đến ngày 04/09/2026)  
- **Loại công việc:** Hoàn thiện báo cáo đề tài, nghiệm thu  

---

## 1. Mục tiêu tuần

Tiến hành kiểm thử tích hợp toàn diện hệ thống, đánh giá độ ổn định và hiệu năng; tổng hợp số liệu thực nghiệm, lập bảng so sánh kết quả đạt được so với mục tiêu; chụp ảnh minh họa các màn hình chức năng thực tế; hoàn thiện toàn bộ báo cáo tốt nghiệp bằng văn bản theo đúng quy chuẩn học thuật của nhà trường và nộp báo cáo cuối kỳ.

## 2. Công việc chi tiết đã làm

- **Kiểm thử tích hợp & Đánh giá chất lượng hệ thống:**
  - Thực nghiệm kiểm thử end-to-end luồng bệnh nhân đặt lịch hẹn trong nhiều tình huống: đặt lịch khám trực tiếp, khám online, bệnh nhân có dấu hiệu cần ưu tiên, trường hợp khung giờ đã kín lịch.
  - Thực nghiệm kiểm thử khu vực CMS Native: Đăng nhập quản trị viên, duyệt lịch hẹn, đổi giờ hẹn, hủy lịch, chỉnh sửa nội dung trang chủ, cập nhật bài viết y khoa và tải ảnh lên thư viện.
  - Kiểm tra độ bền vững của cơ chế chống ghi đè (Optimistic Concurrency Control): Mô phỏng 2 phiên quản trị viên cùng sửa một nội dung, xác nhận hệ thống chặn thành công phiên bản cũ và không làm mất dữ liệu.
  - Đánh giá giao diện Responsive trên nhiều kích thước màn hình: Màn hình máy tính (Desktop 1920x1080, 1440x900), máy tính bảng (Tablet 768px) và điện thoại thông minh (Mobile 375px - 414px). Các thành phần UI tự động co giãn, thanh điều hướng chuyển thành menu tiện dụng.
  - Đo lường thời gian phản hồi: Các API đọc dữ liệu và xử lý đặt lịch phản hồi gần như tức thì trên môi trường cục bộ (dưới 50ms).
- **Tổng hợp kết quả & Lập bảng đối soát:**
  - Tổng hợp kết quả thực hiện đề tài và lập **Bảng 3: Kết quả đạt được** trong báo cáo đồ án, đối chiếu từng chức năng yêu cầu với trạng thái hoàn thành thực tế (đạt 100% các chức năng cốt lõi).
- **Chụp ảnh minh họa & Xây dựng tư liệu báo cáo:**
  - Chụp ảnh màn hình thực tế toàn bộ hệ thống đang vận hành đưa vào báo cáo đồ án (từ Hình 5 đến Hình 25 trong file báo cáo):
    * Hình 5 - 13: Giao diện công khai (Intro, Trang chủ, Bài viết, Dịch vụ, Đội ngũ bác sĩ, Quy trình khám, Chân trang).
    * Hình 14 - 19: Luồng đặt lịch khám 6 bước và màn hình xác nhận kèm mã hẹn thực tế.
    * Hình 20 - 25: Bàn làm việc quản trị CMS (Đăng nhập, Tổng quan lịch hẹn, Chi tiết hồ sơ, Cập nhật nội dung website).
- **Biên soạn hoàn chỉnh văn bản Báo cáo Đồ án tốt nghiệp:**
  - Soạn thảo và chuẩn hóa định dạng văn bản theo quy định của khoa Công nghệ Thông tin:
    * *Trang bìa, Lời cam đoan, Lời cảm ơn, Nhận xét của giảng viên hướng dẫn & chấm thi.*
    * *Danh mục ký hiệu và các cụm từ viết tắt (Bảng 1).*
    * *Kế hoạch thực hiện đề tài qua từng tuần (Bảng 2).*
    * *Chương 1: Tổng quan (Hệ thống đặt lịch khám bệnh trực tuyến, mục tiêu, phạm vi nghiên cứu).*
    * *Chương 2: Nghiên cứu lý thuyết (Kiến trúc Web, Frontend React, Backend C# .NET 8, PostgreSQL).*
    * *Chương 3: Hiện thực hóa nghiên cứu (Mô tả bài toán, Yêu cầu chức năng, ERD 8 bảng, Use Case, Kiến trúc hệ thống).*
    * *Chương 4: Kết quả nghiên cứu (Giao diện người dùng thực tế, Bảng 3 kết quả đạt được).*
    * *Chương 5: Kết luận và hướng phát triển (Đánh giá ưu nhược điểm và 5 định hướng phát triển tương lai).*
    * *Tài liệu tham khảo chính thống.*
- **Đóng gói mã nguồn & Chuẩn bị bảo vệ:**
  - Làm sạch toàn bộ mã nguồn: Phân chia thư mục rõ ràng (`source/backend/`, `source/frontend/`, `source/database/`).
  - Xuất file cơ sở dữ liệu `sontam_native.sql` đặt trực tiếp trong `source/database/` phục vụ việc chấm đồ án.
  - Cập nhật tài liệu hướng dẫn cài đặt từng bước dễ hiểu [setup/HUONG_DAN_CAI_DAT.md](setup/HUONG_DAN_CAI_DAT.md).
  - Hoàn thiện slide thuyết trình bảo vệ đồ án `170123231_Phan Văn Ân_DX23TT10.pptx`.
  - Nộp báo cáo cuối kỳ đúng thời hạn quy định.

## 3. Kết quả đạt được

- Hoàn thành trọn vẹn tập tài liệu báo cáo đồ án tốt nghiệp chính thức [170123231_Phan_Van_An_DX23TT10_FN1.docx](170123231_Phan_Van_An_DX23TT10_FN1.docx).
- Bộ mã nguồn dự án được tổ chức khoa học, chạy ổn định, có đầy đủ database đính kèm.
- Slide thuyết trình trực quan, sẵn sàng cho buổi bảo vệ trước Hội đồng chấm đồ án.

## 4. Khó khăn & Giải pháp kỹ thuật

- **Khó khăn:** Việc định dạng văn bản khoa học, căn lề bảng biểu, sắp xếp vị trí và đánh số chú thích cho hơn 20 hình ảnh chụp màn hình trong Microsoft Word rất dễ bị nhảy dòng và sai lệch trang.
- **Giải pháp:** Sử dụng tính năng Caption và Cross-reference có hệ thống của Word, lập bảng danh mục hình tự động, kiểm tra lại toàn bộ bố cục trước khi xuất bản bản nộp cuối cùng.

## 5. Kế hoạch tiếp theo

- Rà soát lại toàn bộ kiến thức công nghệ (.NET 8, React, PostgreSQL) và nghiệp vụ phòng khám y tế.
- Tự luyện tập thuyết trình theo slide mẫu để tự tin bảo vệ đề tài trước Hội đồng đánh giá tốt nghiệp.