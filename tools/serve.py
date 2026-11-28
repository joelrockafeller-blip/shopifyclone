"""Serve the clone at http://127.0.0.1:4190 for local use and the tools/verify-*.cjs tests.

Run from the project root: python tools/serve.py
Python's plain `http.server` refuses connections when a page asks for dozens of files at once (its queue holds 5),
which drops scripts at random and fails tests; this one threads every request and queues up to 512.
"""
import functools
import http.server
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 512


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Always fetch fresh files, so an edit shows up on the next reload.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    Server.extensions_map = Handler.extensions_map
    Handler.extensions_map.update({".js": "text/javascript", ".mjs": "text/javascript", ".webp": "image/webp", ".svg": "image/svg+xml"})
    # Loopback only: the clone reuses Shopify's brand and must never be reachable from other machines.
    # Port 4190, so the Rainbet project's server (4173) and the TradingView clone (4180) can run at the same time.
    host, port = "127.0.0.1", 4190
    server = Server((host, port), functools.partial(Handler, directory=ROOT))
    print("Serving", ROOT, "at http://%s:%d" % (host, port))
    server.serve_forever()
