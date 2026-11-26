# Servidor local para probar (npm start). Igual que `python3 -m http.server`, pero sin caché:
# así el navegador siempre carga lo último que se guardó. Solo en esta compu (el juego es para PC).
import http.server

class SinCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    # Las páginas de dev/ guardan aquí tus notas (me gusta / rehacer) para que Claude las lea.
    # Solo acepta archivos dev/notas-<nombre>.json.
    def do_POST(self):
        import re, json, os
        m = re.fullmatch(r'/guardar-notas/([a-z0-9-]+)', self.path)
        if not m:
            self.send_error(404); return
        largo = int(self.headers.get('Content-Length', 0))
        if largo > 200_000:
            self.send_error(413); return
        datos = self.rfile.read(largo)
        try:
            json.loads(datos)
        except ValueError:
            self.send_error(400); return
        ruta = os.path.join('dev', f'notas-{m.group(1)}.json')
        with open(ruta, 'wb') as f:
            f.write(datos)
        self.send_response(204); self.end_headers()

PUERTO = 5175
print(f'Islas:  http://localhost:{PUERTO}', flush=True)
http.server.ThreadingHTTPServer(('127.0.0.1', PUERTO), SinCache).serve_forever()
