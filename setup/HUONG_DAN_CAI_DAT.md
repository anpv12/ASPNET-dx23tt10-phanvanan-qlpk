# 📦 Hướng Dẫn Cài Đặt Ứng Dụng

> Dành cho người chưa từng cài đặt dự án này. Làm đúng từng bước là chạy được.

---

## 🖥️ Yêu cầu máy tính

| Phần mềm | Phiên bản tối thiểu | Ghi chú |
|---|---|---|
| .NET SDK | 8.0 trở lên | Dùng để biên dịch và chạy Backend CMS |
| Node.js & npm | Node 20+ (npm 10+) | Dùng để chạy Frontend & kịch bản điều phối |
| PostgreSQL | 14 trở lên | Hệ quản trị cơ sở dữ liệu |
| Trình duyệt | Chrome / Firefox / Edge | Dùng để truy cập Website và bàn làm việc CMS |

---

## Bước 1 — Cài đặt môi trường cần thiết

### 1. Cài đặt .NET SDK 8.0+
1. Truy cập **https://dotnet.microsoft.com/download/dotnet/8.0**
2. Tải bản cài đặt **.NET SDK** phù hợp với hệ điều hành (Windows, macOS hoặc Linux) và tiến hành cài đặt.
3. Mở Terminal / Command Prompt kiểm tra:
   ```bash
   dotnet --version
   ```
   *(Kết quả hiển thị `8.0.xxx` là đạt yêu cầu)*

### 2. Cài đặt Node.js 20+
1. Truy cập **https://nodejs.org/** tải bản **LTS** (khuyên dùng bản 20 trở lên).
2. Cài đặt theo hướng dẫn mặc định.
3. Kiểm tra trên Terminal:
   ```bash
   node --version
   npm --version
   ```

### 3. Cài đặt PostgreSQL
1. Truy cập **https://www.postgresql.org/download/** tải bản cài đặt PostgreSQL.
2. Trong quá trình cài đặt:
   - **Mật khẩu (Password)** tài khoản `postgres`: Đặt là `123456`
   - **Cổng (Port)**: Giữ mặc định `5432`
3. Sau khi cài xong, dịch vụ PostgreSQL sẽ tự động chạy nền.

---

## Bước 2 — Chuẩn bị Cơ sở dữ liệu

Tạo database có tên là `sontam_native` trong PostgreSQL bằng một trong hai cách sau:

### Cách A — Sử dụng dòng lệnh (Terminal / Command Prompt)
```bash
createdb -U postgres -h localhost -p 5432 sontam_native
```
*(Nhập mật khẩu `123456` khi được yêu cầu)*

### Cách B — Sử dụng giao diện pgAdmin hoặc SQL Shell (psql)
Mở **pgAdmin** hoặc chạy lệnh SQL:
```sql
CREATE DATABASE sontam_native;
```

> 💾 **Nạp sẵn dữ liệu từ file SQL đính kèm:** Dự án đã xuất sẵn toàn bộ cơ sở dữ liệu và dữ liệu mẫu tại file `source/database/sontam_native.sql`. Bạn có thể nạp nhanh bằng lệnh:
> ```bash
> psql -U postgres -h localhost -p 5432 -d sontam_native -f database/sontam_native.sql
> ```
> *(Nếu không chạy lệnh nạp trên, khi khởi động Backend lần đầu, hệ thống cũng sẽ **tự động khởi tạo toàn bộ 8 bảng dữ liệu** và nạp dữ liệu mẫu ban đầu).*

---

## Bước 3 — Tải mã nguồn về máy

Mở Terminal và clone mã nguồn từ kho lưu trữ Git:

```bash
git clone https://github.com/anpv12/ASPNET-dx23tt10-phanvanan-qlpk.git
cd ASPNET-dx23tt10-phanvanan-qlpk/source
```

*(Hoặc nếu bạn nhận file nén `.zip`, hãy giải nén và mở Terminal tại thư mục `source/` của dự án)*

---

## Bước 4 — Cài đặt thư viện Frontend

