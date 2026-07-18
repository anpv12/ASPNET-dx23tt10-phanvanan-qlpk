# 🏥 Hệ Thống Website & Đặt Lịch Khám Phòng Khám Sơn Tâm

> **Môn học:** ĐỒ ÁN THỰC TẬP CHUYÊN NGÀNH  
> **Sinh viên:** Phan Văn Ân  
> **MSSV:** 170123231  
> **Lớp:** DX23TT10  
> **Giảng viên hướng dẫn:** TS. Nguyễn Nhứt Lam  

---

## 📋 Giới thiệu dự án

Hệ thống Website và Đặt lịch khám trực tuyến cho **Phòng khám Sơn Tâm** cung cấp trải nghiệm hiện đại, mượt mà cho bệnh nhân tra cứu thông tin y khoa, bác sĩ, bảng giá dịch vụ và đặt lịch khám theo khung giờ thực tế. Đồng thời, hệ thống tích hợp CMS Native chuyên biệt cho đội ngũ quản trị phòng khám để phê duyệt lịch hẹn, quản lý bài viết y khoa, cập nhật nội dung và tài nguyên đa phương tiện với độ toàn vẹn dữ liệu cao.

---

## ⚙️ Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Frontend | React, Vite, Vanilla CSS, DOMPurify |
| Backend | .NET 8 (ASP.NET Core Minimal APIs) |
| Cơ sở dữ liệu | PostgreSQL (Npgsql) |
| Xác thực & Bảo mật | Cookie Authentication, Antiforgery Token, Fixed-Window Rate Limiter |

---

## 🗂️ Cấu trúc dự án

```
.
├── source/
│   ├── backend/                # Mã nguồn Backend (.NET 8 Minimal APIs)
│   │   ├── Contracts/          # DTOs, API Envelopes và Models dữ liệu
│   │   ├── Database/           # Schema migration và kết nối PostgreSQL
│   │   ├── Endpoints/          # Định nghĩa API (PublicEndpoints, AdminEndpoints)
│   │   ├── Services/           # Nghiệp vụ đặt lịch hẹn, quản trị media, audit logs
│   │   ├── Seed/               # Dữ liệu khởi tạo ban đầu cho hệ thống
│   │   ├── Dockerfile          # Cấu hình containerization cho Backend
│   │   └── Program.cs          # Điểm khởi chạy máy chủ backend (Port nội bộ: 1337)
│   │
│   ├── frontend/               # Mã nguồn Frontend Giao diện người dùng (React + Vite)
│   │   ├── public/             # Tài nguyên tĩnh (favicon, icons, robots)
│   │   ├── src/
│   │   │   ├── pages/          # Trang công khai (Home, Dịch vụ, Giới thiệu, v.v.)
│   │   │   ├── components/     # Các UI components tái sử dụng
│   │   │   └── admin/          # Giao diện bàn làm việc Quản trị viên CMS
│   │   └── package.json        # Thư viện và kịch bản chạy Frontend
│   │
│   ├── database/               # Kịch bản cơ sở dữ liệu PostgreSQL (sontam_native.sql)
│   ├── scripts/                # Kịch bản khởi chạy hệ thống (dev.mjs)
│   └── package.json            # Điều phối toàn bộ vòng đời ứng dụng (Root scripts)
│
├── setup/                      # Tài liệu hướng dẫn cài đặt chi tiết
│   └── HUONG_DAN_CAI_DAT.md
│
├── progress-report/            # Báo cáo tiến độ tuần thực tập
└── README.md                   # Tài liệu tổng quan dự án
```

---

## 🚀 Hướng dẫn chạy dự án

Chi tiết từng bước cài đặt cho người mới bắt đầu xem tại: [setup/HUONG_DAN_CAI_DAT.md](setup/HUONG_DAN_CAI_DAT.md).

### Yêu cầu hệ thống

- .NET SDK 8.0 trở lên
- Node.js 20+ và npm
- PostgreSQL đang hoạt động (Local port 5432, password mặc định `123456`)
- Trình duyệt web hiện đại (Google Chrome, Firefox, Microsoft Edge)

### Bước 1 — Cài đặt thư viện Frontend

```bash
cd source
npm --prefix frontend install
```

### Bước 2 — Cấu hình User Secrets cho Backend

Thiết lập chuỗi kết nối cơ sở dữ liệu và mật khẩu khởi tạo quản trị viên an toàn qua .NET Secret Manager:

```bash
dotnet user-secrets set "ConnectionStrings:SontamDb" "Host=localhost;Port=5432;Database=sontam_native;Username=postgres;Password=123456;SSL Mode=Disable" --project backend/Sontam.Cms.csproj
dotnet user-secrets set "NativeAdmin:InitialPassword" "Admin@Sontam2026!" --project backend/Sontam.Cms.csproj
```

### Bước 3 — Khởi động hệ thống phát triển (Development)

Chạy kịch bản khởi động tích hợp tại thư mục `source/`:

```bash
npm run dev
```

- **Frontend & Proxy:** Truy cập tại `http://localhost:5173`
  - Website phòng khám: `http://localhost:5173/`
  - Bảng điều khiển CMS: `http://localhost:5173/admin`
- **Backend .NET:** Chạy ngầm tại cổng nội bộ `http://localhost:1337` (được Vite reverse proxy trực tiếp, không mở port trực tiếp ra ngoài).

---

## 📌 Các chức năng đã thực hiện

