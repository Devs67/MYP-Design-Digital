"""Local preview server that behaves like GitHub Pages for clean URLs.

The site links pages without ".html" (myp4-5/criterion-a, not
myp4-5/criterion-a.html). GitHub Pages serves criterion-a.html for that
address; Python's plain http.server does not. This does the same lookup:

    /myp4-5/criterion-a   ->  myp4-5/criterion-a.html
    /myp4-5/              ->  myp4-5/index.html   (http.server already does this)

Run from the site folder:   py -3 design/serve.py 5500
"""
import http.server
import os
import sys
from urllib.parse import urlsplit


class CleanURLHandler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        local = super().translate_path(path)
        name = os.path.basename(urlsplit(path).path)
        if name and "." not in name and not os.path.exists(local) and os.path.isfile(local + ".html"):
            return local + ".html"
        return local

    def end_headers(self):
        # always check for a fresh copy, so an edit shows on the next load
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5500
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.chdir(root)
    with http.server.ThreadingHTTPServer(("", port), CleanURLHandler) as httpd:
        print(f"Serving {root} on http://localhost:{port} (clean URLs on)")
        httpd.serve_forever()
