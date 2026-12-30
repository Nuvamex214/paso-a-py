# Comprueba el sitio ya publicado. Abre la dirección en un Chrome sin ventana, con un perfil temporal (no toca el
# Chrome de nadie), y revisa, hablando con él por su puerto de depuración, que la copia sin conexión se instala y que
# después el juego abre sin red (segundo arranque con un proxy muerto, como un teléfono en modo avión).
# Uso:  python3 herramientas/probar_publicado.py [dirección]
# No usa ningún módulo fuera de la biblioteca estándar. Hace falta Google Chrome instalado (ruta de macOS abajo).
import base64, json, os, shutil, socket, struct, subprocess, sys, tempfile, time, urllib.request
from urllib.parse import urlparse

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
URL = sys.argv[1] if len(sys.argv) > 1 else "https://nuvamex214.github.io/paso-a-py/"
PUERTO = 9333


class WS:
    def __init__(self, url):
        u = urlparse(url)
        self.s = socket.create_connection((u.hostname, u.port), timeout=60)
        clave = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall(("GET %s HTTP/1.1\r\nHost: %s:%d\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                        "Sec-WebSocket-Key: %s\r\nSec-WebSocket-Version: 13\r\n\r\n" % (u.path, u.hostname, u.port, clave)).encode())
        self.buf = b""
        while b"\r\n\r\n" not in self.buf:
            self.buf += self.s.recv(4096)
        cabecera, self.buf = self.buf.split(b"\r\n\r\n", 1)
        if b" 101 " not in cabecera.split(b"\r\n")[0]:
            raise RuntimeError("no aceptó la conexión: %r" % cabecera[:120])
        self.n = 0

    def _leer(self, n):
        while len(self.buf) < n:
            trozo = self.s.recv(65536)
            if not trozo:
                raise RuntimeError("conexión cerrada")
            self.buf += trozo
        dato, self.buf = self.buf[:n], self.buf[n:]
        return dato

    def enviar(self, texto):
        dato = texto.encode()
        cab = bytearray([0x81])
        n = len(dato)
        if n < 126:
            cab.append(0x80 | n)
        elif n < 65536:
            cab.append(0x80 | 126); cab += struct.pack(">H", n)
        else:
            cab.append(0x80 | 127); cab += struct.pack(">Q", n)
        m = os.urandom(4)
        self.s.sendall(bytes(cab) + m + bytes(b ^ m[i % 4] for i, b in enumerate(dato)))

    def recibir(self):
        partes = []
        while True:
            a, b = self._leer(2)
            fin, op, n = a & 0x80, a & 0x0F, b & 0x7F
            if n == 126:
                n = struct.unpack(">H", self._leer(2))[0]
            elif n == 127:
                n = struct.unpack(">Q", self._leer(8))[0]
            dato = self._leer(n)
            if op == 8:
                raise RuntimeError("el navegador cerró la conexión")
            if op == 9:
                continue
            partes.append(dato)
            if fin:
                return b"".join(partes).decode("utf-8", "replace")

    def pedir(self, metodo, params=None, sesion=None):
        self.n += 1
        mensaje = {"id": self.n, "method": metodo, "params": params or {}}
        if sesion:
            mensaje["sessionId"] = sesion
        self.enviar(json.dumps(mensaje))
        while True:
            r = json.loads(self.recibir())
            if r.get("id") == self.n:
                if "error" in r:
                    raise RuntimeError("%s: %s" % (metodo, r["error"]))
                return r.get("result", {})


def arrancar(extra, perfil):
    p = subprocess.Popen([CHROME, "--headless=new", "--remote-debugging-port=%d" % PUERTO, "--remote-allow-origins=*",
                          "--user-data-dir=" + perfil, "--no-first-run", "--no-default-browser-check", "--disable-extensions",
                          "--disable-background-networking"] + extra + ["about:blank"],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(100):
        try:
            info = json.loads(urllib.request.urlopen("http://127.0.0.1:%d/json/version" % PUERTO, timeout=2).read())
            return p, info["webSocketDebuggerUrl"]
        except Exception:
            time.sleep(0.2)
    p.terminate()
    raise RuntimeError("Chrome no arrancó")


def pagina(ws):
    destinos = ws.pedir("Target.getTargets")["targetInfos"]
    d = [t for t in destinos if t["type"] == "page"][0]
    ses = ws.pedir("Target.attachToTarget", {"targetId": d["targetId"], "flatten": True})["sessionId"]
    ws.pedir("Page.enable", sesion=ses)
    ws.pedir("Runtime.enable", sesion=ses)
    ws.pedir("Emulation.setDeviceMetricsOverride", {"width": 375, "height": 812, "deviceScaleFactor": 3, "mobile": True}, ses)
    return ses


def evaluar(ws, ses, codigo):
    r = ws.pedir("Runtime.evaluate", {"expression": codigo, "awaitPromise": True, "returnByValue": True}, ses)
    if "exceptionDetails" in r:
        return {"error": r["exceptionDetails"].get("exception", {}).get("description", str(r["exceptionDetails"]))[:300]}
    return r["result"].get("value")


CON_RED = """(async () => {
  const listo = await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(() => r(null), 45000))]);
  await new Promise(r => setTimeout(r, 2500));
  const llaves = await caches.keys();
  const version = llaves.find(k => /^paso-a-py-v\\d+$/.test(k));
  const n = version ? (await (await caches.open(version)).keys()).length : 0;
  return { copiaLista: listo ? (listo.active ? listo.active.state : 'sin activo') : 'no quedó lista en 45 s', controla: !!navigator.serviceWorker.controller,
    caches: llaves, archivosGuardados: n, aviso: (document.querySelector('#pie-conexion') || {}).textContent || '',
    unidadesPython: document.querySelectorAll('.unidad').length, linux: !!(window.PASO && window.PASO.linux && window.PASO.linux.length === 8), sonido: !!window.PASO_SONIDO };
})()"""

SIN_RED = """(async () => {
  const pausa = ms => new Promise(r => setTimeout(r, ms));
  const red = await fetch('sw.js?sinred=' + Date.now(), { cache: 'no-store' }).then(r => 'HAY RED (' + r.status + ')', () => 'sin red');
  const python = document.querySelectorAll('.unidad').length;
  const boton = document.querySelector('.tope [data-accion="curso"][data-id="linux"]');
  if (boton) boton.click();
  await pausa(300);
  const linux = document.querySelectorAll('.unidad').length;
  const t = document.querySelector('.pestanas [data-accion="terminal"]');
  let salida = 'sin pestaña Terminal';
  if (t) {
    t.click(); await pausa(400);
    const campo = document.querySelector('.term-campo');
    const teclear = x => { campo.value = x; campo.dispatchEvent(new Event('input', { bubbles: true })); campo.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); };
    teclear('echo hola | wc -c'); await pausa(200);
    salida = [...document.querySelectorAll('.term-sal')].map(x => x.innerText.trim()).slice(-1)[0];
  }
  return { red, controla: !!navigator.serviceWorker.controller, unidadesPython: python, unidadesLinux: linux, terminal: salida, sonido: !!window.PASO_SONIDO, titulo: document.title };
})()"""


def main():
    perfil = tempfile.mkdtemp(prefix="paso-a-py-chrome-")
    resultado = {}
    p, url = arrancar([], perfil)
    try:
        ws = WS(url)
        ses = pagina(ws)
        ws.pedir("Page.navigate", {"url": URL}, ses)
        time.sleep(4)
        resultado["con red"] = evaluar(ws, ses, CON_RED)
    finally:
        p.terminate(); p.wait(timeout=20)
    time.sleep(1.5)
    # Segundo arranque, mismo perfil, sin red de verdad: todo pedido sale por un proxy que no existe.
    p, url = arrancar(["--proxy-server=http://127.0.0.1:9"], perfil)
    try:
        ws = WS(url)
        ses = pagina(ws)
        ws.pedir("Page.navigate", {"url": URL}, ses)
        time.sleep(5)
        resultado["sin red"] = evaluar(ws, ses, SIN_RED)
    finally:
        p.terminate(); p.wait(timeout=20)
    shutil.rmtree(perfil, ignore_errors=True)
    print(json.dumps(resultado, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