### 👤 Bệnh nhân & Người dùng công khai
- [x] **Trang chủ & Giới thiệu:** Trải nghiệm cinematic giới thiệu sứ mệnh y khoa, đội ngũ bác sĩ chuyên khoa
- [x] **Xem danh mục dịch vụ:** Bảng giá minh bạch, thông tin chi tiết từng gói khám chuyên sâu
- [x] **Đặt lịch khám trực tuyến:** Chọn ngày, khung giờ khám còn trống theo thời gian thực (Real-time Availability)
- [x] **Xác thực thông tin:** Kiểm tra thông tin bệnh nhân, số điện thoại, ghi chú triệu chứng và nhận mã hẹn
- [x] **Tra cứu kiến thức y khoa:** Đọc các bài viết, cẩm nang sức khỏe được biên soạn chính thống

### 🛠️ Quản trị viên phòng khám (CMS Native)
- [x] **Bàn điều hành lịch hẹn:** Xem, xác nhận, dời lịch hoặc hủy lịch hẹn của bệnh nhân
- [x] **Cấu hình quy tắc đặt lịch:** Tùy biến khung giờ làm việc, giới hạn số ca khám tối đa theo ngày/giờ
- [x] **Biên tập nội dung Website:** Trình soạn thảo quản lý nội dung dạng JSONB với cơ chế chống ghi đè (Optimistic Concurrency / Revision Control)
- [x] **Quản lý bài viết y khoa:** Quản lý vòng đời bài viết (Bản nháp -> Đã xuất bản), tối ưu slug và SEO
- [x] **Quản lý thư viện hình ảnh:** Tải lên, tối ưu và lưu trữ tài nguyên đa phương tiện
- [x] **Nhật ký kiểm toán (Audit Logs):** Ghi nhận chi tiết mọi hành vi cập nhật dữ liệu nhạy cảm

---

## 🗃️ Cơ sở dữ liệu

Hệ thống sử dụng **PostgreSQL** với 8 bảng native đảm bảo tính toàn vẹn và tối ưu hiệu năng:

| Bảng | Mô tả |
|---|---|
| `nguoi_dung` | Tài khoản và phân quyền quản trị viên |
| `noi_dung_website` | Nội dung các trang web tĩnh (JSONB có cơ chế kiểm soát revision) |
| `bai_viet` | Quản lý bài viết y tế, tin tức sức khỏe, trạng thái xuất bản |
| `tai_nguyen_hinh_anh` | Quản lý metadata hình ảnh y tế, chứng chỉ, banners |
| `nhat_ky_he_thong` | Ghi vết kiểm toán (Audit log) các thao tác quản trị |
| `cau_hinh_lich_hen` | Cài đặt hạn mức tiếp nhận bệnh nhân, thời lượng ca khám |
| `quy_tac_lich_hen` | Các ngoại lệ ngày nghỉ lễ, lịch trực bác sĩ |
| `lich_hen_kham` | Chi tiết đăng ký khám bệnh của bệnh nhân và trạng thái phê duyệt |

---

## 📡 API Endpoints chính

### Public API (Bệnh nhân)
| Method | Endpoint | Mô tả |
|---|---|---|
| GET | `/api/health` | Kiểm tra trạng thái máy chủ backend |
| GET | `/api/public/site-content` | Lấy nội dung toàn bộ website |
| GET | `/api/public/pages/{slug}` | Lấy chi tiết trang tĩnh theo slug |
| GET | `/api/public/articles/{slug}` | Xem chi tiết bài viết y khoa |
| GET | `/api/public/booking/availability` | Lấy danh sách khung giờ khám còn trống |
| POST | `/api/public/appointments` | Đăng ký lịch hẹn khám mới (Kèm Rate Limit) |

### Admin API (Quản trị CMS)
| Method | Endpoint | Mô tả |
|---|---|---|
| POST | `/api/admin/auth/login` | Đăng nhập tài khoản quản trị |
| POST | `/api/admin/auth/logout` | Đăng xuất phiên làm việc |
| GET | `/api/admin/session` | Kiểm tra thông tin phiên đăng nhập hiện tại |
| GET | `/api/admin/request-token` | Cấp phát mã bảo mật chống tấn công CSRF |
| GET / PUT | `/api/admin/content` | Đọc và cập nhật nội dung website (Kèm Revision check) |
| GET / POST | `/api/admin/media` | Quản lý thư viện hình ảnh phòng khám |
| GET / PUT | `/api/admin/appointments` | Quản lý, điều phối trạng thái lịch hẹn khám |

---

## 📅 Lịch sử phát triển

| Thời gian | Nội dung |
|---|---|
| Tuần 1–2 | Khảo sát quy trình tiếp nhận phòng khám, phân tích yêu cầu, thiết kế CSDL 8 bảng PostgreSQL |
| Tuần 3–4 | Xây dựng Backend .NET 8 (Minimal APIs), bảo mật Cookie Auth, Antiforgery, Rate Limiter |
| Tuần 5–6 | Xây dựng giao diện Frontend công khai với React & Vite, trải nghiệm giới thiệu phòng khám |
| Tuần 7–8 | Phát triển tính năng đặt lịch khám trực tuyến theo khung giờ khả dụng thực tế |
| Tuần 9–10 | Hoàn thiện phân hệ quản trị CMS Native (quản lý lịch hẹn, bài viết, kiểm soát phiên bản) |
| Tuần 11–12 | Tối ưu hóa trải nghiệm người dùng, hoàn thiện giao diện và báo cáo thực tập |

---

## 👨‍💻 Tác giả

| Thông tin | Chi tiết |
|---|---|
| Họ tên | Phan Văn Ân |
| MSSV | 170123231 |
| Lớp | DX23TT10 |
| Email | anpv090398@sv-onuni.edu.vn |
| GitHub | [anpv12](https://github.com/anpv12) |