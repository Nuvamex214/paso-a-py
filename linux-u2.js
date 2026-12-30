// Linux, unidad 2: Moverte por las carpetas.
// Se registra en window.PASO.linux, aparte de las unidades de Python: así una copia vieja de app.js
// (que no sabe mostrar este curso) no la ve si el teléfono quedó a medio actualizar.
window.PASO = window.PASO || { unidades: [] };
(window.PASO.linux = window.PASO.linux || []).push({
  id: "u102", curso: "linux",
  titulo: "Moverte por las carpetas", sub: "pwd, ls, cd y las rutas",
  lecciones: [
    {
      id: "u102l1", titulo: "El árbol de carpetas y pwd",
      objetivo: "Vas a poder leer una ruta como `/home/ana/fotos` y averiguar con `pwd` en qué carpeta estás.",
      chuleta: [
        { t: "En Linux todo cuelga de una sola carpeta: la raíz, que se escribe `/`. No hay letras de unidad como `C:`. En el dibujo, cada sangría es un nivel más adentro.", m: "/\n  etc\n  home\n    ana\n      fotos" },
        { t: "Una ruta es el camino hasta una carpeta o un archivo. Se lee de izquierda a derecha: la primera `/` es la raíz y cada nombre que sigue está un nivel más adentro; las demás `/` solo separan los nombres. `/home/ana/fotos` es: raíz, `home`, `ana`, `fotos`." },
        { t: "Tu carpeta personal es `/home/ana` y se abrevia `~`. Por eso el prompt dice `ana@compu:~$` cuando estás en ella. Tú también puedes escribir `~` en un comando: antes de ejecutarlo, bash la cambia por `/home/ana`." },
        { t: "La terminal siempre está en alguna carpeta, la carpeta actual, y ahí actúan los comandos si no les das otra ruta. `pwd` («print working directory») te dice cuál es. En Linux, a las carpetas también se les llama directorios.", c: `~$ pwd
/home/ana` },
      ],
      preguntas: [
        { id: "u102l1-1", tipo: "opcion", q: "En Linux, ¿de dónde cuelgan todas las carpetas y los archivos?",
          ops: ["De una letra por cada disco, como `C:`", "De una sola carpeta raíz, que se escribe `/`", "De tu carpeta personal, que se escribe `~`", "De la carpeta `home`, que contiene a todas"], ok: 1, noCorre: true,
          por: "Linux tiene un solo árbol de carpetas y empieza en la raíz, `/`. Tu carpeta personal es una rama de ese árbol, y un disco extra aparece como una carpeta más, sin letra." },
        { id: "u102l1-2", tipo: "opcion", q: "En este árbol, cada sangría es un nivel más adentro. ¿Cuál es la ruta completa de `gato.jpg`?",
          muestra: "/\n  etc\n  home\n    ana\n      fotos\n        gato.jpg\n      notas.txt", rotulo: "Árbol de carpetas",
          ops: ["`/etc/home/ana/fotos/gato.jpg`", "`/fotos/gato.jpg`", "`/home/ana/fotos/gato.jpg`", "`/gato.jpg/fotos/ana/home`"], ok: 2, noCorre: true,
          por: "Se parte de la raíz `/` y cada nombre baja un nivel: `home`, `ana`, `fotos` y al final el archivo. `etc` está junto a `home`, no encima, así que no forma parte del camino." },
        { id: "u102l1-3", tipo: "opcion", q: "Ana escribe un comando sin decirle ninguna carpeta. ¿Sobre qué carpeta actúa?",
          ops: ["Siempre sobre su carpeta personal, esté donde esté", "Siempre sobre la raíz `/`, esté donde esté", "Sobre todas las carpetas del equipo al mismo tiempo", "Sobre la carpeta donde está la terminal en ese momento"], ok: 3, noCorre: true,
          por: "La terminal siempre está en alguna carpeta, la carpeta actual, y ahí actúan los comandos si no les das otra ruta. Por eso conviene saber dónde estás, y `pwd` te lo dice." },
        { id: "u102l1-4", tipo: "pares", q: "Une cada parte de la ruta `/home/ana/fotos/gato.jpg` con lo que es.",
          pares: [["/", "la raíz: ahí empieza el camino"], ["home", "contiene las carpetas personales"], ["ana", "la carpeta personal de Ana"], ["fotos", "una carpeta dentro de la de Ana"], ["gato.jpg", "el archivo al que lleva la ruta"]],
          por: "Una ruta se lee de izquierda a derecha, de lo más general a lo más específico. La primera `/` es la raíz; las demás solo separan un nivel del siguiente." },
        { id: "u102l1-5", tipo: "opcion", q: "El prompt dice que Ana está en `~/fotos/viajes`. ¿Qué muestra `pwd`?",
          archivos: { "fotos/viajes/": null }, cwd: "/home/ana/fotos/viajes",
          term: `~/fotos/viajes$ pwd`,
          ops: ["/home/ana/fotos/viajes", "~/fotos/viajes", "/fotos/viajes", "viajes"], ok: 0, salida: true,
          por: "El prompt abrevia la carpeta personal con `~`, pero `pwd` no abrevia: escribe la ruta completa desde la raíz, con `/home/ana` en lugar de `~`." },
        { id: "u102l1-6", tipo: "hueco", q: "Completa para que `echo` escriba la ruta de tu carpeta personal sin que tengas que teclearla completa.",
          archivos: {},
          term: `~$ echo ___
/home/ana`,
          ops: ["/", "pwd", "~", "home"], ok: 2,
          por: "Antes de ejecutar el comando, bash cambia `~` por la ruta de tu carpeta personal, `/home/ana`. En cambio, `echo pwd` solo repetiría la palabra: no ejecuta `pwd`." },
        { id: "u102l1-7", tipo: "terminal", q: "El prompt abrevia la carpeta con `~`. Haz que la terminal escriba la ruta completa de donde estás.",
          archivos: { "musica/rock/": null }, cwd: "/home/ana/musica/rock",
          meta: { salida: "/home/ana/musica/rock", usa: ["pwd"] },
          solucion: ["pwd"],
          pista: "Son las iniciales de «print working directory».",
          por: "`pwd` escribe la ruta completa de la carpeta actual, empezando en la raíz: `/home/ana/musica/rock`. Cuando dudes dónde estás, `pwd` es la forma segura de saberlo." },
      ],
    },
    {
      id: "u102l2", titulo: "ls: mirar alrededor",
      objetivo: "Vas a poder ver qué hay en cualquier carpeta con `ls`, sin entrar en ella, y distinguir carpetas, archivos y ocultos.",
      chuleta: [
        { t: "`ls` (de «list») muestra lo que hay en la carpeta actual, en orden alfabético. Solo el primer nivel, y solo mira: no te cambia de carpeta. En la terminal, las carpetas salen en azul; si los nombres no caben en un renglón, se acomodan en columnas que se leen de arriba abajo.", c: `~$ ls
fotos  musica  notas.txt` },
        { t: "Con una carpeta como argumento, lista esa carpeta sin entrar en ella; si está dentro de otra, escribe las dos con `/` en medio, como en `ls musica/rock`. Si está vacía, no imprime nada.", c: `~$ ls fotos
gato.jpg  sol.jpg` },
        { t: "Los nombres que empiezan con punto están ocultos; suelen guardar configuración. `ls -a` los muestra, junto con `.` (esta carpeta) y `..` (la carpeta de arriba).", c: `~$ ls -a
.  ..  .config  fotos  musica  notas.txt` },
        { t: "`ls -l` da un renglón con detalles por cada elemento (si no cabe en la pantalla, se dobla y el nombre queda abajo). Si el renglón empieza con `d`, es una carpeta; si empieza con `-`, un archivo. El primer renglón, `total`, es el espacio que ocupan en disco: por ahora ignóralo.", c: `~$ ls -l
total 12
drwxr-xr-x 2 ana ana 4096 Mar  3 10:15 fotos
drwxr-xr-x 2 ana ana 4096 Mar  3 10:15 musica
-rw-r--r-- 1 ana ana    5 Mar  3 10:15 notas.txt` },
        { t: "Las opciones se juntan: `ls -la` da los detalles de todo, incluido lo oculto." },
      ],
      preguntas: [
        { id: "u102l2-1", tipo: "opcion", q: "Ana está en su carpeta personal, `/home/ana`. ¿Qué muestra `ls` a secas?",
          muestra: "/home/ana\n  .config\n  fotos\n    gato.jpg\n    sol.jpg\n  musica\n  notas.txt", rotulo: "Carpeta personal de Ana",
          archivos: { ".config/": null, "fotos/gato.jpg": "", "fotos/sol.jpg": "", "musica/": null, "notas.txt": "hola\n" },
          term: `~$ ls`,
          ops: [".config  fotos  musica  notas.txt", "fotos  gato.jpg  sol.jpg  musica  notas.txt", "fotos  musica  notas.txt", ".  ..  .config  fotos  musica  notas.txt"], ok: 2, salida: true,
          por: "`ls` muestra solo el primer nivel de la carpeta actual: no se asoma dentro de `fotos`. Y deja fuera lo oculto, como `.config`, que solo aparece con `ls -a`." },
        { id: "u102l2-2", tipo: "opcion", q: "Ana abre la terminal en su carpeta personal y mira dentro de `fotos`. ¿Qué muestra después `pwd`?",
          archivos: { "fotos/gato.jpg": "", "fotos/sol.jpg": "", "notas.txt": "hola\n" },
          term: `$ ls fotos
gato.jpg  sol.jpg
$ pwd`,
          ops: ["/home/ana/fotos", "gato.jpg  sol.jpg", "/home/ana", "fotos"], ok: 2, salida: true,
          por: "`ls fotos` solo mira dentro de `fotos`; no mete a Ana en ella, así que sigue en `/home/ana`. Para cambiar de carpeta hace falta otro comando: `cd`." },
        { id: "u102l2-3", tipo: "opcion", q: "La carpeta `musica` existe, pero está vacía. ¿Qué pasa con este comando?",
          archivos: { "fotos/gato.jpg": "", "musica/": null },
          term: `~$ ls musica`,
          ops: ["Imprime `musica`, el nombre de la carpeta", "No imprime nada: solo vuelve a salir el prompt", "Imprime un aviso de que la carpeta está vacía", "Da error: `No such file or directory`"], ok: 1, espera: "",
          por: "Si no hay nada que listar, `ls` se queda callado. No es un error: en la terminal el silencio es buena señal, y los errores sí se anuncian con un mensaje." },
        { id: "u102l2-4", tipo: "hueco", q: "Ana está dentro de `fotos`. Completa para que mire la carpeta de arriba sin moverse.",
          archivos: { "fotos/gato.jpg": "", "fotos/sol.jpg": "", "musica/": null, "notas.txt": "hola\n" }, cwd: "/home/ana/fotos",
          term: `~/fotos$ ls
gato.jpg  sol.jpg
~/fotos$ ls ___
fotos  musica  notas.txt`,
          ops: ["..", ".", "-a", "fotos"], ok: 0,
          por: "`..` es el nombre de la carpeta de arriba, la que contiene a la actual; aquí, `/home/ana`. Un solo punto, `.`, es la carpeta actual, y `ls fotos` buscaría otra `fotos` dentro de `fotos`." },
        { id: "u102l2-5", tipo: "opcion", q: "El nombre no siempre dice qué es cada cosa. Según `ls -l`, ¿qué es `notas`?",
          archivos: { "fotos/": null, "notas": "hola\n", "tarea/": null },
          term: `~$ ls -l
total 12
drwxr-xr-x 2 ana ana 4096 Mar  3 10:15 fotos
-rw-r--r-- 1 ana ana    5 Mar  3 10:15 notas
drwxr-xr-x 2 ana ana 4096 Mar  3 10:15 tarea`,
          ops: ["Una carpeta: su renglón empieza con `d`", "Un archivo: su renglón empieza con `-`", "Una carpeta: su nombre no termina en `.txt`", "No se sabe: `ls -l` no lo dice"], ok: 1,
          por: "En `ls -l`, el primer carácter de cada renglón dice qué es: `d` (de «directory») para carpetas y `-` para archivos. El resto (permisos, dueño, tamaño, fecha) se ve en otra unidad." },
        { id: "u102l2-6", tipo: "arma", q: "Sin moverte de tu carpeta personal, arma el comando que muestra qué hay en `viajes`, dentro de `fotos`.",
          muestra: "/home/ana\n  fotos\n    gato.jpg\n    viajes\n      playa.jpg\n      volcan.jpg", rotulo: "Carpeta personal de Ana",
          archivos: { "fotos/gato.jpg": "", "fotos/viajes/playa.jpg": "", "fotos/viajes/volcan.jpg": "" },
          fichas: ["ls", "fotos/viajes", "viajes", "fotos", "viajes/fotos"], solucion: "ls fotos/viajes",
          meta: { salida: "playa.jpg  volcan.jpg", usa: ["ls"] },
          por: "`ls` acepta una ruta con varios niveles, y el orden importa: `fotos/viajes` significa «dentro de `fotos`, la carpeta `viajes`». `ls viajes` y `ls viajes/fotos` fallan, porque en la carpeta personal no hay ninguna `viajes`." },
        { id: "u102l2-7", tipo: "terminal", q: "En la carpeta `fotos` hay un archivo oculto. Haz que la terminal muestre su nombre.",
          archivos: { "fotos/.clave": "1234\n", "fotos/gato.jpg": "", "fotos/sol.jpg": "", "notas.txt": "hola\n" },
          meta: { salidaContiene: ".clave", usa: ["ls"] },
          solucion: ["ls -a fotos"],
          pista: "A `ls` le faltan dos cosas: la opción que incluye lo oculto y la carpeta donde mirar.",
          por: "Lo oculto empieza con punto y solo sale con `-a`: después de `.` y `..` aparece `.clave`. Ojo: oculto no quiere decir protegido; cualquiera lo ve con `ls -a`." },
      ],
    },
    {
      id: "u102l3", titulo: "cd: caminar",
      objetivo: "Vas a poder moverte por las carpetas con `cd`: entrar, subir, volver a casa y regresar a donde estabas.",
      chuleta: [
        { t: "`cd carpeta` («change directory») te mete en esa carpeta, y el prompt cambia para mostrar dónde estás. Si completas el nombre con Tab queda con `/` al final (`cd fotos/`): funciona igual.", c: `~$ cd fotos
~/fotos$ pwd
/home/ana/fotos` },
        { t: "`cd ..` sube un nivel: a la carpeta que contiene a la actual. `cd /` te lleva a la raíz.", c: `~/fotos$ cd ..
~$ pwd
/home/ana` },
        { t: "`cd` solo, o `cd ~`, te regresa a tu carpeta personal desde cualquier lugar." },
        { t: "`cd -` te regresa a la carpeta donde estabas justo antes, y escribe su ruta.", c: `~/fotos$ cd /
/$ cd -
/home/ana/fotos` },
        { t: "Si `cd` falla, no te mueve. `No such file or directory`: esa carpeta no existe ahí; revisa cómo la escribiste, mayúsculas incluidas. `Not a directory`: existe, pero es un archivo.", m: "bash: cd: nada: No such file or directory\nbash: cd: notas.txt: Not a directory" },
      ],
      preguntas: [
        { id: "u102l3-1", tipo: "opcion", q: "Ana abre la terminal en su carpeta personal y entra a una carpeta. ¿Qué muestra `pwd`?",
          archivos: { "fotos/gato.jpg": "", "notas.txt": "hola\n" },
          term: `$ cd fotos
$ pwd`,
          ops: ["/home/ana", "/fotos", "fotos", "/home/ana/fotos"], ok: 3, salida: true,
          por: "`cd fotos` mete a Ana en `fotos`, que está dentro de `/home/ana`. El prompt también lo diría: pasa de `~` a `~/fotos`." },
        { id: "u102l3-2", tipo: "opcion", q: "Ana empieza en su carpeta personal. ¿En qué carpeta termina?",
          muestra: "/home/ana\n  fotos\n    viajes\n  notas.txt", rotulo: "Carpeta personal de Ana",
          archivos: { "fotos/viajes/": null, "notas.txt": "hola\n" },
          term: `$ cd fotos
$ cd viajes
$ cd ..`,
          ops: ["`/home/ana/fotos`", "`/home/ana/fotos/viajes`", "`/home/ana`", "`/home`"], ok: 0, esperaCwd: "/home/ana/fotos",
          por: "`cd ..` sube un solo nivel: de `viajes` a la carpeta que la contiene, `fotos`. No regresa de golpe a la carpeta personal." },
        { id: "u102l3-3", tipo: "opcion", q: "Ana empieza en su carpeta personal. El último `cd` va solo, sin nada más. ¿Dónde queda?",
          archivos: { "fotos/": null },
          term: `$ cd fotos
$ cd /
$ cd`,
          ops: ["En la raíz `/`: un `cd` solo no hace nada", "En `/home/ana/fotos`, donde estaba antes", "En su carpeta personal, `/home/ana`", "En `/home`, donde están las carpetas personales"], ok: 2, esperaCwd: "/home/ana", soloSim: true,
          por: "`cd` sin argumentos siempre regresa a la carpeta personal, estés donde estés; hace lo mismo que `cd ~`. Para volver a la carpeta anterior existe otro atajo: `cd -`." },
        { id: "u102l3-4", tipo: "hueco", q: "Ana estaba en `viajes`, volvió a su carpeta personal y quiere regresar de un salto a donde estaba. Completa.",
          archivos: { "fotos/viajes/": null },
          term: `~$ cd fotos
~/fotos$ cd viajes
~/fotos/viajes$ cd
~$ cd ___
/home/ana/fotos/viajes`,
          ops: ["..", "-", "~", "viajes"], ok: 1,
          por: "`cd -` regresa a la carpeta donde estabas justo antes y escribe su ruta: sirve para ir y venir entre dos lugares. `cd viajes` falla desde aquí, porque `viajes` está dentro de `fotos`, y `cd ..` subiría a `/home`." },
        { id: "u102l3-5", tipo: "pares", q: "En su carpeta personal, Ana tiene la carpeta `fotos` y el archivo `notas.txt`. Une cada comando con lo que pasa.",
          pares: [["cd fotos", "entra a la carpeta fotos"], ["cd Fotos", "error: No such file or directory"], ["cd notas.txt", "error: Not a directory"], ["cd ..", "sube a /home"], ["cd..", "error: command not found"]],
          por: "`cd` únicamente entra a carpetas que existen, escritas tal cual: `Fotos` con mayúscula no existe (`No such file or directory`) y `notas.txt` es un archivo (`Not a directory`). Sin el espacio, `cd..` se lee como otro comando, y ese no existe." },
        { id: "u102l3-6", tipo: "arma", q: "Ana está en `~/fotos/viajes`. Arma el comando que la sube un nivel, a `fotos`.",
          archivos: { "fotos/viajes/": null }, cwd: "/home/ana/fotos/viajes",
          fichas: ["cd", "..", "~", ".", "fotos"], solucion: "cd ..",
          meta: { cwd: "/home/ana/fotos" },
          por: "`..` es la carpeta de arriba, la que contiene a la actual. `cd fotos` fallaría: buscaría una `fotos` dentro de `viajes`, y ahí no hay ninguna. `cd ~` se pasaría de largo: la llevaría hasta su carpeta personal." },
        { id: "u102l3-7", tipo: "terminal", q: "Dentro de `fotos` hay una sola carpeta. Entra a `fotos`, descubre cuál es y métete en ella.",
          archivos: { "fotos/gato.jpg": "", "fotos/sol.jpg": "", "fotos/viajes/": null, "notas.txt": "hola\n" },
          meta: { cwd: "/home/ana/fotos/viajes" },
          solucion: ["cd fotos", "ls -l", "cd viajes"],
          pista: "Después de entrar a `fotos`, mira con `ls -l`: el renglón de la carpeta empieza con `d`.",
          por: "Así se explora: `cd` para entrar, `ls` para mirar y otra vez `cd` para seguir. Si intentas `cd gato.jpg`, la terminal responde `Not a directory`, porque es un archivo." },
      ],
    },
    {
      id: "u102l4", titulo: "Rutas absolutas y relativas",
      objetivo: "Vas a poder llegar a cualquier carpeta escribiendo su ruta, absoluta o relativa, sin perderte.",
      chuleta: [
        { t: "Ruta absoluta: empieza con `/` y describe el camino completo desde la raíz. Lleva al mismo lugar desde cualquier carpeta.", c: `$ cd /home/ana/fotos` },
        { t: "Ruta relativa: no empieza con `/` ni con `~` y parte de la carpeta donde estás. Suele ser más corta, pero depende de dónde estés.", c: `~$ cd fotos/viajes
~/fotos/viajes$ pwd
/home/ana/fotos/viajes` },
        { t: "Atajos para armar rutas: `.` es la carpeta actual, `..` la de arriba y `~` tu carpeta personal. Se combinan: `../musica`, `../..`, `~/fotos/viajes`. Como bash cambia `~` por `/home/ana`, una ruta con `~` sirve desde cualquier carpeta.", c: `~/fotos$ cd ../musica
~/musica$ pwd
/home/ana/musica` },
        { t: "Las rutas sirven con cualquier comando, no solo con `cd`: `ls ../musica`, `ls ~/fotos`." },
        { t: "Si una ruta falla con `No such file or directory`, revisa dos cosas: dónde estás (`pwd`) y cómo empieza la ruta. `/fotos` se busca en la raíz; `fotos`, en la carpeta actual.", m: "bash: cd: /fotos: No such file or directory" },
      ],
      preguntas: [
        { id: "u102l4-1", tipo: "opcion", q: "¿Cuál de estas rutas lleva al mismo lugar sin importar en qué carpeta estés?",
          ops: ["`fotos/viajes`", "`../musica`", "`./fotos`", "`/home/ana/fotos`"], ok: 3, noCorre: true,
          por: "Empieza con `/`, así que es absoluta: describe el camino completo desde la raíz. Las otras son relativas: parten de la carpeta donde estés en ese momento." },
        { id: "u102l4-2", tipo: "opcion", q: "Ana está en su carpeta personal, y ahí sí existe la carpeta `fotos`. ¿Qué pasa con este comando?",
          archivos: { "fotos/gato.jpg": "" },
          term: `~$ cd /fotos`,
          ops: ["Entra a `fotos`: la `/` de adelante no cambia nada", "Da error: busca `fotos` en la raíz, y ahí no existe", "Va a la raíz `/` y se queda ahí, sin entrar a `fotos`", "Da error: a `cd` no se le pueden dar rutas con `/`"], ok: 1, espera: "bash: cd: /fotos: No such file or directory", soloSim: true,
          por: "Una ruta que empieza con `/` es absoluta: se busca desde la raíz, no desde donde estás. En la raíz no hay ninguna `fotos`; la de Ana es `/home/ana/fotos`, o simplemente `fotos` si está en su carpeta personal." },
        { id: "u102l4-3", tipo: "pares", q: "Ana está en `/home/ana/fotos`. Une cada ruta relativa con la carpeta a la que lleva.",
          pares: [[".", "/home/ana/fotos"], ["..", "/home/ana"], ["viajes", "/home/ana/fotos/viajes"], ["../musica", "/home/ana/musica"], ["../..", "/home"]],
          por: "Una ruta relativa se resuelve desde donde estás: `.` es la carpeta actual, cada `..` sube un nivel y un nombre baja a esa carpeta. Así, `../musica` sube a `ana` y luego entra a `musica`." },
        { id: "u102l4-4", tipo: "linea", q: "Ana empieza en su carpeta personal, donde están `fotos` y `musica`. Toca el comando que da error.",
          archivos: { "fotos/gato.jpg": "", "musica/rock/": null },
          codigo: `cd fotos
ls
cd musica
pwd`,
          ok: 2, falla: true,
          por: "Tras el primer `cd`, Ana ya está dentro de `fotos`, y ahí no hay ninguna `musica`: una ruta relativa se busca desde donde estás. Habría funcionado `cd ../musica` o `cd ~/musica`." },
        { id: "u102l4-5", tipo: "hueco", q: "Ana está en `viajes` y quiere llegar a `musica` de un solo paso. Completa la ruta.",
          muestra: "/home/ana\n  fotos\n    viajes\n  musica", rotulo: "Carpeta personal de Ana",
          archivos: { "fotos/viajes/": null, "musica/": null }, cwd: "/home/ana/fotos/viajes",
          term: `~/fotos/viajes$ cd ___/musica
~/musica$ pwd
/home/ana/musica`,
          ops: ["..", ".", "~"], ok: 2,
          por: "`~/musica` significa «desde tu carpeta personal, entra a `musica`» y funciona desde cualquier lugar. `../musica` la buscaría dentro de `fotos` y `./musica` dentro de `viajes`: en ninguna de las dos está." },
        { id: "u102l4-6", tipo: "arma", q: "Ana está en `~/fotos`. Sin moverla de ahí, arma el comando que muestra qué hay en `~/musica`.",
          muestra: "/home/ana\n  fotos\n    gato.jpg\n  musica\n    jazz\n    rock", rotulo: "Carpeta personal de Ana",
          archivos: { "fotos/gato.jpg": "", "musica/jazz/": null, "musica/rock/": null }, cwd: "/home/ana/fotos",
          fichas: ["ls", "../musica", "musica", "cd", "/musica"], solucion: "ls ../musica",
          meta: { salida: "jazz  rock", usa: ["ls"], cwd: "/home/ana/fotos" },
          por: "Las rutas sirven con cualquier comando, no solo con `cd`. Desde `fotos`, `musica` queda un nivel arriba y luego adentro: `../musica`. `ls musica` la buscaría dentro de `fotos`, y `ls /musica`, en la raíz." },
        { id: "u102l4-7", tipo: "terminal", q: "Ana está en `~/fotos/viajes`. Llévala a la carpeta `rock`, que está dentro de `~/musica`. Intenta con un solo `cd`.",
          archivos: { "fotos/viajes/": null, "musica/jazz/": null, "musica/rock/": null }, cwd: "/home/ana/fotos/viajes",
          meta: { cwd: "/home/ana/musica/rock" },
          solucion: ["cd ~/musica/rock"],
          pista: "Una ruta puede tener varios niveles. Si empieza con `~`, parte de tu carpeta personal sin importar dónde estés.",
          por: "`~/musica/rock` funciona desde cualquier lugar, porque bash la convierte en la absoluta `/home/ana/musica/rock`. La ruta relativa `../../musica/rock` llega al mismo destino: rutas distintas, un mismo lugar." },
      ],
    },
    {
      id: "u102l5", titulo: "Las carpetas del sistema",
      objetivo: "Vas a poder reconocer las carpetas principales de Linux y saber dónde buscar cada cosa.",
      chuleta: [
        { t: "`/home` guarda las carpetas personales, una por usuario: la tuya es `/home/ana`. La del administrador, el usuario `root`, está aparte: `/root`." },
        { t: "`/etc` guarda la configuración del sistema. `/var/log` guarda los registros (logs): el diario donde el sistema anota lo que va pasando." },
        { t: "`/usr/bin` y `/bin` guardan los programas; ahí vive, por ejemplo, `ls`. `/tmp` es para archivos temporales: el sistema la vacía sola." },
        { t: "`/dev` representa los dispositivos (discos, teclado) como archivos. En un Ubuntu de escritorio, las memorias USB aparecen solas como carpetas dentro de `/media`; `/mnt` se usa para discos que se agregan a mano, con un comando." },
        { t: "No hace falta memorizarlo todo: basta saber dónde buscar. Fuera de tu carpeta personal casi todo se puede mirar, pero cambiarlo requiere permisos de administrador. Excepciones: en `/tmp` cualquiera puede escribir, y a `/root` no se puede ni entrar." },
      ],
      preguntas: [
        { id: "u102l5-1", tipo: "pares", q: "Une cada carpeta del sistema con lo que guarda.",
          pares: [["/home", "carpetas personales de los usuarios"], ["/etc", "configuración del sistema"], ["/var/log", "registros de lo que va pasando"], ["/tmp", "archivos temporales"]],
          por: "Los nombres ayudan: `home` es casa, `log` es registro y `tmp` viene de temporal. No hace falta memorizarlas todas: basta saber dónde buscar cuando lo necesites." },
        { id: "u102l5-2", tipo: "opcion", q: "Quieres revisar cómo está configurado el sistema. ¿En qué carpeta buscas primero?",
          ops: ["`/tmp`", "`/etc`", "`/var/log`", "`/dev`"], ok: 1, noCorre: true,
          por: "En `/etc` vive la configuración del sistema y de muchos programas, casi siempre en archivos de texto. En `/var/log` están los registros de lo que ya pasó, no la configuración." },
        { id: "u102l5-3", tipo: "opcion", q: "Ana guarda su tarea en `/tmp` y apaga la computadora. ¿Qué riesgo corre?",
          ops: ["Que el sistema la borre: `/tmp` se vacía sola", "Ninguno: `/tmp` es otra carpeta personal", "Que ya solo el administrador pueda leerla", "Que la tarea termine copiada en `/var/log`"], ok: 0, noCorre: true,
          por: "`/tmp` es para archivos de paso y el sistema la limpia sola, por ejemplo al reiniciar. Lo que quieras conservar va en tu carpeta personal." },
        { id: "u102l5-4", tipo: "pares", q: "Une cada ruta con lo que es. Ojo: dos de ellas se parecen en el nombre.",
          pares: [["/", "la raíz: contiene a todas las demás"], ["/root", "carpeta personal del administrador"], ["/usr/bin", "programas, como ls"], ["/dev", "dispositivos, como los discos"]],
          por: "`/` es la raíz del árbol; `/root` es otra cosa: la carpeta personal del administrador, que se llama root. Los programas viven en `/usr/bin` (y en `/bin`), y los dispositivos aparecen como archivos en `/dev`." },
        { id: "u102l5-5", tipo: "opcion", q: "Conectas una memoria USB a una laptop con Ubuntu de escritorio. ¿Dónde aparece lo que trae?",
          ops: ["En una unidad aparte, con su propia letra", "En `/tmp`, junto a los archivos temporales", "En `/home`, como si fuera otro usuario", "En una carpeta nueva dentro de `/media`"], ok: 3, noCorre: true,
          por: "En Linux no hay letras de unidad: todo cuelga del mismo árbol. El escritorio de Ubuntu hace aparecer la memoria en una carpeta dentro de `/media`; en un servidor sin escritorio hay que agregarla con un comando, y para eso suele usarse `/mnt`." },
        { id: "u102l5-6", tipo: "opcion", q: "Ana, que es una usuaria normal, intenta entrar a `/root`. ¿Qué pasa?",
          archivos: {},
          term: `~$ cd /root`,
          ops: ["Entra, y el prompt cambia a `/root$`", "Queda en la raíz, porque `/root` es lo mismo que `/`", "Da error: `No such file or directory`", "Da error: `Permission denied`"], ok: 3, espera: "bash: cd: /root: Permission denied", soloSim: true,
          por: "`/root` es la carpeta personal del administrador y está cerrada para los demás: `Permission denied` significa permiso denegado. Es la excepción: casi todo lo demás se puede mirar, aunque no cambiar sin permisos de administrador." },
        { id: "u102l5-7", tipo: "terminal", q: "Ve a la carpeta donde Linux guarda los registros del sistema y mira qué hay ahí.",
          archivos: {},
          meta: { cwd: "/var/log", salidaContiene: "syslog", usa: ["ls"] },
          solucion: ["cd /var/log", "ls"], soloSim: true,
          pista: "Es una ruta absoluta de dos niveles: empieza en `/var`. Primero ve con `cd`; ya ahí, mira con `ls`.",
          por: "Los registros viven en `/var/log`, y como la ruta es absoluta, `cd /var/log` funciona desde cualquier carpeta. Mirar ahí no rompe nada: para cambiar algo harían falta permisos de administrador." },
      ],
    },
    {
      id: "u102l6", titulo: "Misión: explora el mapa", mision: true,
      objetivo: "Vas a poder explorar una carpeta que no conoces combinando `pwd`, `ls`, `cd` y las rutas.",
      chuleta: [
        { t: "Ana recibió una carpeta llamada `expedicion` y no sabe qué trae. Para explorar: `pwd` dice dónde estás, `ls` qué hay alrededor y `cd` te mueve. Mira antes de caminar." },
        { t: "`ls carpeta` mira dentro sin entrar. `ls -a` muestra también lo oculto, lo que empieza con punto.", c: `$ ls -a fotos` },
        { t: "`cd ..` sube un nivel y `cd` a secas te regresa a tu carpeta personal. Una ruta como `../../musica` hace varios pasos en un solo comando." },
      ],
      preguntas: [
        { id: "u102l6-1", tipo: "terminal", q: "Ana recibió una carpeta llamada `expedicion`. Entra en ella y mira qué trae.",
          archivos: { "expedicion/campamento/.brujula": "norte\n", "expedicion/campamento/fogata.txt": "troncos\n", "expedicion/campamento/tienda.txt": "azul\n", "expedicion/cueva/eco.txt": "hola hola\n", "expedicion/cueva/tesoro/cofre.txt": "monedas\n", "expedicion/mapa.txt": "campamento, cueva y rio\n", "expedicion/rio/balsa.txt": "madera\n", "expedicion/rio/puente.txt": "cuerdas\n" },
          meta: { cwd: "/home/ana/expedicion", salidaContiene: "mapa.txt", usa: ["ls"] },
          solucion: ["cd expedicion", "ls"],
          pista: "Son dos comandos: uno para entrar y otro para mirar alrededor.",
          por: "`cd expedicion` te mete en la carpeta y `ls` muestra lo que hay: tres carpetas y un archivo, `mapa.txt`. Entrar y mirar es el primer paso de toda exploración." },
        { id: "u102l6-2", tipo: "terminal", q: "Ana está en `expedicion`. Alguien escondió algo en `campamento`: haz que la terminal lo muestre.",
          archivos: { "expedicion/campamento/.brujula": "norte\n", "expedicion/campamento/fogata.txt": "troncos\n", "expedicion/campamento/tienda.txt": "azul\n", "expedicion/cueva/eco.txt": "hola hola\n", "expedicion/cueva/tesoro/cofre.txt": "monedas\n", "expedicion/mapa.txt": "campamento, cueva y rio\n", "expedicion/rio/balsa.txt": "madera\n", "expedicion/rio/puente.txt": "cuerdas\n" },
          cwd: "/home/ana/expedicion",
          meta: { salidaContiene: ".brujula", usa: ["ls"] },
          solucion: ["ls -a campamento"],
          pista: "Lo escondido empieza con punto, y `ls` solo lo muestra con una opción.",
          por: "Los nombres que empiezan con punto no salen en un `ls` normal. `ls -a campamento` los muestra sin necesidad de entrar: ahí aparece `.brujula`." },
        { id: "u102l6-3", tipo: "terminal", q: "Ana sigue en `expedicion`. En algún lugar ahí dentro está `cofre.txt`: entra a donde esté y muéstralo con `ls`.",
          archivos: { "expedicion/campamento/.brujula": "norte\n", "expedicion/campamento/fogata.txt": "troncos\n", "expedicion/campamento/tienda.txt": "azul\n", "expedicion/cueva/eco.txt": "hola hola\n", "expedicion/cueva/tesoro/cofre.txt": "monedas\n", "expedicion/mapa.txt": "campamento, cueva y rio\n", "expedicion/rio/balsa.txt": "madera\n", "expedicion/rio/puente.txt": "cuerdas\n" },
          cwd: "/home/ana/expedicion",
          meta: { cwd: "/home/ana/expedicion/cueva/tesoro", salidaContiene: "cofre.txt", usa: ["ls"] },
          solucion: ["ls", "ls cueva", "cd cueva/tesoro", "ls"],
          pista: "Asómate a cada carpeta con `ls carpeta` antes de entrar: el cofre está dos niveles abajo. Ya dentro, un `ls` más lo muestra.",
          por: "Explorar es repetir dos pasos: `ls` para mirar y `cd` para avanzar. El cofre estaba en `cueva/tesoro`, dos niveles abajo de `expedicion`." },
        { id: "u102l6-4", tipo: "terminal", q: "Ana está en `expedicion/cueva/tesoro` y quiere ir a `expedicion/rio`. Llévala; si puedes, con un solo `cd`.",
          archivos: { "expedicion/campamento/.brujula": "norte\n", "expedicion/campamento/fogata.txt": "troncos\n", "expedicion/campamento/tienda.txt": "azul\n", "expedicion/cueva/eco.txt": "hola hola\n", "expedicion/cueva/tesoro/cofre.txt": "monedas\n", "expedicion/mapa.txt": "campamento, cueva y rio\n", "expedicion/rio/balsa.txt": "madera\n", "expedicion/rio/puente.txt": "cuerdas\n" },
          cwd: "/home/ana/expedicion/cueva/tesoro",
          meta: { cwd: "/home/ana/expedicion/rio" },
          solucion: ["cd ../../rio"],
          pista: "Desde `tesoro`, la carpeta `rio` queda dos niveles arriba y uno abajo. Cada `..` sube un nivel.",
          por: "`../../rio` sube de `tesoro` a `cueva`, de `cueva` a `expedicion` y ahí entra a `rio`. También se vale ir paso a paso, o usar `~/expedicion/rio`." },
        { id: "u102l6-5", tipo: "terminal", q: "Fin de la expedición. Desde `rio`, regresa a tu carpeta personal y comprueba con `pwd` que llegaste.",
          archivos: { "expedicion/campamento/.brujula": "norte\n", "expedicion/campamento/fogata.txt": "troncos\n", "expedicion/campamento/tienda.txt": "azul\n", "expedicion/cueva/eco.txt": "hola hola\n", "expedicion/cueva/tesoro/cofre.txt": "monedas\n", "expedicion/mapa.txt": "campamento, cueva y rio\n", "expedicion/rio/balsa.txt": "madera\n", "expedicion/rio/puente.txt": "cuerdas\n" },
          cwd: "/home/ana/expedicion/rio",
          meta: { cwd: "/home/ana", salida: "/home/ana", usa: ["pwd"] },
          solucion: ["cd", "pwd"],
          pista: "Para volver a casa basta `cd` solo, sin ninguna ruta. Después comprueba con `pwd`.",
          por: "`cd` sin argumentos te regresa a tu carpeta personal desde cualquier lugar, y `pwd` lo confirma: `/home/ana`. Con eso ya sabes ir, mirar y volver." },
      ],
    },
  ],
});
