"""Local development server for npm run serve."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import partial
from urllib.request import urlopen
import sys


class PreviewServer(ThreadingHTTPServer):
    # Chrome can queue a full module graph before the first response.
    request_queue_size = 128


class PreviewHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        # Mirror Firebase Hosting's reserved config endpoint for online play.
        if self.path != "/__/firebase/init.json":
            return super().do_GET()
        try:
            with urlopen("https://ironhold-game.web.app/__/firebase/init.json", timeout=10) as response:
                config = response.read()
        except OSError:
            self.send_error(502, "Firebase unavailable")
            return
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(config)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(config)


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    handler = partial(PreviewHandler, directory=str(root))
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    with PreviewServer(("127.0.0.1", port), handler) as server:
        print(f"Ironhold at http://127.0.0.1:{port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
