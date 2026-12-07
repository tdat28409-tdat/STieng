# Nghề Xưa Nét Mới — Di Sản Dân Tộc S'tiêng Sóc Bom Bo

Trang web tĩnh (Static SPA) giới thiệu di sản văn hóa dân tộc S'tiêng tại Sóc Bom Bo, Đồng Nai: Nghề dệt thổ cẩm khung cửi lưng, Nghề đan gùi lồ ô tươi, Nhà dài trệt sát mặt đất (không chân sàn), Giã gạo chày tay, Rượu cần Đ'rắp S'lung, Cồng chiêng S'tiêng và mô hình 3D tương tác (Three.js).

## Cấu trúc thư mục

- `index.html` — Entry point của ứng dụng
- `css/styles.css` — Giao diện & responsive styles
- `js/app.js`, `js/data.js`, `js/diorama-3d.js`, `js/village-rpg-3d.js`, `js/audio-engine.js` — Logic SPA, dữ liệu di sản, mô hình tiểu cảnh 3D, game nhập vai buôn sóc 3D (`#nhap-vai`) và âm thanh truyền thống
- `server.py` — Máy chủ Python Flask + cơ sở dữ liệu (SQLite cục bộ `data/museum.db` hoặc PostgreSQL qua `DATABASE_URL` trên Render), API kiểm duyệt/làm nét ảnh & trang nội bộ duyệt ảnh (`#quan-tri`)
- `requirements.txt` — Thư viện Python cho backend (`Flask`, `gunicorn`, `psycopg2-binary`, `Pillow`, `requests`)
- `js/vendor/three.min.js` — Thư viện Three.js
- `public/images/` — Hình ảnh tư liệu
- `render.yaml` — Cấu hình Render Blueprint (Python Web Service + PostgreSQL miễn phí)

## Chạy local (kết nối đầy đủ Cơ sở dữ liệu & Duyệt ảnh)

```bash
pip install -r requirements.txt
python server.py
# Mở http://127.0.0.1:8080
```

- Trang đóng góp ảnh & góp ý: `#dong-gop`
- Trang nội bộ duyệt ảnh: `#quan-tri` (mã mặc định khi chạy local: `stiengbombo2026`, có thể đổi bằng biến môi trường `ADMIN_PASSCODE`)

## Deploy lên Render (kèm PostgreSQL để tất cả cùng thấy ảnh đã duyệt)

1. Đẩy repository lên GitHub.
2. Vào [Render Dashboard](https://dashboard.render.com/) -> **New +** -> **Blueprint** (Render tự đọc `render.yaml`, tạo Web Service Python + Database PostgreSQL `soc-bom-bo-db`).
3. Trong mục **Environment Variables** của Web Service trên Render, đặt thêm:
   - `ADMIN_PASSCODE`: mật khẩu riêng cho trang duyệt nội bộ `#quan-tri`.
   - `GEMINI_API_KEY` *(tùy chọn)*: key Gemini Vision để AI thật tự lọc & viết mô tả cho ảnh người dùng gửi.

