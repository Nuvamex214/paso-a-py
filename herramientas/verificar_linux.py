#!/usr/bin/env python3
"""Comprueba el curso de Linux de Paso a Py.

Cada pregunta que se puede ejecutar se corre dos veces: en la terminal simulada del juego (terminal.js)
y en un Linux de verdad. Las dos salidas deben coincidir con lo que la pregunta dice.

Uso, desde la carpeta del juego:
    python3 herramientas/verificar_linux.py            # usa las salidas reales ya guardadas
    python3 herramientas/verificar_linux.py --real     # ejecuta en Linux real lo que falte y lo guarda
    python3 herramientas/verificar_linux.py --ver ID   # muestra el detalle de una pregunta

Las salidas reales se guardan en herramientas/linux_real.json. Se obtuvieron en Ubuntu 24.04.1
(bash 5.2.21, coreutils 9.4, grep 3.11) con wandbox.org, un servicio público para ejecutar código.
Para usar otra máquina Linux: --guion N escribe el script de un lote y --pegar N lee su salida.
"""
import base64
import hashlib
import json
import re
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
JSC = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"
CACHE = RAIZ / "herramientas" / "linux_real.json"
CASA = "/home/ana"
LAB = "/home/wandbox/lab"          # raíz de mentira dentro de la máquina real
CASA_REAL = LAB + CASA
USUARIO_REAL = "wandbox"
POR_LOTE = 30
# Comandos cuya salida depende del equipo, necesitan teclado, red o permisos de administrador:
# esos casos solo se comprueban en la terminal simulada.
SOLO_SIMULADOR = {
    "sudo", "apt", "apt-get", "tree", "cowsay", "sl", "nano", "less", "more", "man", "python3", "python", "ping", "curl", "wget", "ssh",
    "top", "htop", "df", "free", "du", "ps", "kill", "id", "groups", "hostname", "date", "uname", "uptime", "history", "clear", "which", "env",
}


def cargar():
    archivos = sorted(p.name for p in RAIZ.glob("linux-u*.js"))
    if not archivos:
        sys.exit("No hay archivos linux-u*.js")
    r = subprocess.run([JSC, "herramientas/linux_esquema.js", "--"] + archivos, cwd=RAIZ, capture_output=True, text=True)
    formato = r.stdout.strip().splitlines()
    r2 = subprocess.run([JSC, "herramientas/linux_casos.js", "--"] + archivos, cwd=RAIZ, capture_output=True, text=True)
    if r2.returncode != 0 or not r2.stdout.strip().startswith("{"):
        sys.exit("No se pudieron generar los casos:\n" + r2.stdout[-3000:] + r2.stderr[-3000:])
    return formato, r.returncode, json.loads(r2.stdout)


# ---------- comparación ----------

RE_LS_L = re.compile(r"^([-dl][-rwxsStT]{9}\+? +\d+ +\S+ +\S+ +[\d.,]+[KMGT]? )(\w{3} [ \d]\d (?:[ \d]\d:\d\d| \d{4}))( .*)$")


def limpia(texto, flexible=False):
    """Quita lo que no se compara: la fecha de ls -l y los saltos de renglón del final.

    flexible: al comparar con la máquina real tampoco cuentan los espacios de relleno de ls -l ni el
    dueño de "..": allá la carpeta de arriba de la casa es del mismo usuario y en un equipo normal es de root.
    """
    def renglon(r):
        r = RE_LS_L.sub(r"\1FECHA\3", expandir_tabs(r))
        if flexible and "FECHA" in r:
            antes, despues = r.split("FECHA", 1)
            campos = antes.split()
            if despues == " .." and len(campos) >= 4:
                campos[2] = campos[3] = "?"
            r = " ".join(campos) + " FECHA" + despues
        return r
    # Los colores (ls --color en una terminal de verdad) tampoco se comparan: el simulador los pinta por su cuenta.
    texto = re.sub(r"\x1b\[[0-9;]*m", "", texto)
    return "\n".join(renglon(r) for r in texto.split("\n")).rstrip("\n")


