# Expense Tracker

Ứng dụng quản lý khoản chi với React, TypeScript, Express và PostgreSQL.
Có thể thêm, xem, sửa, xóa khoản chi, lọc theo mô tả và tính tổng số tiền
của các khoản đang hiển thị.

## Live Demo

[Dùng thử Expense Tracker](https://expense-tracker-nmgx.onrender.com/)

## Yêu cầu

- Node.js 24
- PostgreSQL

## Chuẩn bị database

Tạo database PostgreSQL và bảng `public.expenses`.
Tạo file `.env` ở thư mục gốc với các biến kết nối mà `src/db.ts` sử dụng.

Tạo file `.env` ở thư mục gốc, ngang hàng với `src` và `client`.

```env
PGHOST=localhost
PGPORT=5432
PGDATABASE=expense_tracker
PGUSER=postgres
PGPASSWORD=your_postgres_password
```
Tạo database `expense_tracker`. Sau đó kết nối vào database này
và chạy câu SQL sau để tạo bảng khoản chi.

```sql
CREATE TABLE IF NOT EXISTS public.expenses (
    id integer GENERATED ALWAYS AS IDENTITY,
    description text NOT NULL,
    amount bigint NOT NULL,
    CONSTRAINT expenses_pkey PRIMARY KEY (id),
    CONSTRAINT expenses_description_check CHECK (btrim(description) <> ''),
    CONSTRAINT expenses_amount_check CHECK (amount BETWEEN 1 AND 9007199254740991)
);
```

Thay `PGUSER` và `PGPASSWORD` bằng tài khoản PostgreSQL trên máy bạn.
Giữ mật khẩu thật trong `.env` và bỏ qua file này trong Git.

## Cài đặt và chạy

Terminal 1, từ thư mục gốc:

```powershell
npm ci
node src/server.ts
```

Terminal 2, cũng từ thư mục gốc:

```powershell
cd client
npm ci
npm run dev
```

Mở địa chỉ Vite in trong terminal, thường là `http://localhost:5173`.

## Chạy test backend

Từ thư mục gốc, khi PostgreSQL đang chạy:

```powershell
node --test tests/expenses.test.ts
```

## Build frontend

Từ thư mục gốc:

```powershell
cd client
npm run build
```