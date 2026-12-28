#!/usr/bin/env python3
"""
Công cụ Python đổi nhanh User-Id & Secret-Key (keyid) cho HTML Check Code GitHub Pages (/code/ABC).
Hỗ trợ:
  1) Chế độ tương tác:
       python set_head_key.py
  2) Dán thẳng chuỗi Head:
       python set_head_key.py "cua=1&userId=3431527&secretKey=046c8797..."
  3) Truyền cờ trực tiếp:
       python set_head_key.py --userid 3431527 --keyid 046c8797...
  4) Xem cấu hình hiện tại / Test check 1 mã code:
       python set_head_key.py --show
       python set_head_key.py --test adminthzefoy2
"""

import argparse
import json
import os
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request


def locate_repo_dir():
    here = os.path.dirname(os.path.abspath(__file__))
    candidates = [
        here,
        os.path.join(here, "release_ttd"),
        os.path.expanduser("~/release_ttd"),
    ]
    for c in candidates:
        if os.path.isfile(os.path.join(c, "code-viewer.js")):
            return c
    return here


def parse_head_string(raw, base):
    out = dict(base)
    s = (raw or "").strip()
    if "?" in s:
        s = s.split("?", 1)[1]
    for pair in re.split(r"[&\n;,]", s):
        if "=" not in pair:
            continue
        k, v = pair.split("=", 1)
        k = k.strip().lower()
        v = urllib.parse.unquote(v.strip())
        if k in ("userid", "user_id", "uid", "user-id"):
            out["userId"] = v
        elif k in ("secretkey", "secret_key", "key", "keyid", "key_id", "user-secret-key"):
            out["secretKey"] = v
        elif k == "cua":
            out["cua"] = v
        elif k in ("country", "country_code", "country-code"):
            out["country"] = v.lower()
    return out


