# TrickToolDev x ThZeFoy Team — SSVIP PRO

Công cụ tổng hợp tối ưu cho **Termux (Android ARM64)** với giao diện **Cyberpunk Neon Dashboard**, màn hình `Loading...`, chế độ **Eco Mode (treo mát máy & nhẹ RAM)** và bộ AI phân tích tốc độ cao.

## Yêu cầu môi trường
- **Tất cả Python 3 (3.7 – 3.14+)** trên **Termux (Android)**, Linux, Windows, macOS
- Bản **Ultra Native `.so`** tối ưu riêng cho **Termux ARM64 (Python 3.14)**; mọi phiên bản Python và nền tảng khác tự động chạy bản **Standalone** đa nền tảng (tự động cài thư viện thiếu khi khởi chạy)

## Cài đặt nhanh trên Termux

```bash
pkg update && pkg upgrade -y
pkg install python git -y
git clone https://github.com/ThuyenElyza/TrickToolDev-x-ThZeFoy.git
cd TrickToolDev-x-ThZeFoy
pip install -r requirements.txt
```

## Cách chạy

- **Chạy trực tiếp qua link GitHub (1 dòng lệnh trên Termux, không cần git clone):**
  ```bash
  curl -sL https://raw.githubusercontent.com/ThuyenElyza/TrickToolDev-x-ThZeFoy/main/run_ttd.py | python
  ```
- **Hoặc tải Launcher tự động cập nhật từ GitHub (`run_ttd.py`):**
  ```bash
  curl -sLO https://raw.githubusercontent.com/ThuyenElyza/TrickToolDev-x-ThZeFoy/main/run_ttd.py && python run_ttd.py
  ```
- **Hoặc chạy trực tiếp từng file sau khi `git clone`:**
  - Bản Ultra Native (nhanh nhất, tự bung `.so`): `python trick_tool_dev_ultra.py`
  - Bản Standalone 1 file: `python trick_tool_dev_standalone.py`

## Tính năng chính
- **Vua Thoát Hiểm**: WebSocket real-time, 40 thuật toán AI, chế độ chống soi, chốt lời/cắt lỗ.
- **Vua Tốc Độ**: SprintRun 35 thuật toán AI, đếm ngược thích ứng, tracking tỷ lệ thắng.
- **Lotto (Auto & Manual)**: 10 AI + walk-forward backtest có cache tốc độ cao.
- **Canh Code**: Quét ngưỡng & nhập giftcode đa tài khoản song song.
- **Tổng hợp ví**: Quét số dư tất cả tài khoản đồng thời.
- **Cài đặt UI & Treo**: Đổi theme (`Cyber Neon`, `Hacker Matrix`, `Luxury VIP Gold`), bật/tắt Eco FPS, tự dọn rác RAM.
