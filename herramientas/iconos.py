#!/usr/bin/env python3
"""Dibuja los íconos de Paso a Py (la cabeza de la víbora) sin depender de ninguna librería.

Uso, desde la carpeta del juego:  python3 herramientas/iconos.py iconos
"""
import struct
import sys
import zlib
from pathlib import Path

AZUL = (0x24, 0x62, 0xAD)
SOL = (0xFF, 0xC9, 0x33)
BORDE = (0xC9, 0x98, 0x0F)
TINTA = (0x13, 0x23, 0x3D)
BLANCO = (0xFF, 0xFF, 0xFF)
LENGUA = (0xD6, 0x36, 0x4F)


def circulo(cx, cy, r):
    return lambda x, y: ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 - r


def capsula(ax, ay, bx, by, r):
    def distancia(x, y):
        px, py, dx, dy = x - ax, y - ay, bx - ax, by - ay
        largo = dx * dx + dy * dy
        t = 0.0 if largo == 0 else max(0.0, min(1.0, (px * dx + py * dy) / largo))
        return ((px - t * dx) ** 2 + (py - t * dy) ** 2) ** 0.5 - r
    return distancia


def figuras():
    """Lista de (función de distancia, color), de atrás hacia adelante, en coordenadas 0..1."""
    f = []
    for a, b in (((0.5, 0.70), (0.5, 0.86)), ((0.5, 0.86), (0.452, 0.935)), ((0.5, 0.86), (0.548, 0.935))):
        f.append((capsula(*a, *b, 0.016), LENGUA))
    f.append((circulo(0.5, 0.46, 0.318), BORDE))
    f.append((circulo(0.5, 0.46, 0.298), SOL))
    for cx in (0.392, 0.608):
        f.append((circulo(cx, 0.395, 0.052), TINTA))
        f.append((circulo(cx + 0.016, 0.378, 0.016), BLANCO))
    pasos = 14
    puntos = []
    for i in range(pasos + 1):  # sonrisa: curva cuadrática
        t = i / pasos
        x = (1 - t) ** 2 * 0.415 + 2 * (1 - t) * t * 0.5 + t ** 2 * 0.585
        y = (1 - t) ** 2 * 0.535 + 2 * (1 - t) * t * 0.615 + t ** 2 * 0.535
        puntos.append((x, y))
    for a, b in zip(puntos, puntos[1:]):
        f.append((capsula(*a, *b, 0.013), TINTA))
    return f


def dibujar(lado, escala):
    """Devuelve los bytes RGB de un ícono cuadrado; `escala` encoge el dibujo hacia el centro."""
    capas = figuras()
    filas = []
    for py in range(lado):
        fila = bytearray([0])  # filtro PNG 0
        for px in range(lado):
            # del pixel a coordenadas del dibujo (0..1), aplicando la escala alrededor del centro
            x = ((px + 0.5) / lado - 0.5) / escala + 0.5
            y = ((py + 0.5) / lado - 0.5) / escala + 0.5
            r, g, b = AZUL
            for distancia, color in capas:
                d = distancia(x, y) * lado * escala  # en pixeles
                if d < 0.5:
                    a = 1.0 if d <= -0.5 else 0.5 - d
                    r, g, b = r + (color[0] - r) * a, g + (color[1] - g) * a, b + (color[2] - b) * a
            fila += bytes((round(r), round(g), round(b)))
        filas.append(bytes(fila))
    return b"".join(filas)


def png(lado, datos):
    def trozo(tipo, cuerpo):
        return struct.pack(">I", len(cuerpo)) + tipo + cuerpo + struct.pack(">I", zlib.crc32(tipo + cuerpo) & 0xFFFFFFFF)
    cabecera = struct.pack(">IIBBBBB", lado, lado, 8, 2, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + trozo(b"IHDR", cabecera) + trozo(b"IDAT", zlib.compress(datos, 9)) + trozo(b"IEND", b"")


def main():
    salida = Path(sys.argv[1] if len(sys.argv) > 1 else "iconos")
    salida.mkdir(parents=True, exist_ok=True)
    # nombre, lado, escala (los "maskable" dejan margen porque el sistema recorta en círculo)
    for nombre, lado, escala in (("icono-192.png", 192, 0.9), ("icono-512.png", 512, 0.9), ("icono-maskable-512.png", 512, 0.7), ("apple-touch-icon.png", 180, 0.84)):
        (salida / nombre).write_bytes(png(lado, dibujar(lado, escala)))
        print("listo", salida / nombre)


if __name__ == "__main__":
    main()
