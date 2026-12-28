#!/usr/bin/env python3
"""Comprueba el contenido de Paso a Py ejecutando cada fragmento en Python de verdad.

Uso, desde la carpeta del juego:  python3 herramientas/verificar.py
Sale con código 1 si alguna respuesta marcada como correcta no coincide con lo que hace Python.
"""
import contextlib
import io
import itertools
import json
import signal
import subprocess
import sys
import traceback
import warnings
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
JSC = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"
TIPOS = {"opcion", "hueco", "orden", "linea", "pares", "escribe"}


def cargar():
    r = subprocess.run([JSC, "herramientas/volcar.js"], cwd=RAIZ, capture_output=True, text=True)
    if r.returncode != 0 or not r.stdout.strip().startswith("{"):
        sys.exit("No se pudo leer el contenido con jsc:\n" + r.stdout + r.stderr)
    return json.loads(r.stdout)


class Tiempo(Exception):
    pass


class SalidaConTope(io.StringIO):
    """Corta los programas que imprimen sin parar (ciclos infinitos)."""

    def write(self, texto):
        if self.tell() > 20000:
            raise Tiempo()
        return super().write(texto)


PERMUTACIONES = 0


def correr(codigo, teclado=(), limite=2.0):
    """Ejecuta el código. Devuelve (salida, nombre del error o None, renglón del error o None)."""
    cola = list(teclado)

    def entrada(_mensaje=""):
        if not cola:
            raise EOFError("el programa pidió más datos de los que hay en teclado")
        return cola.pop(0)

    def alarma(*_):
        raise Tiempo()

    buf = SalidaConTope()
    espacio = {"__name__": "__main__", "input": entrada}
    signal.signal(signal.SIGALRM, alarma)
    signal.setitimer(signal.ITIMER_REAL, limite)
    try:
        with contextlib.redirect_stdout(buf), warnings.catch_warnings():
            warnings.simplefilter("ignore")
            exec(compile(codigo, "<q>", "exec"), espacio)
        return buf.getvalue().rstrip("\n"), None, None
    except SyntaxError as e:
        return buf.getvalue().rstrip("\n"), type(e).__name__, e.lineno
    except Tiempo:
        return buf.getvalue().rstrip("\n"), "Tiempo", None
    except Exception as e:  # noqa: BLE001
        renglon = None
        for cuadro in traceback.extract_tb(e.__traceback__):
            if cuadro.filename == "<q>":
                renglon = cuadro.lineno
        return buf.getvalue().rstrip("\n"), type(e).__name__, renglon
    finally:
        signal.setitimer(signal.ITIMER_REAL, 0)


def otros_ordenes_validos(p, teclado):
    """Para preguntas de ordenar: busca OTRO orden de las piezas que también funcione.

    El juego solo acepta el orden exacto, así que no debe existir una segunda respuesta correcta.
    Un orden cuenta como equivalente si da la salida esperada en todos los casos de prueba
    (`casos`, o el único caso formado por `pre` y `espera`); sin `espera`, basta con que corra.
    Devuelve (órdenes equivalentes, True si el orden correcto pasa todos los casos).
    """
    global PERMUTACIONES
    base = p.get("lineas") or p.get("piezas")
    separador = "\n" if "lineas" in p else " "
    casos = p.get("casos") or [{"pre": p.get("pre", ""), "espera": p.get("espera")}]

    def pasa(orden):
        for caso in casos:
            codigo = (caso["pre"] + "\n" if caso.get("pre") else "") + separador.join(orden) + p.get("post", "")
            salida, error, _ = correr(codigo, caso.get("teclado", teclado), limite=1.0)
            if error is not None or (caso.get("espera") is not None and salida != caso["espera"]):
                return False
        return True

    vistos = {tuple(base)}
    otros = []
    for orden in itertools.permutations(base):
        if orden in vistos:
            continue
        vistos.add(orden)
        PERMUTACIONES += 1
        if pasa(orden):
            otros.append(list(orden))
    return otros, pasa(base)