def igual(a, b, orden_libre=False, flexible=False):
    a, b = limpia(a, flexible), limpia(b, flexible)
    if orden_libre:
        return sorted(a.split("\n")) == sorted(b.split("\n"))
    return a == b


def corta(ruta):
    return "~" if ruta == CASA else "~" + ruta[len(CASA):] if ruta.startswith(CASA + "/") else ruta


def cumple_meta(meta, res, caso):
    """Evalúa el objetivo (meta) con el resultado de una ejecución. Devuelve (cumple, motivo)."""
    est = res.get("estado", {})
    cmds = caso["cmds"]
    cwd = res["cwds"][-1] if cmds else res.get("cwd0", caso["cwd"])
    ultima = res["salidas"][-1] if cmds else ""
    faltas = []
    for p in meta.get("existe", []):
        if not est.get(p): faltas.append("no existe " + p)
    for p in meta.get("noExiste", []):
        if est.get(p): faltas.append("existe " + p)
    for p in meta.get("esDir", []):
        if not est.get(p) or est[p]["t"] != "d": faltas.append("no es carpeta " + p)
    for p in meta.get("esArchivo", []):
        if not est.get(p) or est[p]["t"] != "f": faltas.append("no es archivo " + p)
    # Igual que en terminal.js: no cuentan los espacios al final de un renglón, los Enter de más al final del archivo
    # ni que falte el último salto de renglón.
    sin_colas = lambda t: re.sub(r"\n+\Z", "", re.sub(r"(?m)[ \t]+$", "", t))
    compacto = lambda t: re.sub(r"\n{2,}", "\n", sin_colas(t))   # para «contiene», tampoco los renglones vacíos
    for p, v in meta.get("contenido", {}).items():
        if not est.get(p) or est[p]["t"] != "f" or sin_colas(est[p]["c"]) != sin_colas(v): faltas.append("contenido de %s = %r" % (p, est.get(p) and est[p]["c"]))
    for p, v in meta.get("contiene", {}).items():
        if not est.get(p) or est[p]["t"] != "f" or compacto(v) not in compacto(est[p]["c"]): faltas.append("%s no contiene %r" % (p, v))
    for p, v in meta.get("modo", {}).items():
        if not est.get(p) or est[p]["m"] != str(v): faltas.append("modo de %s = %s" % (p, est.get(p) and est[p]["m"]))
    if "cwd" in meta and cwd != meta["cwd"]: faltas.append("termina en " + cwd)
    esperadas = meta["salida"] if isinstance(meta.get("salida"), list) else [meta["salida"]] if "salida" in meta else None   # una lista: vale cualquiera
    if esperadas is not None and limpia(ultima) not in [v.rstrip("\n") for v in esperadas]: faltas.append("salida = %r" % ultima)
    if "salidaContiene" in meta and meta["salidaContiene"] not in ultima: faltas.append("salida sin %r" % meta["salidaContiene"])
    debe_salir_bien = meta.get("exito", bool(meta.get("usa")))
    if debe_salir_bien and (not cmds or res["codigos"][-1] != 0): faltas.append("el último comando terminó con error")
    usados = set(caso["sim"]["usados"][-1]) if cmds and caso.get("sim") else set()
    vistos = set(c for lista in caso["sim"]["usados"] for c in lista) if caso.get("sim") else set()
    for c in meta.get("usa", []):
        if caso.get("sim") and c not in usados: faltas.append("no usa " + c)
    for c in meta.get("hizo", []):
        if caso.get("sim") and c not in vistos: faltas.append("no llegó a usar " + c)
    if "linea" in meta and not (cmds and re.search(meta["linea"], cmds[-1])): faltas.append("el último renglón no tiene la forma pedida")
    for c in meta.get("instalado", []):
        if c not in res.get("instalados", []): faltas.append("no instalado " + c)
    return (not faltas, "; ".join(faltas))


