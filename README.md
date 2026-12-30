# Paso a Py

Juego para practicar desde el celular o la computadora, en español, los fundamentos de Python y de Linux. Lecciones cortas con una chuleta y preguntas de predecir la salida, completar, ordenar, encontrar el error y unir pares. El curso de Linux trae además una terminal simulada: ahí se arman y se escriben comandos de verdad, sin riesgo. Funciona sin conexión una vez instalado.

## Usarlo sin conexión

1. Abre la página del juego en el celular, con internet.
2. Agrégala a la pantalla de inicio:
   - iPhone (Safari): botón Compartir, luego "Agregar a inicio".
   - Android (Chrome): menú de tres puntos, luego "Instalar app" o "Agregar a la pantalla principal".
3. Ábrela desde el ícono. A partir de ahí funciona aunque no haya red.

El progreso se guarda en el propio dispositivo. Si borras los datos del navegador o desinstalas la app, se pierde.

## En la computadora

Es la misma página: se abre en el navegador de la computadora (Chrome, Edge, Safari o Firefox) y también funciona sin conexión después de la primera visita. Para tenerla como una app aparte: en Chrome y Edge, el botón de instalar de la barra de direcciones; en Safari, Archivo > Agregar al Dock.

Cuando la ventana mide al menos 900 px de ancho y 520 px de alto cambia el acomodo: la navegación pasa a una barra lateral, las lecciones usan una columna más amplia y, en las tareas de terminal, el enunciado queda a la izquierda y la terminal a la derecha (nano y el manual se abren dentro de la terminal, con el enunciado a la vista). En una ventana más angosta se ve la columna del teléfono.

Con teclado y ratón:

- **Enter** hace lo del botón principal: Comprobar, Continuar, Empezar o Siguiente lección.
- **1 a 9** eligen una opción (cada opción muestra su número) o un renglón.
- **Esc** pide salir de la lección; en la chuleta de una lección regresa a la ruta.
- Si hay una terminal o un campo de respuesta en pantalla, basta empezar a escribir: no hace falta hacer clic antes.
- En la terminal funcionan Tab (completar), las flechas (historial y cursor), Ctrl+C, Ctrl+L, Ctrl+A, Ctrl+E, Ctrl+U, Ctrl+K y Ctrl+D; en nano, Ctrl+O y Ctrl+X. Las teclas de símbolos de la barra de la terminal siguen ahí, porque no siempre es fácil hallarlos en el teclado.
- Quien se mueve con Tab conserva lo normal de cualquier página: Enter activa el control que tiene el foco.

El progreso de la computadora y el del teléfono son independientes: cada uno guarda el suyo. (Dentro de Claude, el artefacto guarda el avance en la cuenta y es el mismo en todos los dispositivos.)

## Los dos cursos

- **Python** (4 unidades): repasa los ejercicios 1 a 21 de Codédex.
- **Linux** (8 unidades): la terminal desde cero. Primeros pasos, moverse por las carpetas, crear y borrar archivos, leer y buscar, conectar comandos, permisos, programas y sistema, y scripts. Cada unidad termina con una misión que se resuelve en la terminal simulada. La pestaña Terminal es para practicar libremente.

## Archivos

