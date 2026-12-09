"""
Backend Flask + SQLite/PostgreSQL cho website & Bảo tàng thu nhỏ Sóc Bom Bo.
  - Tự động dùng PostgreSQL (DATABASE_URL) trên Render, hoặc SQLite (data/museum.db) khi chạy local.
  - Lưu trữ đóng góp ảnh cộng đồng theo luồng: pending (chờ duyệt) -> approved (hiển thị công khai) / rejected.
  - Hỗ trợ kiểm duyệt & làm rõ nét ảnh bằng Pillow + tùy chọn Gemini Vision API (GEMINI_API_KEY).
  - Cung cấp API cho trang nội bộ duyệt ảnh (#quan-tri) xác thực qua ADMIN_PASSCODE.
"""

from __future__ import annotations

import base64
import io
import json
import os
import pathlib
import sqlite3
import threading
import time
from datetime import datetime, timedelta, timezone
from typing import Any

import requests
from flask import Flask, jsonify, request, send_from_directory
from PIL import Image, ImageEnhance, ImageFilter, ImageOps, ImageStat

try:
    from dotenv import load_dotenv
except ImportError:  # pragma: no cover
    load_dotenv = None

try:
    import psycopg2
    import psycopg2.extras
except ImportError:  # pragma: no cover
    psycopg2 = None

ROOT_DIR = pathlib.Path(__file__).resolve().parent
DATA_DIR = ROOT_DIR / "data"
SQLITE_PATH = DATA_DIR / "museum.db"

if load_dotenv is not None:
    load_dotenv(ROOT_DIR / ".env")
    load_dotenv("/etc/secrets/.env")

RAW_DB_URL = (os.environ.get("DATABASE_URL") or "").strip()
if RAW_DB_URL.startswith("postgres://"):
    RAW_DB_URL = "postgresql://" + RAW_DB_URL[len("postgres://") :]

USE_PG = bool(RAW_DB_URL and psycopg2 is not None)
if USE_PG and not os.environ.get("RENDER") and "-a/" in RAW_DB_URL and ".render.com" not in RAW_DB_URL:
    # Render internal database host (dpg-...-a) is unreachable from outside Render;
    # keep .env safe for Render while using local SQLite on developer machine.
    print("[INFO] Render internal DATABASE_URL detected outside Render -> using local SQLite data/museum.db")
    USE_PG = False
ADMIN_PASSCODE = (os.environ.get("ADMIN_PASSCODE") or "stiengbombo2026").strip()
SERVER_GEMINI_KEY = (os.environ.get("GEMINI_API_KEY") or "").strip()

CAT_LABELS = {
    "gia-gao": "Giã gạo & Yêu nước",
    "nha-dai": "Nhà dài S'tiêng",
    "det-tho-cam": "Dệt thổ cẩm",
    "dan-gui": "Đan gùi lồ ô",
    "ruou-can": "Rượu cần Đ'rắp S'lung",
    "cong-chieng": "Cồng chiêng S'tiêng",
    "cong-dong": "Cộng đồng đóng góp",
}

DEFAULT_REVIEWS = [
    {
        "id": "rev-1",
        "name": "Nguyễn Minh Quân",
        "stars": 5,
        "comment": "Bảo tàng thu nhỏ có mã hiện vật rất khoa học, xem ảnh khảo sát thật kết hợp nghe tiếng chày giã gạo nuôi quân thấy rất tự hào.",
        "date": "05/12/2026",
        "ts": 1796428800000,
    },
    {
        "id": "rev-2",
        "name": "Trần Thảo Vy",
        "stars": 5,
        "comment": "Học sinh lớp mình rất thích phần game 3D và mục ảnh Già làng Điểu Lên — tư liệu rõ nét, dễ hiểu cho bài học lịch sử địa phương.",
        "date": "06/12/2026",
        "ts": 1796515200000,
    },
    {
        "id": "rev-3",
        "name": "Điểu Thị Hồng",
        "stars": 5,
        "comment": "Mong trang web tiếp tục lưu giữ thêm nhiều hình ảnh bà con đan gùi, dệt thổ cẩm ở xã Bom Bo để lớp trẻ luôn nhớ cội nguồn.",
        "date": "07/12/2026",
        "ts": 1796601600000,
    },
]

app = Flask(__name__, static_folder=str(ROOT_DIR), static_url_path="")
app.config["MAX_CONTENT_LENGTH"] = 12 * 1024 * 1024  # 12 MB request cap


