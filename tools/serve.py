# Servidor local para probar (npm start). Igual que `python3 -m http.server`, pero sin caché:
# así el iPhone (por Wi-Fi) siempre carga lo último que se guardó en la Mac.
import http.server, socket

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

def ip_local():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('8.8.8.8', 80))
        return s.getsockname()[0]
    except OSError:
        return None
    finally:
        s.close()

PUERTO = 5175
ip = ip_local()
print(f'En esta Mac:  http://localhost:{PUERTO}', flush=True)
if ip:
    print(f'En el iPhone (mismo Wi-Fi):  http://{ip}:{PUERTO}', flush=True)
http.server.ThreadingHTTPServer(('0.0.0.0', PUERTO), SinCache).serve_forever()