def revisar(p, fallas):
    def mal(mensaje):
        fallas.append(f"{p.get('id', '?')}: {mensaje}")

    tipo = p.get("tipo")
    for campo in ("id", "tipo", "q", "por"):
        if not p.get(campo):
            mal(f"falta el campo {campo}")
    if tipo not in TIPOS:
        mal(f"tipo desconocido {tipo!r}")
        return False

    if tipo in ("opcion", "hueco"):
        ops = p.get("ops") or []
        if len(ops) < 2 or len(set(ops)) != len(ops):
            mal("las opciones faltan o están repetidas")
            return False
        if not isinstance(p.get("ok"), int) or not 0 <= p["ok"] < len(ops):
            mal("ok está fuera de rango")
            return False
    if tipo == "pares":
        pares = p.get("pares") or []
        if len(pares) < 3 or len({a for a, _ in pares}) != len(pares) or len({b for _, b in pares}) != len(pares):
            mal("pares insuficientes o repetidos")
        return False
    if tipo == "escribe" and not p.get("resp"):
        mal("falta resp")
        return False
    if "tabla" in p:
        t = p["tabla"]
        if any(len(f) != len(t["cols"]) for f in t["filas"]):
            mal("la tabla tiene filas de distinto ancho")

    pre = p.get("pre", "")
    renglones_pre = pre.count("\n") + 1 if pre else 0
    post = p.get("post", "")
    teclado = p.get("teclado", [])

    def armar(cuerpo):
        return (pre + "\n" if pre else "") + cuerpo + post

    codigo = p.get("codigo")
    if tipo == "hueco":
        if not codigo or codigo.count("___") != 1:
            mal("el código de un hueco debe tener ___ exactamente una vez")
            return False
        codigo = codigo.replace("___", p["ops"][p["ok"]])
    if tipo == "orden":
        if "lineas" in p:
            if len(p["lineas"]) < 2:
                mal("orden necesita al menos 2 renglones")
            if "espera" not in p:
                mal("orden con renglones necesita espera, para comprobar que solo hay un orden correcto")
            codigo = "\n".join(p["lineas"])
        else:
            piezas = p.get("piezas") or []
            if len(piezas) < 2 or not p.get("junta"):
                mal("orden con piezas necesita piezas y junta")
                return False
            if "".join(piezas).replace(" ", "") != p["junta"].replace(" ", ""):
                mal("junta no coincide con las piezas")
            codigo = " ".join(piezas)
    if tipo == "linea":
        if not codigo or not 0 <= p.get("ok", -1) < len(codigo.split("\n")):
            mal("linea necesita código y un ok dentro de sus renglones")
            return False
        if "error" not in p and not p.get("libre"):
            mal("linea necesita error o libre")

    if p.get("noCorre"):
        return False

    if p.get("soloCorre") or "soloImprime" in p:
        prefijo, sufijo = p.get("prefijo", ""), p.get("sufijo", "")
        for i, op in enumerate(p["ops"]):
            salida, error, _ = correr(armar(prefijo + op + sufijo), teclado)
            if "soloImprime" in p:
                bien = error is None and salida == p["soloImprime"]
            else:
                bien = error is None
            if bien != (i == p["ok"]):
                mal(f"opción {i} {op!r}: error={error} salida={salida!r}")
            if i == p["ok"] and "espera" in p and salida != p["espera"]:
                mal(f"la opción correcta imprime {salida!r}, se esperaba {p['espera']!r}")
        return True

    if not codigo:
        return False

    salida, error, renglon = correr(armar(codigo), teclado)

    if "error" in p:
        esperado = p["error"]
        if not (error == esperado or (esperado == "SyntaxError" and error in ("IndentationError", "TabError"))):
            mal(f"se esperaba {esperado} y ocurrió {error}")
        elif tipo == "linea" and renglon is not None and renglon - renglones_pre != p["ok"] + 1:
            mal(f"el error está en el renglón {renglon - renglones_pre}, no en el {p['ok'] + 1}")
        return True
    if error:
        mal(f"error inesperado {error} en el renglón {renglon}; salida {salida!r}")
        return True

    if p.get("salida") and salida != p["ops"][p["ok"]]:
        mal(f"la salida real es {salida!r} y la opción correcta dice {p['ops'][p['ok']]!r}")
    if "espera" in p and salida != p["espera"]:
        mal(f"la salida real es {salida!r} y se esperaba {p['espera']!r}")
    if tipo == "orden":
        otros, correcta_pasa = otros_ordenes_validos(p, teclado)
        if not correcta_pasa:
            mal("el orden marcado como correcto no pasa todos sus casos de prueba")
        for otro in otros:
            mal(f"hay otro orden que también funciona: {otro}")
    if tipo == "escribe":
        real = salida
        if p.get("chk") == "lineas":
            real = str(len(salida.split("\n")) if salida else 0)
        elif "renglon" in p:
            lineas = salida.split("\n")
            real = lineas[p["renglon"] - 1] if p["renglon"] > 0 else lineas[p["renglon"]]
        if real != p["resp"]:
            mal(f"resp dice {p['resp']!r} y Python da {real!r}")
    return True


def main():
    contenido = cargar()
    fallas, vistos, total, ejecutadas = [], set(), 0, 0
    for u in contenido["unidades"]:
        for lec in u["lecciones"]:
            if len(lec.get("chuleta", [])) < 2:
                fallas.append(f"{lec['id']}: chuleta muy corta")
            if len(lec["preguntas"]) < 6:
                fallas.append(f"{lec['id']}: menos de 6 preguntas")
            if lec["id"] in vistos:
                fallas.append(f"{lec['id']}: id de lección repetido")
            vistos.add(lec["id"])
            for p in lec["preguntas"]:
                total += 1
                if p.get("id") in vistos:
                    fallas.append(f"{p.get('id')}: id repetido")
                vistos.add(p.get("id"))
                if not str(p.get("id", "")).startswith(lec["id"] + "-"):
                    fallas.append(f"{p.get('id')}: el id no empieza con {lec['id']}-")
                if revisar(p, fallas):
                    ejecutadas += 1
    lecciones = sum(len(u["lecciones"]) for u in contenido["unidades"])
    print(f"{len(contenido['unidades'])} unidades, {lecciones} lecciones, {total} preguntas; {ejecutadas} comprobadas ejecutando Python {sys.version.split()[0]}.")
    print(f"Preguntas de ordenar: {PERMUTACIONES} órdenes alternativos probados.")
    if fallas:
        print(f"\n{len(fallas)} problemas:")
        for f in fallas:
            print("  -", f)
        sys.exit(1)
    print("Todo coincide.")


if __name__ == "__main__":
    main()
