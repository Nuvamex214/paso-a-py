// Linux, unidad 5: Conectar comandos.
// Se registra en window.PASO.linux, aparte de las unidades de Python: así una copia vieja de app.js
// (que no sabe mostrar este curso) no la ve si el teléfono quedó a medio actualizar.
window.PASO = window.PASO || { unidades: [] };
(window.PASO.linux = window.PASO.linux || []).push({
  id: "u105", curso: "linux",
  titulo: "Conectar comandos", sub: "Redirecciones, tuberías y variables",
  lecciones: [
    {
      id: "u105l1", titulo: "> y >>: guardar la salida",
      objetivo: "Vas a poder guardar en un archivo lo que imprime un comando, sin borrar nada por accidente.",
      chuleta: [
        { t: "`comando > archivo` es una redirección: la salida va al archivo en vez de a la pantalla. Si el archivo no existe, lo crea.", c: `$ echo "pan" > lista.txt
$ cat lista.txt
pan` },
        { t: "Cuidado: si el archivo ya existe, `>` lo sobrescribe. Borra lo que tenía y deja solo lo nuevo, sin preguntar y sin papelera." },
        { t: "`>>` agrega al final y conserva lo anterior; si el archivo no existe, también lo crea. Si dudas, usa `>>`.", c: `$ echo "leche" >> lista.txt
$ cat lista.txt
pan
leche` },
        { t: "Funciona con cualquier comando que imprima algo. `ls` escribe en el archivo un nombre por renglón, y `cat` con dos archivos los junta en uno.", c: `$ ls fotos > contenido.txt
$ cat a.txt b.txt > todo.txt` },
        { t: "No guardes en el mismo archivo que estás leyendo: `sort lista.txt > lista.txt` lo deja vacío, porque `>` lo vacía antes de que `sort` lo lea. Guarda con otro nombre y después, si quieres, renómbralo con `mv`." },
      ],
      preguntas: [
        {
          id: "u105l1-1", tipo: "opcion", q: "¿Qué aparece en la pantalla al ejecutar este comando?",
          archivos: {},
          term: `$ echo "pan" > lista.txt`,
          ops: ["La palabra `pan`, como siempre", "Nada: `pan` se guardó en el archivo", "El nombre del archivo: `lista.txt`", "Un error, porque `lista.txt` no existe"], ok: 1, espera: "",
          por: "`>` desvía la salida: en vez de llegar a la pantalla, se guarda en el archivo. Como `lista.txt` no existía, se crea en ese momento.",
        },
        {
          id: "u105l1-2", tipo: "opcion", q: "Ana quería agregar `huevo` a su lista, pero usó `>`. ¿Qué muestra el último `cat`?",
          archivos: { "lista.txt": "pan\nleche\n" },
          term: `$ cat lista.txt
pan
leche
$ echo "huevo" > lista.txt
$ cat lista.txt`,
          ops: ["pan\nleche\nhuevo", "huevo\npan\nleche", "huevo", "pan\nleche"], ok: 2, salida: true,
          por: "`>` vacía el archivo antes de escribir, así que `pan` y `leche` se perdieron. Para agregar sin borrar hacía falta `>>`.",
        },
        {
          id: "u105l1-3", tipo: "hueco", q: "Completa para agregar `cafe` al final sin borrar lo que ya había.",
          archivos: { "lista.txt": "pan\nleche\n" },
          term: `$ echo "cafe" ___ lista.txt
$ cat lista.txt
pan
leche
cafe`,
          ops: [">", ">>", "<", "|"], ok: 1,
          por: "`>>` agrega al final y conserva lo anterior. Con `>` el archivo se habría quedado solo con `cafe`.",
        },
        {
          id: "u105l1-4", tipo: "opcion", q: "Ana quiso ordenar su lista y guardarla en el mismo archivo. ¿Qué muestra el último `cat`?",
          archivos: { "lista.txt": "pan\nleche\ncafe\n" },
          term: `$ cat lista.txt
pan
leche
cafe
$ sort lista.txt > lista.txt
$ cat lista.txt`,
          ops: ["La lista ordenada: cafe, leche, pan", "Nada: el archivo quedó vacío", "La lista igual que antes, sin ordenar", "La lista dos veces: como estaba y ordenada"], ok: 1, espera: "",
          por: "`>` vacía el archivo antes de que `sort` empiece, así que `sort` ya no encuentra nada que leer. Guarda el resultado en un archivo con otro nombre.",
        },
        {
          id: "u105l1-5", tipo: "arma", q: "`contenido.txt` guarda una lista vieja. Reemplázala por lo que hay ahora en la carpeta `fotos`.",
          archivos: { "contenido.txt": "viejo.jpg\n", "fotos/": null, "fotos/gato.jpg": "", "fotos/playa.jpg": "" },
          fichas: ["ls", "fotos", ">", "contenido.txt", ">>", "<"], solucion: "ls fotos > contenido.txt",
          meta: { contenido: { "contenido.txt": "gato.jpg\nplaya.jpg\n" } },
          por: "Aquí sí conviene `>`: reemplaza la lista vieja por la salida de `ls fotos`. Con `>>` la lista nueva quedaría pegada debajo de la vieja.",
        },
        {
          id: "u105l1-6", tipo: "terminal", q: "Agrega el renglón `martes soleado` al final de `diario.txt`, sin borrar lo que ya tiene.",
          archivos: { "diario.txt": "lunes nublado\n" },
          meta: { contenido: { "diario.txt": "lunes nublado\nmartes soleado\n" } },
          solucion: [`echo "martes soleado" >> diario.txt`],
          pista: "Usa `echo` con el texto y la redirección que agrega al final.",
          por: "`>>` pone el renglón nuevo debajo de lo que ya había. Con un solo `>` el diario se habría quedado solo con el martes.",
        },
        {
          id: "u105l1-7", tipo: "terminal", q: "Junta `enero.txt` y `febrero.txt`, en ese orden, en un archivo nuevo llamado `gastos.txt`.",
          archivos: { "enero.txt": "luz 300\nagua 120\n", "febrero.txt": "luz 280\nagua 115\n" },
          meta: { contenido: { "gastos.txt": "luz 300\nagua 120\nluz 280\nagua 115\n" } },
          solucion: ["cat enero.txt febrero.txt > gastos.txt"],
          pista: "`cat` puede leer dos archivos seguidos. Manda lo que imprime al archivo nuevo.",
          por: "`cat` imprime los dos archivos, uno tras otro, y `>` guarda todo eso en `gastos.txt`. El nombre de `cat` viene de ahí: concatenar, que es unir.",
        },
      ],
    },
    {
      id: "u105l2", titulo: "La tubería |",
      objetivo: "Vas a poder conectar comandos con una tubería para que uno trabaje con la salida del otro.",
      chuleta: [
        { t: "`a | b` es una tubería: la salida de `a` se vuelve la entrada de `b`. Se lee de izquierda a derecha, como una línea de montaje.", c: `$ ls | wc -l
3` },
        { t: "Dentro de una tubería, `ls` entrega un nombre por renglón. Por eso `ls | wc -l` dice cuántas cosas hay en la carpeta." },
        { t: "Puedes unir varios comandos: cada `|` le pasa el resultado al siguiente.", c: `$ cat lista.txt | sort | head -n 3` },
        { t: "Dos combinaciones muy usadas: contar repetidos y contar renglones que coinciden.", c: `$ sort nombres.txt | uniq -c
$ grep ERROR registro.log | wc -l` },
        { t: "No confundas `|` con `>`: la tubería conecta con otro comando; `>` manda a un archivo. Se pueden combinar: `sort lista.txt | uniq > limpia.txt`." },
      ],
      preguntas: [
        {
          id: "u105l2-1", tipo: "opcion", q: "¿Qué hace la tubería `|` en el último comando?",
          archivos: { "nombres.txt": "luis\nana\nluis\n" },
          term: `$ cat nombres.txt
luis
ana
luis
$ sort nombres.txt | uniq
ana
luis`,
          ops: ["Pasa la salida de `sort` como entrada de `uniq`", "Guarda la salida de `sort` en un archivo `uniq`", "Ejecuta `uniq` solo si `sort` salió bien", "Ejecuta `sort` y `uniq` sin conectarlos"], ok: 0,
          por: "La tubería conecta dos comandos: lo que `sort` iba a imprimir en pantalla lo recibe `uniq`, que quita los repetidos y muestra el resultado.",
        },
        {
          id: "u105l2-2", tipo: "opcion", q: "¿Qué imprime el último comando?",
          archivos: { "fotos/": null, "musica/": null, "notas.txt": "hola\n" },
          term: `$ ls
fotos  musica  notas.txt
$ ls | wc -l`,
          ops: ["1", "3", "3 notas.txt", "fotos  musica  notas.txt"], ok: 1, salida: true,
          por: "Dentro de una tubería, `ls` entrega un nombre por renglón y `wc -l` cuenta esos renglones: 3. Como `wc` no recibió ningún archivo, imprime solo el número.",
        },
        {
          id: "u105l2-3", tipo: "opcion", q: "¿Qué imprime el último comando?",
          archivos: { "colores.txt": "rojo\nazul\nrojo\n" },
          term: `$ cat colores.txt
rojo
azul
rojo
$ sort colores.txt | uniq -c`,
          ops: ["      1 azul\n      2 rojo", "      2 rojo\n      1 azul", "      1 rojo\n      1 azul\n      1 rojo", "azul\nrojo"], ok: 0, salida: true,
          por: "`sort` deja juntos los renglones iguales y `uniq -c` cuenta cada grupo. Sin `sort`, `uniq` no vería juntos los dos `rojo` y los contaría por separado.",
        },
        {
          id: "u105l2-4", tipo: "hueco", q: "Completa para contar cuántos renglones de `registro.log` dicen ERROR.",
          archivos: { "registro.log": "INFO inicio\nERROR disco lleno\nINFO respaldo\nERROR sin red\n" },
          term: `$ cat registro.log
INFO inicio
ERROR disco lleno
INFO respaldo
ERROR sin red
$ grep ERROR registro.log ___ wc -l
2`,
          ops: [">", "|", "<", ">>"], ok: 1,
          por: "`grep` deja pasar solo los renglones con ERROR y la tubería se los entrega a `wc -l`, que los cuenta. Con `>` se habría creado un archivo llamado `wc`.",
        },
        {
          id: "u105l2-5", tipo: "linea", q: "Uno de estos renglones conecta la tubería con un archivo, no con un comando. Toca el que da error.",
          archivos: { "lista.txt": "pan\nleche\ncafe\n" },
          codigo: `ls | wc -l
sort lista.txt | head -n 2
cat lista.txt | copia.txt
grep pan lista.txt | wc -l`,
          ok: 2, falla: true,
          por: "A la derecha de `|` va un comando. `copia.txt` no lo es, así que bash responde `command not found`. Para guardar en un archivo se usa `>`.",
        },
        {
          id: "u105l2-6", tipo: "arma", q: "Arma el comando que ordena `lista.txt` y muestra solo los 2 primeros renglones del resultado.",
          archivos: { "lista.txt": "pan\nleche\ncafe\narroz\n" },
          fichas: ["sort", "lista.txt", "|", "head", "-n", "2", ">", "tail"], solucion: "sort lista.txt | head -n 2",
          meta: { salida: "arroz\ncafe", usa: ["sort", "head"] },
          por: "Primero `sort` ordena todo y después `head -n 2` se queda con los dos primeros. Al revés, `head` tomaría los dos primeros renglones del archivo sin ordenar y `sort` solo acomodaría esos dos.",
        },
        {
          id: "u105l2-7", tipo: "terminal", q: "`invitados.txt` tiene nombres repetidos. Muestra cuántos nombres distintos hay, uniendo `sort`, `uniq` y `wc`.",
          archivos: { "invitados.txt": "luis\nana\nrosa\nana\nluis\n" },
          meta: { salida: "3", usa: ["sort", "wc"] },
          solucion: ["sort invitados.txt | uniq | wc -l"],
          pista: "Son tres estaciones: ordenar, quitar repetidos y contar renglones. Une cada una con `|`.",
          por: "`sort` junta los repetidos, `uniq` deja uno de cada uno y `wc -l` cuenta los renglones que quedan. Cada `|` pasa el resultado a la siguiente estación.",
        },
      ],
    },
    {
      id: "u105l3", titulo: "Entrada, errores y /dev/null",
      objetivo: "Vas a poder separar los mensajes de error de la salida normal y darle un archivo como entrada a un comando.",
      chuleta: [
        { t: "Un comando tiene dos salidas: la normal (canal 1) y la de errores (canal 2). Las dos llegan a la pantalla, pero por caminos separados. En los tutoriales se llaman `stdout` y `stderr`." },
        { t: "`>` solo guarda la salida normal, y `|` solo pasa la salida normal al siguiente comando. Los mensajes de error siguen saliendo en la pantalla.", c: `$ cat nada > salida.txt
cat: nada: No such file or directory` },
        { t: "`2>` guarda los errores en un archivo. `2> /dev/null` los descarta: `/dev/null` es un agujero negro, lo que entra ahí desaparece. Úsalo con cuidado: un error que no ves tampoco te avisa.", c: `$ cat nada 2> errores.txt
$ cat nada 2> /dev/null` },
        { t: "Para juntar las dos salidas en un archivo: primero `> archivo` y al final `2>&1`, que significa: los errores, al mismo lugar que la salida normal.", c: `$ cat notas.txt nada > todo.txt 2>&1` },
        { t: "`<` va al revés: le da un archivo al comando como entrada. Así `wc -l` imprime solo el número.", c: `$ wc -l < lista.txt
3` },
      ],
      preguntas: [
        {
          id: "u105l3-1", tipo: "opcion", q: "Había un `>`, pero el mensaje salió en la pantalla. ¿Por qué?",
          archivos: {},
          term: `$ cat nada > salida.txt
cat: nada: No such file or directory`,
          ops: ["Porque `>` no funciona con el comando `cat`", "Porque `salida.txt` todavía no existía", "Porque `>` solo guarda la salida normal", "Porque para guardar errores va `>>`"], ok: 2,
          por: "Los errores viajan por un canal aparte, el 2. `>` solo desvía el canal 1, la salida normal, así que el mensaje de error sigue llegando a la pantalla.",
        },
        {
          id: "u105l3-2", tipo: "opcion", q: "Mira lo que sale la primera vez. ¿Qué queda en la pantalla con el segundo comando?",
          archivos: { "notas.txt": "hola\n" },
          term: `$ cat notas.txt nada
hola
cat: nada: No such file or directory
$ cat notas.txt nada 2> errores.txt`,
          ops: ["cat: nada: No such file or directory", "hola", "hola\ncat: nada: No such file or directory"], ok: 1, salida: true,
          por: "`2>` manda solo los errores a `errores.txt`. La salida normal, `hola`, sigue su camino a la pantalla.",
        },
        {
          id: "u105l3-3", tipo: "opcion", q: "¿Qué imprime el último comando?",
          archivos: { "lista.txt": "pan\nleche\ncafe\n" },
          term: `$ wc -l lista.txt
3 lista.txt
$ wc -l < lista.txt`,
          ops: ["3 lista.txt", "lista.txt", "pan\nleche\ncafe", "3"], ok: 3, salida: true,
          por: "Con `<`, el contenido le llega a `wc` por la entrada y `wc` nunca ve el nombre del archivo. Por eso imprime solo el número.",
        },
        {
          id: "u105l3-4", tipo: "hueco", q: "Completa para descartar el mensaje de error sin crear ningún archivo.",
          archivos: { "notas.txt": "hola\n" },
          term: `$ cat notas.txt nada 2> ___
hola
$ ls
notas.txt`,
          ops: ["null", "/dev/null", "errores.txt"], ok: 1,
          por: "`/dev/null` es un archivo especial del sistema que descarta todo lo que recibe. `null` a secas crearía un archivo con ese nombre en tu carpeta.",
        },
        {
          id: "u105l3-5", tipo: "pares", q: "Une cada redirección con lo que hace.",
          pares: [[">", "Guarda la salida normal"], ["2>", "Guarda los mensajes de error"], ["2> /dev/null", "Descarta los mensajes de error"], ["2>&1", "Une los errores a la salida normal"], ["<", "Usa un archivo como entrada"]],
          por: "El 2 siempre habla de los errores: `2>` los guarda, `2> /dev/null` los descarta y `2>&1` los junta con la salida normal. `<` es la única que alimenta al comando.",
        },
        {
          id: "u105l3-6", tipo: "arma", q: "`cat notas.txt nada` imprime un renglón y un error. Arma el comando que guarda las dos cosas en `todo.txt`.",
          archivos: { "notas.txt": "hola\n" },
          fichas: ["cat", "notas.txt", "nada", ">", "todo.txt", "2>&1", "2>", "<"], solucion: "cat notas.txt nada > todo.txt 2>&1",
          meta: { contenido: { "todo.txt": "hola\ncat: nada: No such file or directory\n" } },
          por: "`> todo.txt` manda ahí la salida normal y `2>&1` agrega: los errores, al mismo lugar. Por eso `2>&1` va al final, cuando el destino ya está dicho.",
        },
        {
          id: "u105l3-7", tipo: "terminal", q: "Ejecuta `cat notas.txt nada` de modo que la salida normal quede en `bien.txt` y el error en `mal.txt`.",
          archivos: { "notas.txt": "hola\n" },
          meta: { contenido: { "bien.txt": "hola\n", "mal.txt": "cat: nada: No such file or directory\n" } },
          solucion: ["cat notas.txt nada > bien.txt 2> mal.txt"],
          pista: "Un mismo comando puede llevar dos redirecciones: una para la salida normal y otra, con el 2, para los errores.",
          por: "Cada canal puede ir a su propio archivo: `>` desvía el 1, la salida normal, y `2>` desvía el 2, los errores. En la pantalla ya no queda nada.",
        },
      ],
    },
    {
      id: "u105l4", titulo: "Encadenar con ;, && y ||",
      objetivo: "Vas a poder poner varios comandos en un renglón y decidir si el segundo depende de cómo salió el primero.",
      chuleta: [
        { t: "`a ; b` ejecuta `a` y después `b`, pase lo que pase con `a`." },
        { t: "`a && b` ejecuta `b` solo si `a` salió bien. Es la forma segura de encadenar, sobre todo antes de un `rm`.", c: `$ mkdir fotos && cd fotos
$ cd basura && rm *.txt` },
        { t: "`a || b` ejecuta `b` solo si `a` falló. Sirve para avisar o tener un plan B.", c: `$ cd nada || echo "no existe"
bash: cd: nada: No such file or directory
no existe` },
        { t: "Cada comando deja un número al terminar, su código de salida: 0 significa que salió bien y cualquier otro, que hubo un error. Queda guardado en `$?`.", c: `$ cat nada
cat: nada: No such file or directory
$ echo $?
1` },
        { t: "No confundas `||` con `|`. Una sola barra es una tubería; dos barras significan: si falló, entonces." },
      ],
      preguntas: [
        {
          id: "u105l4-1", tipo: "opcion", q: "¿Qué diferencia hay entre `a ; b` y `a && b`?",
          ops: ["Con `;`, `b` se ejecuta solo si `a` salió bien", "Con `&&`, `b` se ejecuta solo si `a` salió bien", "Con `&&`, `a` y `b` se ejecutan al mismo tiempo", "Ninguna: son dos formas de escribir lo mismo"], ok: 1, noCorre: true,
          por: "`;` solo separa: el segundo comando se ejecuta siempre. `&&` pone una condición: el segundo se ejecuta solo si el primero terminó sin error.",
        },
        {
          id: "u105l4-2", tipo: "opcion", q: "Ana quería vaciar la carpeta `basura`, pero esa carpeta no existe. ¿Qué pasó con sus archivos?",
          archivos: { "notas.txt": "hola\n", "tareas.txt": "lavar\n" },
          term: `~$ ls
notas.txt  tareas.txt
~$ cd basura ; rm *.txt
bash: cd: basura: No such file or directory
~$ ls`,
          ops: ["Siguen ahí: al fallar `cd`, el renglón se detiene", "Se borraron: `;` ejecuta `rm` aunque `cd` falle", "Siguen ahí: `rm` buscó dentro de `basura`", "Se movieron a una carpeta `basura` nueva"], ok: 1, espera: "",
          por: "Con `;`, `rm` se ejecuta aunque `cd` falle, y como Ana seguía en `~`, borró sus propios archivos. Con `cd basura && rm *.txt` no se habría borrado nada.",
        },
        {
          id: "u105l4-3", tipo: "opcion", q: "`$?` guarda cómo terminó el último comando. ¿Qué imprime el último `echo $?`?",
          archivos: {},
          term: `$ cat nada
cat: nada: No such file or directory
$ echo $?
1
$ mkdir fotos
$ echo $?`,
          ops: ["1", "2", "0", "fotos"], ok: 2, salida: true,
          por: "0 significa que el comando salió bien: cero errores. Cualquier otro número, como el 1 que dejó `cat`, avisa que algo falló.",
        },
        {
          id: "u105l4-4", tipo: "hueco", q: "Completa para que `rm` se ejecute solo si `cd` logró entrar a la carpeta.",
          archivos: { "notas.txt": "hola\n", "tareas.txt": "lavar\n" },
          term: `~$ cd basura ___ rm *.txt
bash: cd: basura: No such file or directory
~$ ls
notas.txt  tareas.txt`,
          ops: ["||", ";", "&&"], ok: 2,
          por: "Con `&&`, como `cd` falló, `rm` ya no se ejecuta y los archivos siguen ahí. Con `;` o con `||`, `rm` habría borrado los archivos de la carpeta equivocada.",
        },
        {
          id: "u105l4-5", tipo: "pares", q: "Une cada forma de juntar dos comandos con lo que hace.",
          pares: [["a ; b", "Ejecuta b pase lo que pase con a"], ["a && b", "Ejecuta b solo si a salió bien"], ["a || b", "Ejecuta b solo si a falló"], ["a | b", "Pasa la salida de a como entrada de b"]],
          por: "`;` no revisa nada, `&&` exige que el primero salga bien y `||` es el plan B. Una sola barra, `|`, es otra cosa: una tubería.",
        },
        {
          id: "u105l4-6", tipo: "arma", q: "Arma el comando que crea la carpeta `viajes` y, solo si se pudo crear, pone dentro el archivo `plan.txt`.",
          archivos: {},
          fichas: ["mkdir", "viajes", "&&", "touch", "viajes/plan.txt", "||"], solucion: "mkdir viajes && touch viajes/plan.txt",
          meta: { esDir: ["viajes"], esArchivo: ["viajes/plan.txt"] },
          por: "`&&` ejecuta `touch` solo si `mkdir` salió bien. Si la carpeta no se pudiera crear, no tendría caso intentar poner un archivo dentro.",
        },
        {
          id: "u105l4-7", tipo: "terminal", q: "En un renglón: entra a `respaldo` y, solo si falla, créala. Ejecútalo dos veces: primero la crea y luego entra.",
          archivos: {},
          meta: { cwd: "/home/ana/respaldo", linea: "\\bcd\\b.*\\|\\|.*\\bmkdir\\b" },
          solucion: ["cd respaldo || mkdir respaldo", "cd respaldo || mkdir respaldo"],
          pista: "Une `cd` y `mkdir` con el operador que ejecuta el segundo solo cuando el primero falla. La tecla ↑ repite el renglón. Si algo quedó enredado, toca «Empezar de nuevo».",
          por: "La primera vez `cd` falla y `||` deja pasar a `mkdir`; la segunda, `cd` entra y `mkdir` ya no se ejecuta. Con `;`, `mkdir` se habría ejecutado las dos veces y habría otra `respaldo` dentro de la primera.",
        },
      ],
    },
    {
      id: "u105l5", titulo: "Variables y comillas",
      objetivo: "Vas a poder guardar valores en variables y elegir bien entre comillas simples y dobles.",
      chuleta: [
        { t: "`nombre=Ana` guarda un valor en una variable, como en Python, pero todo pegado: sin espacios alrededor del `=`. Para leerla se le pone `$` delante.", c: `$ nombre=Ana
$ echo "Hola, $nombre"
Hola, Ana` },
        { t: "Con espacios falla: bash cree que `nombre` es un comando y que `=` y `Ana` son sus argumentos.", m: "bash: nombre: command not found" },
        { t: "Con comillas dobles, o sin comillas, el `$` sí se sustituye. Con comillas simples todo queda literal. Si el valor lleva espacios, enciérralo entre comillas: `saludo=\"Hola a todos\"`.", c: `$ echo 'Hola, $nombre'
Hola, $nombre` },
        { t: "El sistema ya trae variables, en mayúsculas: `$HOME` (tu carpeta personal), `$USER` (tu usuario) y `$PATH` (las carpetas donde bash busca los comandos). Para las tuyas usa minúsculas." },
        { t: "`$(comando)` ejecuta un comando y pone su salida ahí mismo, dentro de otro.", c: `$ echo "Estoy en $(pwd)"
Estoy en /home/ana` },
      ],
      preguntas: [
        {
          id: "u105l5-1", tipo: "opcion", q: "¿Qué imprime el último comando?",
          archivos: {},
          term: `$ nombre=Ana
$ echo "Hola, $nombre"`,
          ops: ["Hola, $nombre", "Hola, nombre", "Hola, Ana", "Hola,"], ok: 2, salida: true,
          por: "Dentro de comillas dobles, bash cambia `$nombre` por el valor guardado. Es la misma idea que una variable de Python, solo que aquí se lee con `$` delante.",
        },
        {
          id: "u105l5-2", tipo: "opcion", q: "Fíjate en las comillas. ¿Qué imprime el último comando?",
          archivos: {},
          term: `$ nombre=Ana
$ echo 'Hola, $nombre'`,
          ops: ["Hola, $nombre", "Hola, Ana", "'Hola, Ana'", "Hola, nombre"], ok: 0, salida: true,
          por: "Las comillas simples dejan todo literal: el `$` pierde su poder y se imprime tal cual. Para que se sustituya hacen falta comillas dobles.",
        },
        {
          id: "u105l5-3", tipo: "linea", q: "Toca el renglón que da error.",
          archivos: {},
          codigo: `ciudad=Puebla
saludo="Hola a todos"
edad = 30
echo "$saludo desde $ciudad"`,
          ok: 2, falla: true,
          por: "En Python `edad = 30` funciona. En bash no: con espacios alrededor del `=`, cree que `edad` es un comando y responde `command not found`.",
        },
        {
          id: "u105l5-4", tipo: "pares", q: "Une cada variable con lo que guarda.",
          pares: [["$HOME", "Tu carpeta personal"], ["$USER", "Tu nombre de usuario"], ["$PATH", "Carpetas donde se buscan los comandos"], ["$?", "Cómo terminó el último comando"]],
          por: "`$HOME`, `$USER` y `$PATH` las define el sistema. Cuando escribes `ls`, bash lo busca en las carpetas de `$PATH`; si no está en ninguna, responde `command not found`.",
        },
        {
          id: "u105l5-5", tipo: "hueco", q: "Completa para que el mensaje termine con la carpeta actual, calculada por un comando.",
          archivos: {},
          term: `~$ echo Estoy en ___
Estoy en /home/ana`,
          ops: ["$pwd", "$(pwd)", "pwd", "'$(pwd)'"], ok: 1,
          por: "`$(pwd)` ejecuta `pwd` y pone su salida en ese lugar. `$pwd` buscaría una variable llamada `pwd`, que no existe, y entre comillas simples todo queda literal.",
        },
        {
          id: "u105l5-6", tipo: "arma", q: "Arma el comando que guarda `Soy ana` en `quien.txt`. El nombre debe salir de la variable que guarda tu usuario.",
          archivos: {},
          fichas: ["echo", "Soy", "$USER", ">", "quien.txt", "'$USER'", "USER"], solucion: "echo Soy $USER > quien.txt",
          meta: { contenido: { "quien.txt": "Soy ana\n" } },
          por: "`$USER` se cambia por tu nombre de usuario, `ana`. Entre comillas simples se guardaría el texto `$USER` tal cual, y sin `$` solo la palabra USER.",
        },
        {
          id: "u105l5-7", tipo: "terminal", q: "Guarda `azul` en una variable llamada `color` y úsala para mostrar `Mi color es azul`.",
          archivos: {},
          meta: { salida: "Mi color es azul", usa: ["echo"], linea: "\\$\\{?color" },
          solucion: ["color=azul", `echo "Mi color es $color"`],
          pista: "Primero crea la variable, todo pegado. Después un `echo` con comillas dobles y la variable con `$`.",
          por: "La variable se crea sin espacios alrededor del `=` y se lee con `$`. Dentro de comillas dobles, o sin comillas, `$color` se cambia por su valor; entre comillas simples se imprimiría tal cual.",
        },
      ],
    },
    {
      id: "u105l6", titulo: "Misión: la línea de montaje", mision: true,
      objetivo: "Vas a poder combinar redirecciones, tuberías, `&&` y `$( )` para sacar un reporte de principio a fin.",
      chuleta: [
        { t: "Ana coordina un taller. En `asistencia.txt` anota un nombre por cada llegada y en `registro.log` queda lo que pasó en el salón. Puedes mirar cualquier archivo con `cat`." },
        { t: "Contar: `wc -l < archivo` da solo el número. Contar repetidos: `sort archivo | uniq -c`." },
        { t: "Guardar: `>` crea o reemplaza y `>>` agrega al final. Pueden ir al final de una tubería.", c: `$ sort lista.txt | uniq > limpia.txt` },
        { t: "Ordenar números: `sort -n` los deja de menor a mayor, así que el más grande queda en el último renglón." },
        { t: "Encadenar: `a && b` ejecuta `b` solo si `a` salió bien. Meter un resultado en un texto: `$(comando)` dentro de comillas dobles." },
      ],
      preguntas: [
        {
          id: "u105l6-1", tipo: "terminal", q: "Ana anota en `asistencia.txt` un nombre por cada llegada al taller. Muestra cuántas hubo: solo el número.",
          archivos: { "asistencia.txt": "luis\nana\nrosa\nluis\nana\nluis\n", "registro.log": "INFO taller abierto\nERROR proyector sin cable\nINFO lista impresa\nERROR falta cafe\nINFO taller cerrado\n" },
          meta: { salida: "6", usa: ["wc"] },
          solucion: ["wc -l < asistencia.txt"],
          pista: "`wc -l` cuenta renglones. Para que no imprima el nombre del archivo, pásale el contenido con `<` o con una tubería. Ojo con la dirección: `>` vaciaría `asistencia.txt`; si te pasa, toca «Empezar de nuevo».",
          por: "Cuando `wc -l` recibe el contenido por `<` o por una tubería, no conoce el nombre del archivo e imprime solo el número.",
        },
        {
          id: "u105l6-2", tipo: "terminal", q: "Ahora cuenta cuántas veces llegó cada persona y guarda ese conteo en `conteo.txt`, tal como sale de `uniq -c`.",
          archivos: { "asistencia.txt": "luis\nana\nrosa\nluis\nana\nluis\n", "registro.log": "INFO taller abierto\nERROR proyector sin cable\nINFO lista impresa\nERROR falta cafe\nINFO taller cerrado\n" },
          meta: { contenido: { "conteo.txt": "      2 ana\n      3 luis\n      1 rosa\n" } },
          solucion: ["sort asistencia.txt | uniq -c > conteo.txt"],
          pista: "`sort` junta los nombres iguales, `uniq -c` cuenta cada grupo y una redirección al final guarda el resultado.",
          por: "La tubería ordena y cuenta. El `>` va al final porque guarda lo que sale del último comando, es decir, el conteo ya terminado.",
        },
        {
          id: "u105l6-3", tipo: "terminal", q: "Con `conteo.txt` ya guardado y una tubería, muestra solo el renglón de quien llegó más veces.",
          archivos: { "asistencia.txt": "luis\nana\nrosa\nluis\nana\nluis\n", "conteo.txt": "      2 ana\n      3 luis\n      1 rosa\n", "registro.log": "INFO taller abierto\nERROR proyector sin cable\nINFO lista impresa\nERROR falta cafe\nINFO taller cerrado\n" },
          meta: { salida: "      3 luis", usa: ["sort"] },
          solucion: ["sort -n conteo.txt | tail -n 1"],
          pista: "`sort -n` ordena por número, de menor a mayor. El más grande queda en el último renglón.",
          por: "`sort -n` ordena el conteo de menor a mayor y `tail -n 1` se queda con el último renglón, que es el más alto.",
        },
        {
          id: "u105l6-4", tipo: "terminal", q: "En un renglón: manda a `errores.txt` los renglones con ERROR de `registro.log` y, si sale bien, muestra `listo`.",
          archivos: { "asistencia.txt": "luis\nana\nrosa\nluis\nana\nluis\n", "conteo.txt": "      2 ana\n      3 luis\n      1 rosa\n", "registro.log": "INFO taller abierto\nERROR proyector sin cable\nINFO lista impresa\nERROR falta cafe\nINFO taller cerrado\n" },
          meta: { contenido: { "errores.txt": "ERROR proyector sin cable\nERROR falta cafe\n" }, salida: "listo", usa: ["grep", "echo"], linea: "&&" },
          solucion: ["grep ERROR registro.log > errores.txt && echo listo"],
          pista: "`grep` con una redirección guarda los renglones. Luego va el operador que sigue solo si lo anterior salió bien, y un `echo`. Con `r` y la tecla Tab se completa `registro.log`.",
          por: "`>` guarda lo que encontró `grep` y `&&` deja pasar al `echo` porque `grep` terminó bien. Si `grep` no encuentra nada, cuenta como fallo y no verías `listo`; con `;` lo verías siempre, hubiera o no errores guardados.",
        },
        {
          id: "u105l6-5", tipo: "terminal", q: "Agrega a `reporte.txt` el renglón `Errores: 2`. El 2 no lo escribas tú: que lo cuente `grep -c ERROR registro.log` dentro de `$( )`.",
          archivos: { "asistencia.txt": "luis\nana\nrosa\nluis\nana\nluis\n", "conteo.txt": "      2 ana\n      3 luis\n      1 rosa\n", "errores.txt": "ERROR proyector sin cable\nERROR falta cafe\n", "registro.log": "INFO taller abierto\nERROR proyector sin cable\nINFO lista impresa\nERROR falta cafe\nINFO taller cerrado\n", "reporte.txt": "Reporte del taller\n" },
          meta: { contiene: { "reporte.txt": "Reporte del taller\nErrores: 2" }, linea: "\\$\\(" },
          solucion: [`echo "Errores: $(grep -c ERROR registro.log)" >> reporte.txt`],
          pista: "Escribe el texto entre comillas dobles, con `$( )` donde va el número, y agrégalo con la redirección que no borra. Para teclear menos: `reg` y la tecla Tab completan `registro.log`; `rep` y Tab, `reporte.txt`.",
          por: "`$( )` ejecuta `grep -c` y deja el 2 dentro del texto. `>>` lo agrega al final sin borrar el título del reporte.",
        },
      ],
    },
  ],
});