def get_conn():
    if USE_PG:
        return psycopg2.connect(RAW_DB_URL, cursor_factory=psycopg2.extras.RealDictCursor)
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(SQLITE_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def query_db(sql: str, params: tuple[Any, ...] = (), fetch: str = "all"):
    adapted = sql if USE_PG else sql.replace("%s", "?")
    conn = get_conn()
    try:
        cur = conn.cursor()
        if params:
            cur.execute(adapted, params)
        else:
            cur.execute(adapted)
        if fetch == "one":
            row = cur.fetchone()
            out = dict(row) if row is not None else None
        elif fetch == "all":
            rows = cur.fetchall()
            out = [dict(r) for r in rows]
        else:
            out = None
        conn.commit()
        return out
    finally:
        conn.close()


def init_db() -> None:
    query_db(
        """
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            contact TEXT UNIQUE NOT NULL,
            joined_at TEXT NOT NULL,
            created_ts BIGINT NOT NULL
        )
        """,
        fetch="none",
    )
    query_db(
        """
        CREATE TABLE IF NOT EXISTS exhibits (
            code TEXT PRIMARY KEY,
            cat TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            image_data TEXT NOT NULL,
            author TEXT NOT NULL,
            author_contact TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            ai_engine TEXT NOT NULL DEFAULT '',
            ai_reason TEXT NOT NULL DEFAULT '',
            date_str TEXT NOT NULL,
            time_str TEXT NOT NULL,
            created_ts BIGINT NOT NULL,
            reviewed_at TEXT DEFAULT '',
            reviewed_by TEXT DEFAULT '',
            reviewed_ts BIGINT DEFAULT 0
        )
        """,
        fetch="none",
    )
    query_db(
        """
        CREATE TABLE IF NOT EXISTS settings (
            k TEXT PRIMARY KEY,
            val TEXT NOT NULL
        )
        """,
        fetch="none",
    )
    # Safe column migration if exhibits table already existed from previous version
    try:
        query_db("ALTER TABLE exhibits ADD COLUMN reviewed_ts BIGINT DEFAULT 0", fetch="none")
    except Exception:
        pass
    query_db(
        """
        CREATE TABLE IF NOT EXISTS reviews (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            stars INTEGER NOT NULL,
            comment TEXT NOT NULL,
            date_str TEXT NOT NULL,
            created_ts BIGINT NOT NULL
        )
        """,
        fetch="none",
    )

    count_row = query_db("SELECT COUNT(*) AS cnt FROM reviews", fetch="one")
    if count_row and int(count_row["cnt"]) == 0:
        for rev in DEFAULT_REVIEWS:
            query_db(
                """
                INSERT INTO reviews (id, name, stars, comment, date_str, created_ts)
                VALUES (%s, %s, %s, %s, %s, %s)
                """,
                (rev["id"], rev["name"], rev["stars"], rev["comment"], rev["date"], rev["ts"]),
                fetch="none",
            )

    query_db(
        """
        CREATE TABLE IF NOT EXISTS visit_daily (
            day_key TEXT PRIMARY KEY,
            count BIGINT NOT NULL DEFAULT 0
        )
        """,
        fetch="none",
    )
    query_db(
        """
        CREATE TABLE IF NOT EXISTS visit_sessions (
            sid TEXT PRIMARY KEY,
            last_seen BIGINT NOT NULL
        )
        """,
        fetch="none",
    )
    if USE_PG:
        query_db(
            "INSERT INTO settings (k, val) VALUES ('total_visits', '3812') ON CONFLICT (k) DO NOTHING",
            fetch="none",
        )
    else:
        query_db(
            "INSERT OR IGNORE INTO settings (k, val) VALUES ('total_visits', '3812')",
            fetch="none",
        )
    query_db(
        "UPDATE settings SET val = '3812' WHERE k = 'total_visits' AND CAST(COALESCE(NULLIF(val, ''), '0') AS BIGINT) < 3812",
        fetch="none",
    )


init_db()


def get_ai_auto_approve() -> bool:
    row = query_db("SELECT val FROM settings WHERE k = 'ai_auto_approve'", fetch="one")
    return bool(row and row.get("val") == "1")


def set_ai_auto_approve(enabled: bool) -> bool:
    val = "1" if enabled else "0"
    if USE_PG:
        query_db(
            """
            INSERT INTO settings (k, val) VALUES ('ai_auto_approve', %s)
            ON CONFLICT (k) DO UPDATE SET val = EXCLUDED.val
            """,
            (val,),
            fetch="none",
        )
    else:
        query_db(
            "INSERT OR REPLACE INTO settings (k, val) VALUES (?, ?)",
            ("ai_auto_approve", val),
            fetch="none",
        )
    return enabled


def serialize_exhibit(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "code": row["code"],
        "cat": row["cat"],
        "title": row["title"],
        "desc": row["description"],
        "img": row["image_data"],
        "author": row["author"],
        "authorContact": row["author_contact"],
        "status": row["status"],
        "aiEngine": row["ai_engine"],
        "aiReason": row.get("ai_reason", ""),
        "date": row["date_str"],
        "time": row["time_str"],
        "createdAt": int(row["created_ts"]),
        "reviewedAt": row.get("reviewed_at") or "",
        "reviewedBy": row.get("reviewed_by") or "",
        "isCommunity": True,
        "aiEnhanced": True,
    }


def serialize_review(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": row["id"],
        "name": row["name"],
        "stars": int(row["stars"]),
        "comment": row["comment"],
        "date": row["date_str"],
        "createdAt": int(row["created_ts"]),
    }


def next_contrib_code() -> str:
    rows = query_db("SELECT code FROM exhibits WHERE code LIKE %s", ("SBB-CD-%",), fetch="all")
    max_num = 0
    for r in rows:
        try:
            n = int(str(r["code"]).split("-")[-1])
            if n > max_num:
                max_num = n
        except ValueError:
            pass
    return f"SBB-CD-{max_num + 1:03d}"


def decode_data_url_image(data_url: str) -> Image.Image:
    if "," in data_url:
        _, b64 = data_url.split(",", 1)
    else:
        b64 = data_url
    raw = base64.b64decode(b64)
    img = Image.open(io.BytesIO(raw))
    img = ImageOps.exif_transpose(img)
    return img.convert("RGB")


def enhance_and_measure_image(img: Image.Image) -> tuple[str, int, int, dict[str, float]]:
    w, h = img.size
    max_dim = 1100
    if w > max_dim or h > max_dim:
        scale = max_dim / max(w, h)
        w = max(1, round(w * scale))
        h = max(1, round(h * scale))
        img = img.resize((w, h), Image.Resampling.LANCZOS)

    gray = img.convert("L")
    stat = ImageStat.Stat(gray)
    mean_lum = float(stat.mean[0])
    std_dev = float(stat.stddev[0])

    # Edge sharpness score via Laplacian-like edge filter mean
    edges = gray.filter(ImageFilter.FIND_EDGES)
    sharpness = float(ImageStat.Stat(edges).mean[0])

    # Warmth / natural outdoor color heuristic
    rgb_stat = ImageStat.Stat(img)
    r_m, g_m, b_m = rgb_stat.mean
    warm_ratio = max(0.0, min(1.0, 0.5 + ((r_m + g_m) * 0.5 - b_m) / 90.0))

    # Gentle detail clarity preserving original natural exposure (never over-brighten)
    enhanced = img.filter(ImageFilter.UnsharpMask(radius=1.2, percent=95, threshold=3))
    if std_dev < 32:
        enhanced = ImageEnhance.Contrast(enhanced).enhance(1.06)

    buf = io.BytesIO()
    enhanced.save(buf, format="JPEG", quality=86, optimize=True)
    out_b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    out_url = f"data:image/jpeg;base64,{out_b64}"

    return out_url, w, h, {
        "meanLum": round(mean_lum, 2),
        "stdDev": round(std_dev, 2),
        "sharpness": round(sharpness, 2),
        "naturalRatio": round(warm_ratio, 2),
    }


def local_title_template(cat: str, hint: str) -> str:
    clean = (hint or "").strip()
    if clean:
        return clean[:53] + ("..." if len(clean) > 56 else "")
    titles = {
        "gia-gao": "Giã gạo chày tay ở Sóc Bom Bo",
        "nha-dai": "Nếp nhà dài trệt người S'tiêng",
        "det-tho-cam": "Khung cửi dệt thổ cẩm S'tiêng",
        "dan-gui": "Chiếc gùi đan nan lồ ô S'tiêng",
        "ruou-can": "Ché rượu cần Đ'rắp S'lung",
        "cong-chieng": "Diễn tấu cồng chiêng Sóc Bom Bo",
        "cong-dong": "Nếp sống văn hóa ở Sóc Bom Bo",
    }
    return titles.get(cat, titles["cong-dong"])


def local_description_template(cat: str, hint: str, metrics: dict[str, float]) -> str:
    clean = (hint or "").strip()
    variants = {
        "gia-gao": [
            "Nhịp chày đôi – chày tư vang lên bên chiếc cối gỗ đẽo tay, gợi lại ký ức bà con S'tiêng giã gạo nuôi quân năm xưa.",
            "Bà con quây quần bên cối gỗ Tơ-pal giã từng mẻ gạo nếp rẫy, giữ trọn nhịp sống gắn bó của buôn sóc Bom Bo.",
            "Những chiếc chày gỗ thon eo và hạt gạo nếp mới giã tái hiện nét sinh hoạt quen thuộc dưới mái nhà dài S'tiêng.",
        ],
        "nha-dai": [
            "Ngôi nhà dài dựng nền đất trệt không chân sàn, mái tranh buông sát đất để che chắn gió sương vùng đồi Sóc Bom Bo.",
            "Bên trong nếp nhà dài còn nguyên bếp lửa ấm, sạp nan tre và giàn gác bếp hong lúa nếp qua nhiều mùa rẫy.",
            "Kiến trúc nhà dài mộc mạc kết bằng tre lồ ô và dây mây rừng, nơi nhiều thế hệ gia đình S'tiêng quây quần chung sống.",
        ],
        "det-tho-cam": [
            "Người phụ nữ S'tiêng ngồi bên khung cửi buộc lưng, tỉ mỉ gảy từng sợi chỉ dệt nên hoa văn thổ cẩm truyền thống.",
            "Đôi tay khéo léo xếp từng đường chỉ đỏ, đen và xanh trên mặt vải, lưu giữ họa tiết kỷ hà quen thuộc của đồng bào S'tiêng.",
            "Từng sợi bông rẫy được căng đều qua thanh gỗ trên khung dệt tay, tạo nên tấm váy K'Nát và khố T'Roanh bền đẹp qua năm tháng.",
        ],
        "dan-gui": [
            "Từng thanh nan lồ ô tươi được vót mỏng đều tay rồi đan cài khéo léo từ phần đế gỗ vuông vắn vững chãi.",
            "Chiếc gùi thân thuộc gắn liền với mỗi chuyến lên nương rẫy hái măng, cõng lúa của bà con người S'tiêng ở Bom Bo.",
            "Sau khi đan xong, chiếc gùi được gác trên bếp lửa hong khói cho nan ngả màu vàng sẫm, bền chắc và không bị mối mọt.",
        ],
        "ruou-can": [
            "Những ché đất nung cổ đặt trang trọng bên vách nhà dài, ủ cơm nếp cùng men lá rừng suốt nhiều tuần trước ngày khai ché.",
            "Mỗi khi buôn sóc có việc vui hay đón khách quý, bà con lại cắm cần trúc quanh ché rượu cần cùng trò chuyện thâu đêm.",
            "Hương men lá rừng Tôm cray năng hòa quyện trong từng ché rượu Đ'rắp S'lung, giữ trọn nét hiếu khách chân tình của người S'tiêng.",
        ],
        "cong-chieng": [
            "Đội nghệ nhân S'tiêng trong trang phục thổ cẩm trình diễn bộ sáu chiếc chiêng đồng, hòa nhịp cùng tiếng bước chân quanh sân hội.",
            "Âm thanh trầm ấm của chiêng mẹ hòa với tiếng chiêng út ngân vang, khi thả tự do, khi dùng lòng bàn tay trái hãm âm gọn ghẽ.",
            "Tiếng cồng chiêng cất lên trong những ngày lễ hội truyền thống như lời nhắc nhớ cội nguồn giữa đại ngàn Sóc Bom Bo.",
        ],
        "cong-dong": [
            "Bức ảnh ghi lại một khoảnh khắc sinh hoạt văn hóa chân thực của đồng bào S'tiêng tại Sóc Bom Bo do cộng đồng gửi về lưu giữ.",
            "Tư liệu mộc mạc góp thêm góc nhìn gần gũi về đời sống, con người và nét đẹp truyền thống nơi vùng đất đỏ Bom Bo.",
            "Hình ảnh được thành viên ghi nhận từ thực tế, góp phần làm phong phú thêm kho tư liệu di sản văn hóa S'tiêng.",
        ],
    }
    pool = variants.get(cat, variants["cong-dong"])
    idx = int(round(metrics.get("meanLum", 0) + metrics.get("sharpness", 0))) % len(pool)
    base = pool[idx]
    if clean:
        clean_no_dot = clean.rstrip(". ")
        return f"{clean_no_dot}. {base}"
    return base


def call_gemini_vision(api_key: str, enhanced_url: str, cat: str, hint: str) -> dict[str, Any]:
    b64 = enhanced_url.split(",", 1)[1] if "," in enhanced_url else enhanced_url
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={api_key}"
    prompt = (
        "Bạn là người phụ trách viết chú thích trưng bày tại Bảo tàng Văn hóa Dân tộc S'tiêng Sóc Bom Bo. "
        "Hãy kiểm tra bức ảnh này xem có hợp lệ để đưa vào hàng đợi duyệt trưng bày không "
        "(từ chối ảnh trống, ảnh chụp màn hình spam, nội dung phản cảm, bạo lực hoặc hoàn toàn không liên quan đến văn hóa/đời sống/thiên nhiên/lịch sử Việt Nam). "
        "Viết tiêu đề và đoạn mô tả thật tự nhiên, chân thực như người thật ghi chú cho khách tham quan bảo tàng: "
        "tả đúng người, vật dụng hoặc cảnh đang thấy trong ảnh; tránh sáo rỗng, tránh ngoặc đơn chú thích kiểu máy móc và viết chuẩn chữ S'tiêng. "
        f'Chủ đề người gửi chọn: "{CAT_LABELS.get(cat, cat)}". Ghi chú: "{hint or "Không có"}". '
        'Trả về JSON thuần (không markdown): {"approved": true/false, "reason": "lý do ngắn gọn", '
        '"title": "Tiêu đề tự nhiên dưới 10 chữ", "description": "Mô tả súc tích tự nhiên dưới 35 chữ bằng tiếng Việt"}.'
    )
    resp = requests.post(
        url,
        json={
            "contents": [
                {
                    "parts": [
                        {"text": prompt},
                        {"inline_data": {"mime_type": "image/jpeg", "data": b64}},
                    ]
                }
            ]
        },
        timeout=14,
    )
    resp.raise_for_status()
    data = resp.json()
    txt = (
        data.get("candidates", [{}])[0]
        .get("content", {})
        .get("parts", [{}])[0]
        .get("text", "")
        .strip()
    )
    if txt.startswith("```"):
        txt = txt.strip("`").replace("json", "", 1).strip()
    return json.loads(txt)


def require_admin() -> bool:
    key = (request.headers.get("X-Admin-Key") or "").strip()
    return bool(key and key == ADMIN_PASSCODE)


# =========================================================================
# API ENDPOINTS
# =========================================================================
@app.get("/api/health")
def api_health():
    return jsonify(
        {
            "ok": True,
            "db": "postgres" if USE_PG else "sqlite",
            "geminiConfigured": bool(SERVER_GEMINI_KEY),
        }
    )


_VISIT_LOCK = threading.Lock()
_VN_TZ = timezone(timedelta(hours=7))


def vn_today_key() -> str:
    return datetime.now(_VN_TZ).strftime("%Y-%m-%d")


def record_visit_event(sid: str = "", is_new: bool = False, is_leave: bool = False) -> dict[str, Any]:
    now_s = int(time.time())
    cutoff_s = now_s - 90
    day_key = vn_today_key()
    clean_sid = "".join(ch for ch in sid if ch.isalnum() or ch in ("-", "_"))[:64]

    with _VISIT_LOCK:
        conn = get_conn()
        try:
            cur = conn.cursor()

            def run_sql(sql: str, params: tuple[Any, ...] = ()):
                adapted = sql if USE_PG else sql.replace("%s", "?")
                cur.execute(adapted, params)

            run_sql("DELETE FROM visit_sessions WHERE last_seen < %s", (cutoff_s,))

            if is_leave and clean_sid:
                run_sql("DELETE FROM visit_sessions WHERE sid = %s", (clean_sid,))
            elif clean_sid:
                if is_new:
                    run_sql(
                        """
                        INSERT INTO settings (k, val) VALUES ('total_visits', '3813')
                        ON CONFLICT (k) DO UPDATE SET val = CAST(CAST(COALESCE(NULLIF(settings.val, ''), '3812') AS BIGINT) + 1 AS TEXT)
                        """
                    )
                    run_sql(
                        """
                        INSERT INTO visit_daily (day_key, count) VALUES (%s, 1)
                        ON CONFLICT (day_key) DO UPDATE SET count = visit_daily.count + 1
                        """,
                        (day_key,),
                    )

                if USE_PG:
                    run_sql(
                        """
                        INSERT INTO visit_sessions (sid, last_seen) VALUES (%s, %s)
                        ON CONFLICT (sid) DO UPDATE SET last_seen = EXCLUDED.last_seen
                        """,
                        (clean_sid, now_s),
                    )
                else:
                    run_sql(
                        "INSERT OR REPLACE INTO visit_sessions (sid, last_seen) VALUES (%s, %s)",
                        (clean_sid, now_s),
                    )

            run_sql("SELECT val FROM settings WHERE k = 'total_visits'")
            row_tot = cur.fetchone()
            total_visits = int((dict(row_tot).get("val") if row_tot else 0) or 0)

            run_sql("SELECT count FROM visit_daily WHERE day_key = %s", (day_key,))
            row_day = cur.fetchone()
            today_visits = int((dict(row_day).get("count") if row_day else 0) or 0)

            run_sql("SELECT COUNT(*) AS cnt FROM visit_sessions")
            row_onl = cur.fetchone()
            online_count = int((dict(row_onl).get("cnt") if row_onl else 0) or 0)

            conn.commit()
            return {
                "totalVisits": total_visits,
                "todayVisits": today_visits,
                "onlineCount": online_count,
                "todayKey": day_key,
            }
        finally:
            conn.close()


@app.get("/api/visits")
def api_get_visits():
    stats = record_visit_event(is_new=False, is_leave=False)
    return jsonify({"ok": True, **stats})


@app.post("/api/visits/ping")
def api_ping_visit():
    body = request.get_json(silent=True) or {}
    sid = str(body.get("sid") or "").strip()
    is_new = bool(body.get("isNewVisit"))
    stats = record_visit_event(sid=sid, is_new=is_new, is_leave=False)
    return jsonify({"ok": True, **stats})


@app.post("/api/visits/leave")
def api_leave_visit():
    raw_txt = request.get_data(as_text=True) or ""
    body: dict[str, Any] = {}
    if raw_txt:
        try:
            body = json.loads(raw_txt)
        except Exception:
            body = {}
    sid = str(body.get("sid") or "").strip()
    stats = record_visit_event(sid=sid, is_new=False, is_leave=True)
    return jsonify({"ok": True, **stats})


@app.get("/api/museum/bootstrap")
def api_bootstrap():
    contact = (request.args.get("contact") or "").strip().lower()
    approved_rows = query_db(
        "SELECT * FROM exhibits WHERE status = 'approved' ORDER BY created_ts DESC",
        fetch="all",
    )
    pending_row = query_db("SELECT COUNT(*) AS cnt FROM exhibits WHERE status = 'pending'", fetch="one")
    review_rows = query_db("SELECT * FROM reviews ORDER BY created_ts DESC", fetch="all")

    my_rows = []
    if contact:
        my_rows = query_db(
            "SELECT * FROM exhibits WHERE author_contact = %s ORDER BY created_ts DESC",
            (contact,),
            fetch="all",
        )

    return jsonify(
        {
            "ok": True,
            "dbMode": "postgres" if USE_PG else "sqlite",
            "geminiConfigured": bool(SERVER_GEMINI_KEY),
            "aiAutoApprove": get_ai_auto_approve(),
            "pendingCount": int(pending_row["cnt"]) if pending_row else 0,
            "approvedContributions": [serialize_exhibit(r) for r in approved_rows],
            "myContributions": [serialize_exhibit(r) for r in my_rows],
            "reviews": [serialize_review(r) for r in review_rows],
        }
    )


@app.post("/api/auth/login")
def api_login():
    body = request.get_json(silent=True) or {}
    name = (body.get("name") or "").strip()
    contact = (body.get("contact") or "").strip().lower()
    if not name or not contact:
        return jsonify({"ok": False, "error": "Vui lòng nhập đầy đủ Tên hiển thị và Email / SĐT!"}), 400

    existing = query_db("SELECT * FROM users WHERE contact = %s", (contact,), fetch="one")
    now_ms = int(time.time() * 1000)
    today_str = datetime.now().strftime("%d/%m/%Y")

    if existing:
        query_db("UPDATE users SET name = %s WHERE contact = %s", (name, contact), fetch="none")
        user = {
            "id": existing["id"],
            "name": name,
            "contact": contact,
            "joinedAt": existing["joined_at"],
        }
    else:
        uid = f"u-{now_ms}"
        query_db(
            "INSERT INTO users (id, name, contact, joined_at, created_ts) VALUES (%s, %s, %s, %s, %s)",
            (uid, name, contact, today_str, now_ms),
            fetch="none",
        )
        user = {"id": uid, "name": name, "contact": contact, "joinedAt": today_str}

    return jsonify({"ok": True, "user": user})


@app.post("/api/ai/screen")
def api_ai_screen():
    body = request.get_json(silent=True) or {}
    data_url = body.get("imageDataUrl") or ""
    cat = (body.get("cat") or "cong-dong").strip()
    hint = (body.get("hint") or "").strip()
    custom_key = (body.get("geminiKey") or "").strip()
    active_key = custom_key or SERVER_GEMINI_KEY

    if not data_url:
        return jsonify({"ok": False, "approved": False, "reason": "Thiếu dữ liệu ảnh gửi lên."}), 400

    try:
        img = decode_data_url_image(data_url)
    except Exception:
        return jsonify({"ok": False, "approved": False, "reason": "Tệp gửi lên không phải định dạng ảnh hợp lệ."}), 400

    orig_w, orig_h = img.size
    if orig_w < 180 or orig_h < 180:
        return jsonify(
            {
                "ok": True,
                "approved": False,
                "reason": f"Ảnh quá nhỏ ({orig_w}×{orig_h}px). Bộ lọc yêu cầu tối thiểu 180×180px.",
            }
        )

    enhanced_url, w, h, metrics = enhance_and_measure_image(img)

    if metrics["stdDev"] < 12:
        return jsonify(
            {
                "ok": True,
                "approved": False,
                "reason": "Ảnh đơn sắc hoặc trống nội dung — không đủ tiêu chuẩn trưng bày bảo tàng.",
            }
        )
    if metrics["meanLum"] < 16 or metrics["meanLum"] > 246:
        return jsonify(
            {
                "ok": True,
                "approved": False,
                "reason": "Ảnh quá tối hoặc cháy sáng hoàn toàn, không khôi phục được chi tiết.",
            }
        )
    if metrics["sharpness"] < 2.4:
        return jsonify(
            {
                "ok": True,
                "approved": False,
                "reason": "Ảnh quá mờ nhòe — vui lòng chọn ảnh rõ nét hơn.",
            }
        )

    title = local_title_template(cat, hint)
    description = local_description_template(cat, hint, metrics)
    ai_engine = "Pillow CV Sắc Nét + Bộ Lọc Chất Lượng Server"
    ai_reason = "Ảnh rõ nét, đủ điều kiện đưa vào danh sách chờ duyệt."

    if active_key:
        try:
            gem = call_gemini_vision(active_key, enhanced_url, cat, hint)
            if gem.get("approved") is False:
                return jsonify(
                    {
                        "ok": True,
                        "approved": False,
                        "reason": gem.get("reason") or "Gemini AI đánh giá ảnh chưa phù hợp chủ đề Bảo tàng Sóc Bom Bo.",
                    }
                )
            if gem.get("title"):
                title = str(gem["title"])[:64]
            if gem.get("description"):
                description = str(gem["description"])[:240]
            ai_engine = "Gemini 2.0 Flash Vision AI + Làm Nét Server"
            ai_reason = gem.get("reason") or "AI Vision xác nhận ảnh phù hợp chủ đề di sản."
        except Exception:
            pass

    return jsonify(
        {
            "ok": True,
            "approved": True,
            "enhancedDataUrl": enhanced_url,
            "width": w,
            "height": h,
            "title": title,
            "description": description,
            "aiEngine": ai_engine,
            "aiReason": ai_reason,
            "metrics": metrics,
        }
    )


@app.post("/api/contributions")
def api_create_contribution():
    body = request.get_json(silent=True) or {}
    author = (body.get("author") or "").strip()
    contact = (body.get("contact") or "").strip().lower()
    cat = (body.get("cat") or "cong-dong").strip()
    title = (body.get("title") or "").strip()
    desc = (body.get("desc") or "").strip()
    image_data = body.get("enhancedDataUrl") or ""
    ai_engine = (body.get("aiEngine") or "Bộ lọc bảo tàng").strip()
    ai_reason = (body.get("aiReason") or "").strip()

    if not author or not contact:
        return jsonify({"ok": False, "error": "Bạn cần đăng nhập trước khi gửi ảnh!"}), 401
    if not image_data or not title:
        return jsonify({"ok": False, "error": "Thiếu ảnh hoặc tiêu đề hiện vật."}), 400
    if len(image_data) > 2_500_000:
        return jsonify({"ok": False, "error": "Ảnh sau xử lý quá lớn, vui lòng chọn ảnh nhẹ hơn."}), 400

    now = datetime.now()
    code = next_contrib_code()
    date_str = now.strftime("%d/%m/%Y")
    time_str = now.strftime("%H:%M")
    now_ms = int(now.timestamp() * 1000)

    auto_approve = get_ai_auto_approve()
    status = "approved" if auto_approve else "pending"
    reviewed_at = now.strftime("%d/%m/%Y %H:%M") if auto_approve else ""
    reviewed_by = "AI Tự Duyệt" if auto_approve else ""
    reviewed_ts = now_ms if auto_approve else 0

    query_db(
        """
        INSERT INTO exhibits (
            code, cat, title, description, image_data,
            author, author_contact, status, ai_engine, ai_reason,
            date_str, time_str, created_ts, reviewed_at, reviewed_by, reviewed_ts
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """,
        (
            code, cat, title[:80], desc[:320], image_data, author[:60], contact[:80],
            status, ai_engine[:80], ai_reason[:200], date_str, time_str, now_ms,
            reviewed_at, reviewed_by, reviewed_ts,
        ),
        fetch="none",
    )

    row = query_db("SELECT * FROM exhibits WHERE code = %s", (code,), fetch="one")
    return jsonify({"ok": True, "autoApproved": auto_approve, "item": serialize_exhibit(row)})


@app.post("/api/reviews")
def api_add_review():
    body = request.get_json(silent=True) or {}
    name = (body.get("name") or "").strip()
    stars = max(1, min(5, int(body.get("stars") or 5)))
    comment = (body.get("comment") or "").strip()
    if not name:
        return jsonify({"ok": False, "error": "Vui lòng nhập tên của bạn!"}), 400

    if not comment:
        comment = f"Đánh giá {stars}/5 sao cho không gian văn hóa S'tiêng Sóc Bom Bo."

    now = datetime.now()
    rid = f"rev-{int(now.timestamp() * 1000)}"
    date_str = now.strftime("%d/%m/%Y")
    now_ms = int(now.timestamp() * 1000)

    query_db(
        """
        INSERT INTO reviews (id, name, stars, comment, date_str, created_ts)
        VALUES (%s, %s, %s, %s, %s, %s)
        """,
        (rid, name[:60], stars, comment[:400], date_str, now_ms),
        fetch="none",
    )

    row = query_db("SELECT * FROM reviews WHERE id = %s", (rid,), fetch="one")
    return jsonify({"ok": True, "review": serialize_review(row)})


# =========================================================================
# INTERNAL ADMIN MODERATION ENDPOINTS (#quan-tri)
# =========================================================================
@app.post("/api/admin/login")
def api_admin_login():
    body = request.get_json(silent=True) or {}
    code = (body.get("passcode") or "").strip()
    admin_name = (body.get("adminName") or "Quản trị viên Bảo tàng").strip()
    if code != ADMIN_PASSCODE:
        return jsonify({"ok": False, "error": "Sai mã truy cập nội bộ!"}), 401
    return jsonify({"ok": True, "adminName": admin_name})


@app.get("/api/admin/queue")
def api_admin_queue():
    if not require_admin():
        return jsonify({"ok": False, "error": "Chưa xác thực quyền nội bộ."}), 401

    pending_rows = query_db(
        "SELECT * FROM exhibits WHERE status = 'pending' ORDER BY created_ts DESC",
        fetch="all",
    )
    reviewed_rows = query_db(
        "SELECT * FROM exhibits WHERE status IN ('approved', 'rejected') ORDER BY reviewed_ts DESC, created_ts DESC",
        fetch="all",
    )
    return jsonify(
        {
            "ok": True,
            "aiAutoApprove": get_ai_auto_approve(),
            "pending": [serialize_exhibit(r) for r in pending_rows],
            "reviewed": [serialize_exhibit(r) for r in reviewed_rows],
        }
    )


@app.post("/api/admin/settings")
def api_admin_settings():
    if not require_admin():
        return jsonify({"ok": False, "error": "Chưa xác thực quyền nội bộ."}), 401
    body = request.get_json(silent=True) or {}
    enabled = bool(body.get("aiAutoApprove"))
    set_ai_auto_approve(enabled)
    return jsonify({"ok": True, "aiAutoApprove": enabled})


@app.post("/api/admin/decision")
def api_admin_decision():
    if not require_admin():
        return jsonify({"ok": False, "error": "Chưa xác thực quyền nội bộ."}), 401

    body = request.get_json(silent=True) or {}
    code = (body.get("code") or "").strip()
    action = (body.get("action") or "").strip()
    if not code or action not in ("approve", "reject"):
        return jsonify({"ok": False, "error": "Yêu cầu duyệt không hợp lệ."}), 400

    existing = query_db("SELECT * FROM exhibits WHERE code = %s", (code,), fetch="one")
    if not existing:
        return jsonify({"ok": False, "error": "Không tìm thấy hiện vật này trong CSDL."}), 404

    new_status = "approved" if action == "approve" else "rejected"
    cat = (body.get("cat") or existing["cat"]).strip()
    title = (body.get("title") or existing["title"]).strip()[:80]
    desc = (body.get("desc") or existing["description"]).strip()[:320]
    admin_name = (body.get("adminName") or "Ban Quản Trị").strip()[:60]
    reviewed_at = datetime.now().strftime("%d/%m/%Y %H:%M")
    reviewed_ts = int(time.time() * 1000)

    query_db(
        """
        UPDATE exhibits
        SET status = %s, cat = %s, title = %s, description = %s, reviewed_at = %s, reviewed_by = %s, reviewed_ts = %s
        WHERE code = %s
        """,
        (new_status, cat, title, desc, reviewed_at, admin_name, reviewed_ts, code),
        fetch="none",
    )
    updated = query_db("SELECT * FROM exhibits WHERE code = %s", (code,), fetch="one")
    return jsonify({"ok": True, "item": serialize_exhibit(updated)})


@app.after_request
def add_cache_headers(resp):
    p = request.path or "/"
    if p == "/" or p.endswith((".html", ".js", ".css")):
        resp.headers["Cache-Control"] = "no-cache, must-revalidate"
    elif p.startswith("/public/"):
        resp.headers["Cache-Control"] = "public, max-age=604800"
    return resp


# =========================================================================
# STATIC SPA ROUTING
# =========================================================================
@app.get("/")
def serve_root():
    return send_from_directory(str(ROOT_DIR), "index.html")


@app.errorhandler(404)
def fallback_404(err):
    if request.path.startswith("/api/"):
        return jsonify({"ok": False, "error": "API endpoint not found"}), 404
    return send_from_directory(str(ROOT_DIR), "index.html")


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8080"))
    app.run(host="127.0.0.1", port=port, debug=False)