def evaluar(caso, res, donde):
    """Compara lo que la pregunta espera con lo que pasó. Devuelve una lista de problemas."""
    e, prob = caso["esperado"], []
    cmds = caso["cmds"]
    difs = []
    flex = "real" in donde
    for i, esperada in enumerate(e.get("salidas", [])):
        if esperada is not None and not igual(esperada, res["salidas"][i], e.get("ordenLibre"), flex):
            difs.append("`%s` muestra %r y la pregunta dice %r" % (cmds[i], limpia(res["salidas"][i]), limpia(esperada)))
    for i, rot in enumerate(e.get("rotulos", [])):
        antes = res["cwds"][i - 1] if i else res.get("cwd0", caso["cwd"])
        if rot is not None and rot != corta(antes):
            difs.append("antes de `%s` está en %s y la pregunta dice %s" % (cmds[i], corta(antes), rot))
    if "ultima" in e and not igual(e["ultima"], res["salidas"][-1], e.get("ordenLibre"), flex):
        difs.append("`%s` muestra %r y la respuesta dice %r" % (cmds[-1], limpia(res["salidas"][-1]), limpia(e["ultima"])))
    if "cwdFinal" in e and res["cwds"][-1] != e["cwdFinal"]:
        difs.append("termina en %s y la respuesta dice %s" % (res["cwds"][-1], e["cwdFinal"]))
    if e.get("noCoincide"):
        if not difs: prob.append("%s: una opción incorrecta produce la misma sesión" % donde)
    else:
        prob += ["%s: %s" % (donde, d) for d in difs]
    if "primerFallo" in e:
        fallos = [i for i, c in enumerate(res["codigos"]) if c != 0]
        if not fallos or fallos[0] != e["primerFallo"]:
            prob.append("%s: el primer comando que falla es el renglón %s y la respuesta dice %d" % (donde, fallos[0] if fallos else "ninguno", e["primerFallo"]))
    if e.get("sinFallos") and any(res["codigos"]):
        prob.append("%s: un comando del orden correcto falla (códigos %s)" % (donde, res["codigos"]))
    if e.get("meta") is not None:
        ok, motivo = cumple_meta(e["meta"], res, caso)
        if ok != e["metaDebe"]:
            prob.append("%s: el objetivo %s%s" % (donde, "no se cumple (" + motivo + ")" if e["metaDebe"] else "se cumple y no debería", ""))
    return prob


# ---------- ejecución en Linux real ----------

def va_a_real(caso):
    if caso.get("soloSim") or caso.get("nano"):
        return False
    if not caso["cwd"].startswith(CASA):
        return False
    usados = set(c for lista in (caso.get("sim") or {}).get("usados", []) for c in lista)
    if usados & SOLO_SIMULADOR:
        return False
    for cmd in caso["cmds"]:
        sin_casa = cmd.replace(CASA, "CASA").replace("/dev/null", "")
        if re.search(r"(^|[\s=\"'])/(?=[\w.]|\s|$)", sin_casa):   # rutas del sistema: cambian de un equipo a otro
            return False
    return True


def clave(caso):
    dato = json.dumps([caso["archivos"], caso["modos"], caso["cwd"], caso["cmds"], sorted(caso.get("rutas", []))], sort_keys=True, ensure_ascii=False)
    if (caso.get("esperado", {}).get("meta") or {}).get("modo"):
        dato += "|permisos-v2"   # estos casos se volvieron a ejecutar cuando se corrigió cómo se leen los permisos
    return hashlib.sha1(dato.encode()).hexdigest()[:16]


def ansi(texto):
    """Texto como $'...' de bash."""
    return "$'" + texto.replace("\\", "\\\\").replace("'", "\\'").replace("\n", "\\n").replace("\t", "\\t").replace("\r", "\\r") + "'"


def real(ruta):
    return ruta.replace(CASA, CASA_REAL) if ruta.startswith(CASA) else CASA_REAL + "/" + ruta


