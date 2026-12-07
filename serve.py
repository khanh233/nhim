# -*- coding: utf-8 -*-
"""May chu nho chay tren may tinh cho app "Nhim hoc bai".

- Phuc vu giao dien app (thu muc app/) va cac file sach PDF trong thu muc goc.
- /api/books : danh sach file PDF (quet ca thu muc con).
- /api/data  : doc / ghi du lieu hoc tap (ghi chu, bai tap, the nho) vao _du-lieu/data.json.

Mac dinh chi lang nghe tren 127.0.0.1 nen may khac trong mang khong truy cap duoc.
--lan : cho dien thoai / may khac cung Wi-Fi mo app. Phai co ma bi mat (luu trong
        _du-lieu/ma-wifi.txt) o duong link lan dau, sau do trinh duyet nho bang cookie.
Chay:  python app/serve.py [thu_muc_sach] [--port 8777] [--no-browser] [--lan]
"""
import base64
import datetime
import http.server
import re
import json
import os
import secrets
import shutil
import socket
import sys
import threading
import urllib.parse
import webbrowser

APP_DIR = os.path.dirname(os.path.abspath(__file__))
PORT = 8777
OPEN_BROWSER = True
LAN = False
_pos = []
_argv = sys.argv[1:]
while _argv:
    a = _argv.pop(0)
    if a == "--port":
        PORT = int(_argv.pop(0))
    elif a == "--no-browser":
        OPEN_BROWSER = False
    elif a == "--lan":
        LAN = True
    else:
        _pos.append(a)
ROOT = os.path.abspath(_pos[0]) if _pos else os.path.dirname(APP_DIR)

DATA_DIR = os.path.join(ROOT, "_du-lieu")
DATA_FILE = os.path.join(DATA_DIR, "data.json")
BACKUP_DIR = os.path.join(DATA_DIR, "sao-luu")
CLIP_DIR = os.path.join(DATA_DIR, "anh")
SKIP_DIRS = {"app", "_du-lieu", "_goi-cap-nhat", "_sao-luu-truoc-cap-nhat", ".git", "node_modules"}
KEEP_BACKUPS = 30
KEY_FILE = os.path.join(DATA_DIR, "ma-wifi.txt")
lock = threading.Lock()


def lan_key():
    """Ma bi mat cho che do Wi-Fi: tao 1 lan, giu nguyen de dien thoai luu dau trang duoc."""
    os.makedirs(DATA_DIR, exist_ok=True)
    if os.path.exists(KEY_FILE):
        k = open(KEY_FILE, encoding="utf-8").read().strip()
        if re.fullmatch(r"[a-z0-9]{8,32}", k):
            return k
    k = secrets.token_hex(4)
    with open(KEY_FILE, "w", encoding="utf-8") as f:
        f.write(k)
    return k


def lan_ip():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("10.255.255.255", 1))  # khong gui goi tin nao, chi de biet IP trong mang
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"


KEY = lan_key() if LAN else None


def list_books():
    books = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        rel_dir = os.path.relpath(dirpath, ROOT)
        if rel_dir == ".":
            dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".")]
        else:
            dirnames[:] = [d for d in dirnames if not d.startswith(".")]
        for name in filenames:
            if not name.lower().endswith(".pdf"):
                continue
            full = os.path.join(dirpath, name)
            rel = os.path.relpath(full, ROOT).replace(os.sep, "/")
            st = os.stat(full)
            books.append({"path": rel, "name": name, "size": st.st_size, "mtime": int(st.st_mtime)})
    books.sort(key=lambda b: b["path"].lower())
    return books


def read_data():
    if not os.path.exists(DATA_FILE):
        return {}
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


class Conflict(Exception):
    pass


