#!/usr/bin/env python3
"""Web Stacker import helper.

Browsers refuse to let a web page read another site's HTML. Run this on your own computer
and Web Stacker's "Import from a website" can fetch pages through it:

    python3 tools/ws-proxy.py            # listens on http://127.0.0.1:8787

It only answers requests from this computer, only fetches http(s) pages, and only returns
HTML. Nothing is stored. Stop it with Ctrl+C.
"""
import http.server, ipaddress, socket, sys, urllib.parse, urllib.request

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8787
MAX = 8 * 1024 * 1024


def public_host(host):
    try:
        for info in socket.getaddrinfo(host, None):
            ip = ipaddress.ip_address(info[4][0])
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
                return False
        return True
    except Exception:
        return False


class H(http.server.BaseHTTPRequestHandler):
    def send(self, code, body, ctype="text/plain; charset=utf-8"):
        self.send_response(code)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send(204, b"")

    def do_GET(self):
        q = urllib.parse.urlparse(self.path)
        if q.path != "/fetch":
            return self.send(200, b"Web Stacker import helper is running.")
        url = (urllib.parse.parse_qs(q.query).get("url") or [""])[0]
        u = urllib.parse.urlparse(url)
        if u.scheme not in ("http", "https") or not u.hostname or not public_host(u.hostname):
            return self.send(400, b"Give a public http(s) address.")
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (WebStacker import helper)", "Accept": "text/html"})
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                if "html" not in r.headers.get("Content-Type", "text/html"):
                    return self.send(415, b"That address is not an HTML page.")
                body = r.read(MAX)
                charset = r.headers.get_content_charset() or "utf-8"
                final = r.geturl()
        except Exception as e:
            return self.send(502, ("Could not fetch: %s" % e).encode())
        html = body.decode(charset, "replace")
        meta = '<meta name="ws-source" content="%s">' % final.replace('"', "%22")
        self.send(200, (meta + html).encode("utf-8"), "text/html; charset=utf-8")

    def log_message(self, *a):
        sys.stderr.write("fetch %s\n" % (a[1] if len(a) > 1 else ""))


if __name__ == "__main__":
    print("Web Stacker import helper on http://127.0.0.1:%d  (Ctrl+C to stop)" % PORT)
    http.server.ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