def load_config(repo_dir):
    cfg_path = os.path.join(repo_dir, "head_config.json")
    default_cfg = {
        "cua": "1",
        "userId": "3431527",
        "secretKey": "046c879765c93c1b3a906de31e9f61880577d4e9fe5c0693273d86cc8ff9f37e",
        "country": "vn",
        "updated_at": int(time.time()),
    }
    if os.path.isfile(cfg_path):
        try:
            with open(cfg_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            default_cfg.update(data)
        except Exception:
            pass
    return default_cfg


def save_config(repo_dir, cfg):
    cfg["updated_at"] = int(time.time())
    cfg_path = os.path.join(repo_dir, "head_config.json")
    with open(cfg_path, "w", encoding="utf-8") as f:
        json.dump(cfg, f, indent=2, ensure_ascii=False)
        f.write("\n")

    js_path = os.path.join(repo_dir, "code-viewer.js")
    if os.path.isfile(js_path):
        with open(js_path, "r", encoding="utf-8") as f:
            js = f.read()
        block = (
            "/* === XW_HEAD_CONFIG_START === */\n"
            "  var DEFAULT_HEAD = {\n"
            f'    cua: {json.dumps(str(cfg.get("cua", "1")))},\n'
            f'    userId: {json.dumps(str(cfg["userId"]))},\n'
            f'    secretKey: {json.dumps(str(cfg["secretKey"]))},\n'
            f'    country: {json.dumps(str(cfg.get("country", "vn")))}\n'
            "  };\n"
            "  /* === XW_HEAD_CONFIG_END === */"
        )
        new_js, n = re.subn(
            r"/\* === XW_HEAD_CONFIG_START === \*/.*?/\* === XW_HEAD_CONFIG_END === \*/",
            block,
            js,
            flags=re.S,
        )
        if n > 0:
            with open(js_path, "w", encoding="utf-8") as f:
                f.write(new_js)


def test_head_on_xworld(cfg, code="adminthzefoy2"):
    url = "https://web3task.3games.io/v1/task/redcode/detail"
    payload = json.dumps({
        "code": code,
        "os_ver": "android",
        "platform": "h5",
        "appname": "app",
    }).encode("utf-8")
    req = urllib.request.Request(url, data=payload, method="POST")
    req.add_header("Content-Type", "application/json; charset=UTF-8")
    req.add_header("Origin", "https://xworld.info")
    req.add_header("Country-Code", cfg.get("country", "vn"))
    req.add_header("Xb-Language", "vi-VN")
    req.add_header("User-Login", "login_v2")
    req.add_header("User-Id", str(cfg["userId"]))
    req.add_header("User-Secret-Key", str(cfg["secretKey"]))
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            body = json.loads(resp.read().decode("utf-8", errors="ignore"))
        if body.get("code") == 0 and body.get("data"):
            d = body["data"]
            print(
                f"[✓] XWorld LIVE OK! Code={d.get('code')} | "
                f"{d.get('ad_show_value') or d.get('value')} {str(d.get('currency','build')).upper()} | "
                f"Progress={d.get('progress')}/{d.get('user_cnt')} | Owner={d.get('nickname')}"
            )
            return True
        print(f"[!] Server trả lời: code={body.get('code')} message={body.get('message')}")
        return False
    except Exception as e:
        print(f"[!] Không kiểm tra được XWorld: {e}")
        return False


def git_push(repo_dir, uid):
    if not os.path.isdir(os.path.join(repo_dir, ".git")):
        print("[!] Thư mục không có .git, bỏ qua push.")
        return False
    try:
        subprocess.run(["git", "-C", repo_dir, "add", "head_config.json", "code-viewer.js"], check=True)
        diff = subprocess.run(["git", "-C", repo_dir, "diff", "--cached", "--quiet"])
        if diff.returncode == 0:
            print("[=] Không có thay đổi mới để push.")
            return True
        subprocess.run(
            ["git", "-C", repo_dir, "commit", "-m", f"Update HTML check-code Head UID {uid}"],
            check=True,
        )
        subprocess.run(["git", "-C", repo_dir, "push", "origin", "main"], check=True)
        print("[✓] Đã đẩy Head mới lên GitHub Pages thành công!")
        return True
    except Exception as e:
        print(f"[!] Lỗi git push: {e}")
        return False


def main():
    parser = argparse.ArgumentParser(
        description="Đổi nhanh userId & secretKey (keyid) cho trang HTML Check Code GitHub (/code/ABC)."
    )
    parser.add_argument("head_str", nargs="?", help="Chuỗi nhanh: cua=1&userId=...&secretKey=...")
    parser.add_argument("--userid", "--uid", "--user-id", dest="userid", help="User-Id mới")
    parser.add_argument("--keyid", "--key", "--secretkey", dest="keyid", help="Secret-Key (keyid) mới")
    parser.add_argument("--cua", dest="cua", help="Giá trị cua (mặc định 1)")
    parser.add_argument("--country", dest="country", help="Country-Code (mặc định vn)")
    parser.add_argument("--show", action="store_true", help="Xem userId & keyid hiện tại")
    parser.add_argument("--test", nargs="?", const="adminthzefoy2", help="Test kiểm tra mã code live")
    parser.add_argument("--no-push", action="store_true", help="Chỉ lưu local, không git push lên GitHub")
    args = parser.parse_args()

    repo_dir = locate_repo_dir()
    cfg = load_config(repo_dir)

    if args.show:
        print("=== CẤU HÌNH HEAD HTML HIỆN TẠI ===")
        print(f"Repo     : {repo_dir}")
        print(f"userId   : {cfg.get('userId')}")
        print(f"secretKey: {cfg.get('secretKey')}")
        print(f"cua      : {cfg.get('cua')}")
        print(f"country  : {cfg.get('country')}")
        return

    if args.test and not (args.head_str or args.userid or args.keyid):
        test_head_on_xworld(cfg, args.test)
        return

    changed = False
    if args.head_str:
        cfg = parse_head_string(args.head_str, cfg)
        changed = True
    if args.userid:
        cfg["userId"] = args.userid.strip()
        changed = True
    if args.keyid:
        cfg["secretKey"] = args.keyid.strip()
        changed = True
    if args.cua:
        cfg["cua"] = args.cua.strip()
        changed = True
    if args.country:
        cfg["country"] = args.country.strip().lower()
        changed = True

    if not changed:
        print("=== ĐỔI USERID & KEYID CHO HTML CHECK CODE (/code/ABC) ===")
        print(f"Hiện tại -> userId: {cfg.get('userId')} | keyid: {str(cfg.get('secretKey',''))[:16]}...")
        print("Dán chuỗi 'cua=1&userId=...&secretKey=...' HOẶC bấm Enter để nhập từng dòng:")
        raw = input(">> Chuỗi Head (hoặc Enter): ").strip()
        if raw:
            cfg = parse_head_string(raw, cfg)
        else:
            u = input(f">> Nhập userId [{cfg.get('userId')}]: ").strip()
            k = input(">> Nhập keyid / secretKey (Enter để giữ cũ): ").strip()
            c = input(f">> Nhập cua [{cfg.get('cua', '1')}]: ").strip()
            if u:
                cfg["userId"] = u
            if k:
                cfg["secretKey"] = k
            if c:
                cfg["cua"] = c

    if not cfg.get("userId") or not cfg.get("secretKey"):
        print("[!] Thiếu userId hoặc secretKey!")
        sys.exit(1)

    save_config(repo_dir, cfg)
    print(f"[✓] Đã lưu head_config.json & code-viewer.js -> userId={cfg['userId']}")
    test_head_on_xworld(cfg, args.test or "adminthzefoy2")

    if not args.no_push:
        git_push(repo_dir, cfg["userId"])


if __name__ == "__main__":
    main()