def guion(casos):
    g = ["export LC_ALL=C.UTF-8", "R=" + LAB, "H=" + CASA_REAL, "PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin", "umask 022",
         # e ruta permisos: imprime tipo, permisos y contenido. Los permisos se leen antes de abrir el paso para poder leer el archivo.
         "e() { local m=\"$2\"; [ -n \"$m\" ] || m=\"$(stat -c %a \"$1\" 2>/dev/null)\"; if [ -d \"$1\" ]; then printf 'd\\037%s\\037\\036' \"$m\"; elif [ -f \"$1\" ]; then printf 'f\\037%s\\037%s\\036' \"$m\" \"$(base64 -w0 \"$1\" 2>/dev/null)\"; else printf -- '-\\037\\037\\036'; fi; }"]
    for n, c in enumerate(casos):
        g.append("chmod -R u+rwx \"$R\" 2>/dev/null; rm -rf \"$R\"; mkdir -p \"$H\"")
        dirs = set()
        for r in sorted(c["archivos"]):
            d = real(r) if r.endswith("/") else real(r).rsplit("/", 1)[0]
            dirs.add(d.rstrip("/"))
        if dirs:
            g.append("mkdir -p " + " ".join(ansi(d) for d in sorted(dirs)))
        for r in sorted(c["archivos"]):
            if c["archivos"][r] is not None:
                g.append("printf '%s' " + ansi(c["archivos"][r]) + " > " + ansi(real(r)))
        for r, m in sorted((c["modos"] or {}).items()):
            g.append("chmod %s %s" % (m, ansi(real(r))))
        cuerpo = ["umask 022", "cd " + ansi(real(c["cwd"])), "__m() { local s=$?; printf '\\036%s\\037%s\\036' \"$s\" \"$PWD\"; return $s; }"]
        for cmd in c["cmds"]:
            # eval: así un error de sintaxis en un comando no detiene los que siguen
            cuerpo += ["eval " + ansi(cmd.replace(CASA, CASA_REAL)), "__m"]
        g.append("printf '%s' " + ansi("\n".join(cuerpo) + "\n") + " > \"$R/caso.sh\"")
        g.append("printf '\\035C%d\\035'" % n)
        g.append("HOME=\"$H\" USER=ana LOGNAME=ana COLUMNS=80 TERM=xterm script -qec \"bash $R/caso.sh\" /dev/null < /dev/null")
        g.append("printf '\\035E\\035'")
        rutas = c.get("rutas", [])
        for k, r in enumerate(rutas):
            g.append("M%d=\"$(stat -c %%a %s 2>/dev/null)\"" % (k, ansi(real(r))))
        g.append("chmod -R u+rwx \"$R\" 2>/dev/null")
        for k, r in enumerate(rutas):
            g.append("e %s \"$M%d\"" % (ansi(real(r)), k))
    g.append("printf '\\035F\\035'")
    return "\n".join(g) + "\n"


def expandir_tabs(renglon):
    s = ""
    for ch in renglon:
        s += " " * (8 - len(s) % 8) if ch == "\t" else ch
    return s


def normal(texto):
    """Deja la salida de la máquina real como se vería en el mundo del juego."""
    texto = texto.replace("\r\n", "\n").replace("\r", "")
    texto = "\n".join(expandir_tabs(r) for r in texto.split("\n"))
    texto = re.sub(r"(?m)^(?:bash: )?" + re.escape(LAB) + r"/caso\.sh: (?:eval: )?line \d+: ", "bash: ", texto)
    # En una terminal, bash no repite el renglón que tiene el error de sintaxis.
    texto = re.sub(r"(?m)^(bash: syntax error[^\n]*)\nbash: `[^\n]*'$", r"\1", texto)
    texto = texto.replace(LAB + "/home", "/home").replace(LAB, "/")
    return re.sub(r"\b%s\b" % USUARIO_REAL, "ana", texto)


def interpretar(salida, casos):
    res = []
    trozos = salida.split("\x1d")
    # trozos: [antes, "C0", sesión, "E", estado, "C1", sesión, "E", estado, ..., "F", ""]
    por_caso = {}
    i = 1
    while i < len(trozos) - 1:
        if trozos[i].startswith("C"):
            n = int(trozos[i][1:])
            por_caso[n] = (trozos[i + 1], trozos[i + 3] if i + 3 < len(trozos) and trozos[i + 2] == "E" else "")
            i += 4
        else:
            i += 1
    for n, c in enumerate(casos):
        if n not in por_caso:
            res.append(None)
            continue
        sesion, estado = por_caso[n]
        partes = re.split(r"\x1e(\d+)\x1f([^\x1e]*)\x1e", sesion)
        r = {"salidas": [], "cwds": [], "codigos": [], "estado": {}, "cwd0": c["cwd"]}
        for k in range(0, len(partes) - 1, 3):
            r["salidas"].append(normal(partes[k]))
            r["codigos"].append(int(partes[k + 1]))
            r["cwds"].append(normal(partes[k + 2]))
        if len(r["salidas"]) != len(c["cmds"]):
            res.append(None)
            continue
        campos = estado.split("\x1e")
        for ruta, campo in zip(c.get("rutas", []), campos):
            t, m, b = (campo.split("\x1f") + ["", ""])[:3]
            r["estado"][ruta] = None if t == "-" else {"t": t, "m": m.zfill(3), "c": base64.b64decode(b).decode("utf-8", "replace") if t == "f" else None}
        res.append(r)
    return res