def write_data(obj, base=None):
    os.makedirs(BACKUP_DIR, exist_ok=True)
    with lock:
        # Chong ghi de: neu thiet bi khac da luu ban moi hon ban ma trang nay da tai ve -> tu choi.
        if base is not None and os.path.exists(DATA_FILE):
            try:
                cur = int(read_data().get("updatedAt") or 0)
            except Exception:
                cur = 0
            if cur > base:
                raise Conflict()
        # Moi ngay giu 1 ban sao luu (ban dau tien trong ngay), giu toi da KEEP_BACKUPS ngay.
        if os.path.exists(DATA_FILE):
            day = datetime.date.today().isoformat()
            bk = os.path.join(BACKUP_DIR, "data-%s.json" % day)
            if not os.path.exists(bk):
                shutil.copy2(DATA_FILE, bk)
            olds = sorted(f for f in os.listdir(BACKUP_DIR) if f.startswith("data-"))
            for f in olds[:-KEEP_BACKUPS]:
                os.remove(os.path.join(BACKUP_DIR, f))
        tmp = DATA_FILE + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(obj, f, ensure_ascii=False, indent=1)
        os.replace(tmp, DATA_FILE)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def log_message(self, fmt, *a):
        pass

    def list_directory(self, path):  # khong cho xem danh sach file trong thu muc
        self.send_error(404)
        return None

    def is_local(self):
        return self.client_address[0] in ("127.0.0.1", "::1")

    def allowed(self):
        """May khac trong Wi-Fi phai co ma (?k=... lan dau, sau do la cookie)."""
        if self.is_local():
            return True
        if not LAN:
            return False
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        if q.get("k", [""])[0] == KEY:
            return True
        for part in self.headers.get("Cookie", "").split(";"):
            if part.strip() == "nhim_k=" + KEY:
                return True
        return False

    def translate_path(self, path):
        p = urllib.parse.unquote(urllib.parse.urlparse(path).path)
        if p == "/app" or p.startswith("/app/"):
            sub = p[len("/app"):].lstrip("/")
            parts = [s for s in sub.split("/") if s and s not in (".", "..")]
            return os.path.join(APP_DIR, *parts)
        return super().translate_path(path)

    def end_headers(self):
        if not self.path.lower().split("?")[0].endswith(".pdf"):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def deny(self):
        body = "Can ma truy cap. Hay mo dung duong link hien trong cua so Mo-app tren may tinh.".encode("utf-8")
        self.send_response(403)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if not self.allowed():
            return self.deny()
        p = urllib.parse.urlparse(self.path).path
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        if p == "/" or (LAN and q.get("k", [""])[0] == KEY):
            self.send_response(302)
            if LAN and q.get("k", [""])[0] == KEY:
                self.send_header("Set-Cookie", "nhim_k=%s; Path=/; Max-Age=31536000; SameSite=Strict" % KEY)
            self.send_header("Location", "/app/")
            self.end_headers()
            return
        if p == "/api/books":
            return self.send_json(list_books())
        if p == "/api/data":
            try:
                return self.send_json(read_data())
            except Exception as e:  # file hong
                return self.send_json({"error": str(e)}, 500)
        return super().do_GET()

    def do_POST(self):
        if not self.allowed():
            return self.send_json({"error": "forbidden"}, 403)
        p = urllib.parse.urlparse(self.path).path
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        if p not in ("/api/data", "/api/clip"):
            return self.send_json({"error": "not found"}, 404)
        # Chi nhan yeu cau tu chinh app (chong trang web la gui du lieu vao).
        origin = self.headers.get("Origin", "")
        host = (self.headers.get("Host", "") or "").split(":")[0]
        if origin and urllib.parse.urlparse(origin).hostname not in ("127.0.0.1", "localhost", host):
            return self.send_json({"error": "forbidden"}, 403)
        try:
            n = int(self.headers.get("Content-Length", "0"))
            obj = json.loads(self.rfile.read(n).decode("utf-8"))
            if not isinstance(obj, dict):
                raise ValueError("data must be an object")
            if p == "/api/data":
                base = q.get("base", [""])[0]
                try:
                    write_data(obj, int(base) if base.isdigit() else None)
                except Conflict:
                    return self.send_json({"error": "conflict"}, 409)
                return self.send_json({"ok": True})
            # /api/clip : luu anh doan cat tu trang sach
            cid = str(obj.get("id", ""))
            if not re.fullmatch(r"[a-z0-9]{6,40}", cid):
                raise ValueError("bad id")
            url = str(obj.get("dataUrl", ""))
            prefix = "data:image/jpeg;base64,"
            if not url.startswith(prefix):
                raise ValueError("need jpeg data url")
            raw = base64.b64decode(url[len(prefix):])
            os.makedirs(CLIP_DIR, exist_ok=True)
            with open(os.path.join(CLIP_DIR, cid + ".jpg"), "wb") as f:
                f.write(raw)
            return self.send_json({"ok": True, "src": "/_du-lieu/anh/%s.jpg" % cid})
        except Exception as e:
            return self.send_json({"error": str(e)}, 400)


def port_in_use(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(("127.0.0.1", port)) == 0


def main():
    url = "http://localhost:%d/app/" % PORT
    if port_in_use(PORT):
        print("App dang chay san. Mo trinh duyet:", url)
        if OPEN_BROWSER:
            webbrowser.open(url)
        return
    srv = http.server.ThreadingHTTPServer(("0.0.0.0" if LAN else "127.0.0.1", PORT), Handler)
    print("=" * 60)
    print("  NHIM HOC BAI dang chay tai:", url)
    print("  Thu muc sach:", ROOT)
    if LAN:
        print("")
        print("  DIEN THOAI (cung Wi-Fi) mo duong link nay:")
        print("     http://%s:%d/?k=%s" % (lan_ip(), PORT, KEY))
        print("  (Mo 1 lan, sau do luu dau trang / them vao man hinh chinh.)")
        print("  Neu dien thoai khong vao duoc: cho phep Python qua Windows Firewall (mang Private).")
    print("")
    print("  DUNG TAT CUA SO NAY khi dang hoc (tat = dong app).")
    print("=" * 60)
    if OPEN_BROWSER:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
