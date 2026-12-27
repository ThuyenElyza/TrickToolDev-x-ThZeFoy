# TrickToolDev x ThZeFoy Team — SSVIP PRO (`TTD x TZF TEAM TOOL`)

Công cụ Python đa nền tảng tối ưu cho **Termux (Android)** và PC với giao diện **Cyberpunk Neon Dashboard**, màn hình `Loading...`, chế độ **Eco Mode (treo mát máy & nhẹ RAM)** và bộ AI phân tích tốc độ cao.

🌐 **Trang hướng dẫn chi tiết (HTML / GitHub Pages)**: https://thuyenelyza.github.io/TrickToolDev-x-ThZeFoy/

> ⚠️ **Lưu ý quan trọng**: **App Game Tool (APK 13,3 MB)** của ThZeFoy Team và **Tool Python Termux** là **2 bản khác biệt nhau** (App Android cài bấm trực tiếp không cần lệnh; Tool Termux chạy Python CLI nhiều thuật toán AI chuyên sâu & tự đồng bộ từ GitHub).

## Link tải & Cộng đồng chính thức
- **Tải Termux F-Droid (`com.termux_1022.apk`)**: https://f-droid.org/repo/com.termux_1022.apk
- **Tải App Game Tool — ThZefOy Team (13,3 MB)**: https://appteka.store/app/120r353729
- **Nhóm Zalo 1**: https://zalo.me/g/1tye8lhhshlzk7ee2ovy
- **Nhóm Zalo 2**: https://zalo.me/g/0gwfyh9ajgboeltq3jhn

## Yêu cầu môi trường (Bản Tool Python)
- **Tất cả Python 3 (3.7 – 3.14+)** trên **Termux (Android)**, Linux, Windows, macOS
- Bản **Ultra Native `.so`** tối ưu riêng cho **Termux ARM64 (Python 3.14)**; mọi phiên bản Python và nền tảng khác tự động chạy bản **Standalone** đa nền tảng (tự động cài thư viện thiếu khi khởi chạy)

## Cài đặt nhanh trên Termux

```bash
pkg update && pkg upgrade -y
pkg install python git curl -y
pip install rich requests pytz websocket-client pycryptodome
```

Hoặc clone toàn bộ repo:
```bash
git clone https://github.com/ThuyenElyza/TrickToolDev-x-ThZeFoy.git
cd TrickToolDev-x-ThZeFoy
pip install -r requirements.txt
```

## Cách chạy

- **Tải & chạy Launcher tự động cập nhật từ GitHub (`run_ttd.py` — khuyên dùng):**
  ```bash
  curl -sLO https://raw.githubusercontent.com/ThuyenElyza/TrickToolDev-x-ThZeFoy/main/run_ttd.py && python run_ttd.py
  ```
- **Mở lại những lần sau:**
  ```bash
  python run_ttd.py
  ```
- **Hoặc chạy trực tiếp từng file sau khi `git clone`:**
  - Bản Ultra Native (Termux ARM64 Python 3.14, tự bung `.so`): `python trick_tool_dev_ultra.py`
  - Bản Standalone 1 file (mọi Python 3.7 – 3.14+): `python trick_tool_dev_standalone.py`

## Tính năng chính
- **Vua Thoát Hiểm**: WebSocket real-time, 40 thuật toán AI, chế độ chống soi, chốt lời/cắt lỗ.
- **Vua Tốc Độ**: SprintRun 35 thuật toán AI, đếm ngược thích ứng, tracking tỷ lệ thắng.
- **Lotto (Auto & Manual)**: 10 AI + walk-forward backtest có cache tốc độ cao.
- **Canh Code**: Quét ngưỡng & nhập giftcode đa tài khoản song song.
- **Tổng hợp ví**: Quét số dư tất cả tài khoản đồng thời.
- **Cài đặt UI & Treo**: Đổi theme (`Cyber Neon`, `Hacker Matrix`, `Luxury VIP Gold`), bật/tắt Eco FPS, tự dọn rác RAM.