- `index.html`: página y estilos.
- `app.js`: lógica del juego (ruta, sesiones, repaso espaciado, guardado, y la terminal en pantalla).
- `contenido-u1.js` a `contenido-u4.js`: preguntas de Python, una unidad por archivo. Los campos están explicados al inicio de `contenido-u1.js`.
- `linux-u1.js` a `linux-u8.js`: preguntas de Linux. Los campos están explicados más abajo. Se registran en `window.PASO.linux`, aparte de las de Python (`window.PASO.unidades`): así una copia vieja de `app.js`, que no sabe mostrarlas, no las ve si un teléfono queda a medio actualizar.
- `terminal.js`: la terminal simulada (un Linux de mentira: carpetas, permisos, alias, tuberías, redirecciones y unos 90 comandos). Lo que no tiene lo dice con una nota que empieza con «simulador:», en vez de inventar un error.
- `sonido.js`: los sonidos (campanitas al acertar, dos notas suaves de madera al fallar, una campanita por cada par unido y un remate con estrellas al terminar). No hay archivos de audio: se fabrican al momento con Web Audio, así que también suenan sin conexión. Se apagan con el botón de la bocina (en la barra de la lección y en la ruta) y la preferencia se recuerda en el dispositivo. En iPhone respetan el interruptor de silencio. Si el archivo falta, el juego funciona igual, callado.
- `sw.js` y `manifest.webmanifest`: lo que permite instalarla y usarla sin conexión.
- `iconos/`: íconos de la app.
- `herramientas/`: utilidades que no forman parte del juego.

## Cambiar o agregar preguntas de Python

1. Edita el archivo `contenido-uN.js` de la unidad. No cambies los `id` existentes: el progreso guardado depende de ellos.
2. Comprueba las respuestas. El verificador ejecuta el código de cada pregunta en Python y lo compara con la respuesta marcada (usa `jsc`, que viene con macOS):

   ```bash
   python3 herramientas/verificar.py
   ```

3. Sube el número de `VERSION` en `sw.js`, para que los teléfonos descarguen la copia nueva.

## Cambiar o agregar preguntas de Linux

Cada pregunta que se puede ejecutar se comprueba dos veces: en la terminal simulada y en un Linux de verdad. Las dos salidas deben coincidir, carácter por carácter, con lo que la pregunta dice.

```bash
python3 herramientas/verificar_linux.py          # usa las salidas reales ya guardadas
python3 herramientas/verificar_linux.py --real   # ejecuta en Linux real lo que falte
python3 herramientas/verificar_linux.py --corpus # compara el simulador con Linux, comando por comando
```

El verificador también recorre la solución de cada tarea de terminal renglón por renglón, como lo hace el juego, y avisa si la tarea se daría por buena antes del último renglón o si saldría el aviso de «ya está, pero de otra forma» a quien va por el camino correcto. En `--corpus` no se comparan los comandos a los que la terminal simulada contesta con una nota «simulador:».

Las salidas reales están en `herramientas/linux_real.json`. Se obtuvieron en Ubuntu 24.04.1 (bash 5.2.21, coreutils 9.4, grep 3.11) con wandbox.org, un servicio público y gratuito para ejecutar código; por eso `--real` va despacio a propósito. Lo que depende del equipo (`sudo`, `apt`, `date`, `ps`, rutas fuera de `/home/ana`) se comprueba solo en el simulador.

### Campos de una pregunta de Linux

En cada pregunta, la carpeta personal de Ana (`/home/ana`) contiene exactamente lo que diga `archivos`.

- `id`, `tipo`, `q` (enunciado) y `por` (explicación que se muestra al contestar).
- `archivos`: estado inicial. Llave = ruta; valor = contenido, o `null` si es una carpeta (la llave termina en `/`). `modos` da permisos distintos (`{"secreto.txt": "600"}`) y `cwd` la carpeta donde se empieza.
- `term`: una sesión de terminal. Los renglones que empiezan con `$ ` (o `~/fotos$ `) son comandos; los demás, lo que la terminal responde.
- `muestra` y `rotulo`: una ficha con el contenido de un archivo. `codigo`: un script o una lista de comandos.

Tipos:

| tipo | qué hace la persona | campos propios |
| --- | --- | --- |
| `opcion` | elige una opción | `ops`, `ok`. Con `salida: true` las opciones son la salida del último comando de `term`; con `espera` o `esperaCwd` se da el resultado aparte; con `opsCodigo: true` y `meta` las opciones son comandos; con `noCorre: true` es una pregunta de ideas |
| `hueco` | completa un `___` de `term` | `ops`, `ok` |
| `arma` | forma un comando con fichas | `fichas`, `solucion`, `meta` |
| `terminal` | escribe comandos hasta lograr el objetivo | `meta`, `solucion` (o `nano`), `pista` |
| `orden` | ordena renglones | `lineas`, `meta` |
| `linea` | toca un renglón | `codigo`, `ok`, y `falla: true` si es el comando que da error |
| `pares` | une parejas | `pares` |

