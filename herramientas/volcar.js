// Lo ejecuta verificar.py con jsc (el JavaScript que trae macOS): carga el contenido y lo imprime como JSON.
var window = {};
load('contenido-u1.js');
load('contenido-u2.js');
load('contenido-u3.js');
load('contenido-u4.js');
print(JSON.stringify(window.PASO));
