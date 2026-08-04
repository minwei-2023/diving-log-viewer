"""启动本地 HTTPS 服务 (自签名证书), 使局域网设备也能使用 PWA Service Worker"""
import os, pathlib, datetime, subprocess, sys

PORT = 8443
DIR = pathlib.Path(__file__).parent
CERT = DIR / "cert.pem"
KEY  = DIR / "key.pem"

if not CERT.exists() or not KEY.exists():
    print("正在生成自签名证书...")
    subprocess.run([sys.executable, "-m", "pip", "install", "cryptography", "-q"], check=True)

    from cryptography import x509
    from cryptography.x509.oid import NameOID
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import rsa

    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "localhost")])
    cert = (
        x509.CertificateBuilder()
        .subject_name(name)
        .issuer_name(name)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(datetime.datetime.utcnow())
        .not_valid_after(datetime.datetime.utcnow() + datetime.timedelta(days=365))
        .add_extension(x509.SubjectAlternativeName([
            x509.DNSName("localhost"),
            x509.IPAddress(__import__("ipaddress").IPv4Address("192.168.1.17")),
        ]), critical=False)
        .sign(key, hashes.SHA256())
    )
    CERT.write_bytes(cert.public_bytes(serialization.Encoding.PEM))
    KEY.write_bytes(key.private_bytes(
        serialization.Encoding.PEM,
        serialization.PrivateFormat.TraditionalOpenSSL,
        serialization.NoEncryption(),
    ))
    print("证书已生成。")

# 在子进程中启动 HTTP 服务, 用 openssl 兼容方式处理 SSL
# 先尝试用纯 ssl 模块 (绕过 truststore)
SERVER_SCRIPT = f'''
import http.server, ssl, os, pathlib, socket, threading

os.chdir(r"{DIR}")
PORT = {PORT}
CERT = r"{CERT}"
KEY = r"{KEY}"

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

class Server(http.server.ThreadingHTTPServer):
    allow_reuse_address = True

httpd = Server(("0.0.0.0", PORT), Handler)

# 绕过 truststore: 手动创建 SSL socket
import ssl as _ssl
ctx = _ssl.SSLContext(_ssl.PROTOCOL_TLS_SERVER)
ctx.load_cert_chain(CERT, KEY)

# 替换 wrap_socket 避免 truststore 拦截
_orig_wrap = _ssl.SSLContext.wrap_socket
def _safe_wrap(self, sock, server_side=False, do_handshake_on_connect=True, suppress_ragged_eofs=True, server_hostname=None):
    raw = self._ctx.wrap_socket(sock, server_side=server_side) if hasattr(self, '_ctx') else sock
    return raw
# 直接操作底层
raw_ctx = ctx._ctx  # bypass
sock = httpd.socket
ssl_sock = ctx.wrap_socket(sock, server_side=True)
httpd.socket = ssl_sock
httpd.server_address = ssl_sock.getsockname()

print(f"HTTPS 服务已启动: https://localhost:{PORT}")
print(f"手机访问: https://192.168.1.17:{PORT}")
print("手机首次打开提示证书不受信任, 点「高级」→「继续访问」即可。")
httpd.serve_forever()
'''

# 用 -I 忽略用户 site-packages (避免 truststore 干扰)
proc = subprocess.Popen(
    [sys.executable, "-I", "-c", SERVER_SCRIPT],
    stdout=subprocess.PIPE, stderr=subprocess.PIPE
)

import time
time.sleep(3)

if proc.poll() is not None:
    err = proc.stderr.read().decode()
    print(f"启动失败: {err}")
else:
    print("HTTPS 服务已启动，按 Ctrl+C 停止")
    try:
        proc.wait()
    except KeyboardInterrupt:
        proc.terminate()
        print("\n服务已停止。")