`meta` es el objetivo que se comprueba después de cada comando: `existe`, `noExiste`, `esDir`, `esArchivo`, `contenido`, `contiene`, `modo`, `cwd`, `salida` (un texto, o una lista de textos si la misma respuesta se puede escribir de varias formas), `salidaContiene`, `usa` (comandos del último renglón), `hizo` (comandos que llegaron a ejecutarse en algún momento), `linea` (expresión regular que debe cumplir el último renglón, por ejemplo `&&`), `instalado` y `exito` (el último comando terminó sin error; se da por hecho cuando hay `usa`). En lo impreso y en el contenido de los archivos no cuentan los espacios al final del renglón ni los renglones vacíos del final; en `contiene` tampoco los renglones vacíos de en medio.

Al escribir una tarea conviene que el objetivo no se pueda cumplir a medias: si la última parte de la solución es la que aporta la «forma» (`usa`, `linea`), el resultado también debe depender de ese último paso (por ejemplo, con `salidaContiene`). Si no, la persona recibe el aviso de «ya está, pero de otra forma» cuando va bien. Las preguntas `arma` y `terminal` aceptan cualquier comando que lo cumpla, no solo el de la solución.

Otras marcas: `soloSim` (no se ejecuta en Linux real), `soloReal` (no se ejecuta en el simulador) y `ordenLibre` (el orden de los renglones de la salida no importa, como en `find`).

Al terminar, sube `VERSION` en `sw.js`.

## Cómo llega una versión nueva a los teléfonos

Al abrir la app con internet, el teléfono descarga por detrás la copia nueva (por eso hay que subir `VERSION`). Cuando termina, la app se recarga sola si la persona está en la ruta y sin una lección a medias; si no, espera a que vuelva a la ruta. Las copias instaladas antes de la versión 4 no sabían hacerlo: a esas las recarga el propio `sw.js` nuevo, una sola vez.

Para quien ya la tiene instalada: no hay que reinstalar nada. Las copias anteriores a la versión 4 solo buscan versión nueva al arrancar de cero, así que la primera vez conviene cerrar la app del todo (en iPhone, quitarla del selector de apps), abrirla con internet y esperar unos segundos; si sigue igual, repetirlo una vez. De la versión 4 en adelante basta volver a la app. No hay que borrar el ícono: al borrar la app instalada se pierde el progreso guardado en ella.

Si un teléfono se queda a medio actualizar (se cortó la red y tiene la página de una versión con el programa de otra), el juego sigue funcionando con el curso de Python y se completa solo la siguiente vez que se abre con internet. Por eso las unidades de Linux se registran aparte (`window.PASO.linux`) y la barra lateral de computadora nace oculta.

Otros detalles pensados para el teléfono, todos en `app.js`: el botón Atrás de Android da un paso atrás dentro de la app (cierra nano o el manual, pregunta antes de salir de una lección) en vez de cerrarla; y si el sistema cierra la app a media lección, al volver la ruta ofrece continuarla.

## Probar el juego en el navegador

`herramientas/jugador.js` es un jugador automático. Con la página abierta, se carga desde la consola y recorre las lecciones contestando bien o mal:

```js
await __t.unidad("u101")                       // todas bien
await __t.unidad("u101", (q, n) => n % 3 === 0) // una de cada tres mal a la primera
```

Devuelve la lista de lo que no salió como debía (una respuesta mal calificada, un botón fuera de la pantalla, un error de JavaScript).

Después de publicar, `python3 herramientas/probar_publicado.py` abre el sitio público en un Chrome sin ventana, con un perfil temporal, y comprueba que la copia sin conexión se instala y que el juego abre sin red.
