#!/usr/bin/env python3
"""Serve the built React app. Usage: python serve_dist.py"""
import http.server, socketserver, os

DIR = os.path.join(os.path.dirname(__file__), 'dist')
PORT = 4173
os.chdir(DIR)

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

print(f"OBC React app → http://localhost:{PORT}")
with socketserver.TCPServer(("", PORT), Handler) as httpd:
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("Stopped.")
