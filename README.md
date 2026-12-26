# TrickToolDev x ThZeFoy Team — SSVIP PRO

Công cụ tổng hợp tối ưu cho **Termux (Android ARM64)** với giao diện **Cyberpunk Neon Dashboard**, màn hình `Loading...`, chế độ **Eco Mode (treo mát máy & nhẹ RAM)** và bộ AI phân tích tốc độ cao.

## Yêu cầu môi trường
- **Android Termux** (bản F-Droid)
- **Python 3.14** (`aarch64` cho bản Ultra Native `.so`)

## Cài đặt nhanh trên Termux

```bash
pkg update && pkg upgrade -y
pkg install python git -y
git clone https://github.com/ThuyenElyza/TrickToolDev-x-ThZeFoy.git
cd TrickToolDev-x-ThZeFoy
pip install -r requirements.txt
```

## Cách chạy

- **Bản Ultra Native (khuyên dùng — khởi động nhanh & có Native Shield `.so`):**
  ```bash
  python trick_tool_dev_ultra.py
  ```
- **Bản Standalone 1 file (dự phòng thuần Python):**
  ```bash
  python trick_tool_dev_standalone.py
  ```

## Tính năng chính
- **Vua Thoát Hiểm**: WebSocket real-time, 40 thuật toán AI, chế độ chống soi, chốt lời/cắt lỗ.
- **Vua Tốc Độ**: SprintRun 35 thuật toán AI, đếm ngược thích ứng, tracking tỷ lệ thắng.
- **Lotto (Auto & Manual)**: 10 AI + walk-forward backtest có cache tốc độ cao.
- **Canh Code**: Quét ngưỡng & nhập giftcode đa tài khoản song song.
- **Tổng hợp ví**: Quét số dư tất cả tài khoản đồng thời.
- **Cài đặt UI & Treo**: Đổi theme (`Cyber Neon`, `Hacker Matrix`, `Luxury VIP Gold`), bật/tắt Eco FPS, tự dọn rác RAM.