Tại thư mục `source/`, chạy lệnh cài đặt toàn bộ gói phụ thuộc cho giao diện:

```bash
npm --prefix frontend install
```

> ⏳ Chờ vài giây để npm hoàn tất việc tải các thư viện cần thiết.

---

## Bước 5 — Cấu hình chuỗi kết nối Backend (.NET User Secrets)

Hệ thống quản lý thông tin kết nối và mật khẩu quản trị qua công cụ an toàn **User Secrets** của .NET (không lưu mật khẩu thô trong mã nguồn). 

Tại thư mục `source/`, chạy 2 lệnh sau:

```bash
# 1. Cấu hình kết nối PostgreSQL
dotnet user-secrets set "ConnectionStrings:SontamDb" "Host=localhost;Port=5432;Database=sontam_native;Username=postgres;Password=123456;SSL Mode=Disable" --project backend/Sontam.Cms.csproj

# 2. Cấu hình mật khẩu khởi tạo cho tài khoản Quản trị viên
dotnet user-secrets set "NativeAdmin:InitialPassword" "Admin@Sontam2026!" --project backend/Sontam.Cms.csproj
```

---

## Bước 6 — Khởi động ứng dụng

Tại thư mục `source/`, khởi động toàn bộ hệ thống bằng lệnh duy nhất:

```bash
npm run dev
```

Lệnh này sẽ tự động khởi chạy:
1. **Backend .NET 8:** Chạy tại cổng nội bộ `http://127.0.0.1:1337`, tự động đồng bộ cấu trúc bảng vào database `sontam_native`.
2. **Frontend React & Vite:** Chạy tại địa chỉ `http://localhost:5173` và tự động kết nối (reverse proxy) đến Backend.

---

## Bước 7 — Mở ứng dụng trên trình duyệt

Mở trình duyệt (Chrome / Edge / Firefox) và truy cập:

- 🏥 **Website công khai & Đặt lịch khám:**
  ```
  http://localhost:5173
  ```
- 🛠️ **Bàn làm việc Quản trị viên (CMS):**
  ```
  http://localhost:5173/admin
  ```

---

## 🔑 Tài khoản đăng nhập CMS mặc định

| Thông tin | Giá trị mặc định | Ghi chú |
|---|---|---|
| **Email** | `admin@sontam.local` | Tài khoản quản trị tối cao của hệ thống |
| **Mật khẩu** | `Admin@Sontam2026!` | Đã thiết lập ở Bước 5 qua .NET User Secrets |

---

## 📁 Cấu trúc thư mục chính của dự án

```
source/
├── backend/                # Mã nguồn Backend (.NET 8 Minimal APIs)
│   ├── Contracts/          # DTOs, API Envelopes và Models dữ liệu
│   ├── Database/           # Cấu trúc schema 8 bảng PostgreSQL tự động
│   ├── Endpoints/          # Định nghĩa API (Đặt lịch, Nội dung, Quản trị)
│   ├── Services/           # Logic nghiệp vụ khám bệnh, media, audit log
│   ├── Seed/               # Dữ liệu mẫu khởi tạo cho hệ thống
│   └── Program.cs          # Điểm khởi chạy máy chủ Backend (.NET)
│
├── frontend/               # Mã nguồn Frontend Giao diện người dùng (React + Vite)
│   ├── public/             # Tài nguyên tĩnh (favicon, icons, robots)
│   ├── src/
│   │   ├── pages/          # Các trang công khai (Trang chủ, Dịch vụ, Đặt lịch...)
│   │   ├── components/     # UI Components dùng chung
│   │   └── admin/          # Giao diện bàn làm việc Quản trị viên CMS
│   └── package.json        # Danh sách thư viện giao diện
│
├── database/               # File kịch bản cơ sở dữ liệu (sontam_native.sql)
├── scripts/                # Kịch bản khởi chạy hệ thống (dev.mjs)
├── setup/                  # Tài liệu hướng dẫn cài đặt dự án
└── package.json            # File điều phối khởi chạy toàn bộ hệ thống
```