def wandbox(codigo):
    req = urllib.request.Request("https://wandbox.org/api/compile.json", data=json.dumps({"code": codigo, "compiler": "bash"}).encode(),
                                 headers={"Content-Type": "application/json", "User-Agent": "curl/8"})
    with urllib.request.urlopen(req, timeout=120) as r:
        d = json.loads(r.read().decode())
    return d.get("program_output") or ""


def pedir_reales(faltan, cache):
    print("Ejecutando %d casos en Linux real (%d lotes)..." % (len(faltan), -(-len(faltan) // POR_LOTE)), file=sys.stderr)
    for i in range(0, len(faltan), POR_LOTE):
        lote = faltan[i:i + POR_LOTE]
        resultados = [None] * len(lote)
        for intento in range(3):
            try:
                resultados = interpretar(wandbox(guion(lote)), lote)
                break
            except Exception as err:   # red caída o servicio ocupado: se espera y se reintenta
                print("  lote %d, intento %d: %r" % (i // POR_LOTE, intento + 1, err), file=sys.stderr)
                time.sleep(45)
        for c, r in zip(lote, resultados):
            if r: cache[clave(c)] = r
        CACHE.write_text(json.dumps(cache, ensure_ascii=False, sort_keys=True, indent=0), encoding="utf-8")
        time.sleep(12)   # es un servicio público y gratuito: sin prisa


def corpus(cache, pedir):
    """Compara la terminal simulada con Linux real, comando por comando, con los casos de linux_corpus.json."""
    ruta = RAIZ / "herramientas" / "linux_corpus.json"
    casos = json.loads(ruta.read_text(encoding="utf-8"))
    r = subprocess.run([JSC, "herramientas/linux_corpus.js", "--", str(ruta)], cwd=RAIZ, capture_output=True, text=True)
    if r.returncode != 0 or not r.stdout.strip().startswith("["):
        sys.exit("El simulador falló con el corpus:\n" + r.stdout[-2000:] + r.stderr[-2000:])
    sims = json.loads(r.stdout)
    for c in casos:
        c["rutas"] = []
    faltan = [c for c in casos if clave(c) not in cache]
    if pedir and faltan:
        global POR_LOTE
        POR_LOTE = 4
        pedir_reales(faltan, cache)
    difs = total = avisos = 0
    for c, sim in zip(casos, sims):
        real_ = cache.get(clave(c))
        if not real_:
            print("FALTA  %s: sin salida real guardada (usa --corpus --real)" % c["nombre"])
            difs += 1
            continue
        for i, cmd in enumerate(c["cmds"]):
            total += 1
            a, b = sim["salidas"][i], real_["salidas"][i]
            # Una nota «simulador: …» dice que eso no está en la terminal de práctica: ahí no hay nada que comparar.
            if a.startswith("simulador: "):
                avisos += 1
                continue
            if not igual(a, b, c.get("libre"), True) or sim["codigos"][i] != real_["codigos"][i] or sim["cwds"][i] != real_["cwds"][i]:
                difs += 1
                print("DIFERENCIA  %s | %s\n   simulador (%d, %s): %r\n   Linux real (%d, %s): %r" % (c["nombre"], cmd, sim["codigos"][i], sim["cwds"][i], limpia(a), real_["codigos"][i], real_["cwds"][i], limpia(b)))
    print("%d comandos comparados entre la terminal simulada y Linux real; %d diferencias." % (total - avisos, difs))
    if avisos:
        print("Otros %d no se comparan: la terminal de práctica contesta con una nota de que eso no lo tiene." % avisos)
    sys.exit(1 if difs else 0)


# ---------- programa ----------

def main():
    args = sys.argv[1:]
    formato, cod_formato, datos = cargar()
    cache = json.loads(CACHE.read_text(encoding="utf-8")) if CACHE.exists() else {}
    if "--corpus" in args:
        return corpus(cache, "--real" in args)
    preguntas = datos["preguntas"]
    casos = [c for p in preguntas for c in p["casos"]]
    para_real = [c for c in casos if va_a_real(c)]
    faltan = [c for c in para_real if clave(c) not in cache]

    if "--guion" in args or "--pegar" in args:
        n = int(args[args.index("--guion" if "--guion" in args else "--pegar") + 1])
        lote = faltan[n * POR_LOTE:(n + 1) * POR_LOTE]
        if "--guion" in args:
            print(guion(lote), end="")
            return
        for c, r in zip(lote, interpretar(sys.stdin.read(), lote)):
            if r: cache[clave(c)] = r
        CACHE.write_text(json.dumps(cache, ensure_ascii=False, sort_keys=True, indent=0), encoding="utf-8")
        return

    if "--real" in args and faltan:
        pedir_reales(faltan, cache)
        faltan = [c for c in para_real if clave(c) not in cache]

    ver = args[args.index("--ver") + 1] if "--ver" in args else None
    problemas, avisos = [], []
    n_sim = n_real = 0
    for p in preguntas:
        for a in p["avisos"]:
            avisos.append("%s: %s" % (p["id"], a))
        if p.get("validos"):
            avisos.append("%s: la terminal acepta %d acomodos más: %s" % (p["id"], len(p["validos"]), " | ".join(p["validos"][:6])))
        for c in p["casos"]:
            if c.get("dependeDelIdioma"):
                problemas.append("%s [%s]: el resultado cambia según el idioma del sistema (mezcla de mayúsculas y minúsculas al ordenar)" % (c["id"], c["clave"]))
            if c.get("sim"):
                n_sim += 1
                problemas += evaluar(c, c["sim"], "%s [%s] simulador" % (c["id"], c["clave"]))
            if va_a_real(c) and clave(c) in cache:
                n_real += 1
                problemas += evaluar(c, cache[clave(c)], "%s [%s] Linux real" % (c["id"], c["clave"]))
            if ver and c["id"] == ver:
                print(json.dumps({"clave": c["clave"], "cmds": c["cmds"], "esperado": c["esperado"], "sim": c.get("sim"), "real": cache.get(clave(c)) if va_a_real(c) else "no va a Linux real"}, ensure_ascii=False, indent=1))
    if ver:
        return
    tipos = {}
    for p in preguntas:
        tipos[p["tipo"]] = tipos.get(p["tipo"], 0) + 1
    ejecutables = [p for p in preguntas if p["casos"]]
    con_real = [p for p in ejecutables if any(va_a_real(c) and clave(c) in cache for c in p["casos"])]
    for f in formato:
        if f.startswith(("FALLA", "AVISO")) or "problemas de formato" in f:
            print(f)
    for a in avisos:
        print("AVISO  " + a)
    for x in problemas:
        print("FALLA  " + x)
    print("%d preguntas de Linux (%s)." % (len(preguntas), ", ".join("%s %d" % kv for kv in sorted(tipos.items()))))
    print("%d se comprueban ejecutándolas: %d en la terminal simulada (%d casos) y %d también en Linux real (%d casos)." %
          (len(ejecutables), len([p for p in ejecutables if any(c.get("sim") for c in p["casos"])]), n_sim, len(con_real), n_real))
    print("%d son de ideas y no se ejecutan." % (len(preguntas) - len(ejecutables)))
    if faltan:
        print("FALTAN %d casos por ejecutar en Linux real: python3 herramientas/verificar_linux.py --real" % len(faltan))
    if problemas or cod_formato or faltan:
        print("%d problemas." % (len(problemas) + (1 if cod_formato else 0)))
        sys.exit(1)
    print("Todo coincide.")


if __name__ == "__main__":
    main()
