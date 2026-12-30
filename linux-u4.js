// Linux, unidad 4: Leer y buscar.
// Se registra en window.PASO.linux, aparte de las unidades de Python: así una copia vieja de app.js
// (que no sabe mostrar este curso) no la ve si el teléfono quedó a medio actualizar.
window.PASO = window.PASO || { unidades: [] };
(window.PASO.linux = window.PASO.linux || []).push({
  id: "u104", curso: "linux",
  titulo: "Leer y buscar", sub: "cat, head, tail, grep, find y nano",
  lecciones: [
    {
      id: "u104l1", titulo: "cat, head, tail y less",
      objetivo: "Vas a poder ver qué dice un archivo: completo, solo el principio o solo el final.",
      chuleta: [
        { t: "`cat archivo` muestra todo el contenido, de principio a fin. Va bien con archivos cortos.", c: `$ cat lista.txt
pan
leche
huevo` },
        { t: "`head` (cabeza) muestra el principio y `tail` (cola), el final: `head -n 2 archivo` da los 2 primeros renglones y `tail -n 2 archivo`, los 2 últimos. Sin `-n`, los dos muestran 10.", c: `$ tail -n 2 lista.txt
leche
huevo` },
        { t: "En un registro (log) lo nuevo se anota al final: por eso se revisa con `tail`. `tail -f registro.log` se queda mostrando lo que va llegando; lo detienes con Ctrl+C." },
        { t: "`less archivo` abre un archivo largo por pantallas, con las mismas teclas del manual (`man`): la barra espaciadora avanza, `/texto` busca y `q` sale." },
        { t: "`cat` lee archivos, no carpetas. Lo que hay en una carpeta se ve con `ls`.", m: `cat: fotos: Is a directory` },
      ],
      preguntas: [
        { id: "u104l1-1", tipo: "opcion", q: "¿Qué comando muestra lo que está escrito dentro de `notas.txt`?",
          archivos: { "notas.txt": "comprar pan\nllamar a luis\n" },
          ops: ["ls notas.txt", "cat notas.txt", "echo notas.txt", "cd notas.txt"], ok: 1, opsCodigo: true,
          meta: { salida: "comprar pan\nllamar a luis", usa: ["cat"] },
          por: "`cat` muestra el contenido del archivo. `ls` y `echo` solo repetirían el nombre `notas.txt`, y `cd` sirve para entrar a carpetas." },
        { id: "u104l1-2", tipo: "opcion", q: "¿Qué muestra el último comando?",
          archivos: { "lista.txt": "pan\nleche\nhuevo\narroz\nqueso\n" },
          term: `$ cat lista.txt
pan
leche
huevo
arroz
queso
$ head -n 2 lista.txt`,
          ops: ["arroz\nqueso", "leche", "pan\nleche", "pan\nleche\nhuevo"], ok: 2, salida: true,
          por: "`head` (cabeza) muestra el principio del archivo y `-n 2` pide dos renglones. El número no es «el renglón 2»: es cuántos renglones quieres." },
        { id: "u104l1-3", tipo: "opcion", q: "¿Qué le está diciendo la terminal a Ana?",
          archivos: { "fotos/": null, "fotos/gato.jpg": "", "notas.txt": "comprar pan\n" },
          term: `$ ls
fotos  notas.txt
$ cat fotos
cat: fotos: Is a directory`,
          ops: ["Que `fotos` es una carpeta y `cat` lee archivos", "Que `fotos` no existe dentro de la carpeta actual", "Que `fotos` está vacía y no hay nada que mostrar", "Que a `cat` le falta una opción para abrir `fotos`"], ok: 0,
          por: "`Is a directory` significa «es una carpeta» (directorio). `cat` solo muestra el contenido de archivos; lo que hay en una carpeta se ve con `ls fotos`." },
        { id: "u104l1-4", tipo: "hueco", q: "En un registro (log), lo más nuevo queda al final. Completa para ver solo lo último.",
          archivos: { "registro.log": "08:00 inicio\n08:05 entra ana\n08:09 copia lista\n08:12 falla la red\n" },
          term: `$ cat registro.log
08:00 inicio
08:05 entra ana
08:09 copia lista
08:12 falla la red
$ ___ -n 2 registro.log
08:09 copia lista
08:12 falla la red`,
          ops: ["head", "tail", "cat", "less"], ok: 1,
          por: "`tail` (cola) muestra el final del archivo, que en un registro es lo más reciente. `head -n 2` mostraría los dos renglones más viejos." },
        { id: "u104l1-5", tipo: "pares", q: "Une cada comando o tecla con lo que hace.",
          pares: [["head notas.txt", "muestra los primeros 10 renglones"], ["less notas.txt", "abre el archivo por pantallas"], ["Espacio", "dentro de less, avanza una pantalla"], ["/pan", "dentro de less, busca el texto pan"], ["q", "dentro de less, sale a la terminal"]],
          por: "`less` sirve para leer archivos largos con calma: la barra espaciadora avanza, `/texto` busca y `q` sale, igual que en `man`. `head` sin opciones muestra los primeros 10 renglones." },
        { id: "u104l1-6", tipo: "arma", q: "Arma el comando que muestra solo los 3 primeros renglones de `lista.txt`.",
          archivos: { "lista.txt": "pan\nleche\nhuevo\narroz\nqueso\nsal\n" },
          fichas: ["lista.txt", "tail", "-n", "head", "cat", "3"], solucion: "head -n 3 lista.txt",
          meta: { salida: "pan\nleche\nhuevo", usa: ["head"] },
          por: "`head` es para el principio del archivo, `-n 3` dice cuántos renglones y al final va el nombre. Con `tail` saldrían los tres últimos." },
        { id: "u104l1-7", tipo: "terminal", q: "`registro.log` anota lo que pasa en un servidor. Muestra solo sus 3 últimos renglones.",
          archivos: { "registro.log": "09:00 inicio\n09:02 entra ana\n09:10 sube foto\n09:15 sube video\n09:20 disco casi lleno\n09:21 se detiene\n" },
          meta: { salida: "09:15 sube video\n09:20 disco casi lleno\n09:21 se detiene", usa: ["tail"] },
          solucion: ["tail -n 3 registro.log"],
          pista: "El final de un archivo se ve con `tail`; la opción `-n` dice cuántos renglones.",
          por: "`tail -n 3` muestra los tres últimos renglones. En un registro lo nuevo se anota al final, así que ahí está lo más reciente." },
      ],
    },
    {
      id: "u104l2", titulo: "wc, sort y uniq",
      objetivo: "Vas a poder contar renglones, ordenar un archivo y detectar renglones repetidos.",
      chuleta: [
        { t: "`wc -l archivo` cuenta renglones y `wc -w archivo`, palabras. Responde con el número y el nombre del archivo.", c: `$ wc -l lista.txt
3 lista.txt` },
        { t: "`sort archivo` lo muestra en orden alfabético y `sort -r` (de «reverse»), al revés. Ojo: cada comando decide qué significan sus letras; esta `-r` no es la de `cp -r` ni la de `rm -r`. `sort` no cambia el archivo: solo muestra el resultado.", c: `$ sort frutas.txt
fresa
pera
uva` },
        { t: "Sin opciones, `sort` compara como texto y pone `10` antes que `9`. Para ordenar por número usa `sort -n`.", c: `$ sort -n numeros.txt
2
9
10` },
        { t: "`uniq archivo` quita renglones repetidos solo si están juntos: por eso el archivo debe estar ordenado. `uniq -c` cuenta cuántas veces sale cada uno.", c: `$ uniq -c votos.txt
      2 gato
      3 perro` },
        { t: "¿El archivo está desordenado? `sort -u archivo` ordena y quita los repetidos de una vez." },
      ],
      preguntas: [
        { id: "u104l2-1", tipo: "opcion", q: "¿Qué contó `wc -l`?",
          archivos: { "lista.txt": "pan dulce\nleche\nhuevo\n" },
          term: `$ cat lista.txt
pan dulce
leche
huevo
$ wc -l lista.txt
3 lista.txt`,
          ops: ["Las palabras del archivo", "Los renglones del archivo", "Las letras del primer renglón", "Los archivos de la carpeta"], ok: 1,
          por: "`wc -l` cuenta renglones (la `l` es de «lines») y aquí hay 3. Con `wc -w` (de «words») contaría palabras y respondería `4 lista.txt`." },
        { id: "u104l2-2", tipo: "opcion", q: "Fíjate en lo que hace `sort`. ¿Qué muestra el último `cat`?",
          archivos: { "frutas.txt": "pera\nuva\nfresa\n" },
          term: `$ cat frutas.txt
pera
uva
fresa
$ sort frutas.txt
fresa
pera
uva
$ cat frutas.txt`,
          ops: ["fresa\npera\nuva", "uva\npera\nfresa", "pera\nuva\nfresa"], ok: 2, salida: true,
          por: "`sort` muestra el contenido en orden alfabético, pero no toca el archivo. Por eso `frutas.txt` sigue como estaba." },
        { id: "u104l2-3", tipo: "opcion", q: "¿Qué muestra el último comando?",
          archivos: { "numeros.txt": "9\n10\n2\n" },
          term: `$ cat numeros.txt
9
10
2
$ sort numeros.txt`,
          ops: ["2\n9\n10", "10\n2\n9", "9\n10\n2", "10\n9\n2"], ok: 1, salida: true,
          por: "Sin opciones, `sort` compara como texto: `10` empieza con `1`, así que queda antes que `2` y que `9`. Para ordenar por valor se usa `sort -n`, que mostraría 2, 9, 10." },
        { id: "u104l2-4", tipo: "arma", q: "Arma el comando que muestra `numeros.txt` ordenado por número, del menor al mayor.",
          archivos: { "numeros.txt": "9\n10\n2\n" },
          fichas: ["numeros.txt", "-r", "sort", "uniq", "-n", "wc"], solucion: "sort -n numeros.txt",
          meta: { salida: "2\n9\n10", usa: ["sort"] },
          por: "`-n` hace que `sort` compare por valor numérico: 2, 9, 10. Si además agregas `-r`, sale al revés: del mayor al menor." },
        { id: "u104l2-5", tipo: "opcion", q: "Fíjate dónde están los renglones repetidos. ¿Qué muestra `uniq`?",
          archivos: { "compras.txt": "pan\nleche\npan\n" },
          term: `$ cat compras.txt
pan
leche
pan
$ uniq compras.txt`,
          ops: ["pan\nleche", "leche\npan", "leche\npan\npan", "pan\nleche\npan"], ok: 3, salida: true,
          por: "`uniq` solo quita un renglón repetido si está pegado al anterior. Aquí los dos `pan` están separados por `leche`, así que se quedan; con el archivo desordenado usa `sort -u compras.txt`, que ordena y quita los repetidos de una vez." },
        { id: "u104l2-6", tipo: "hueco", q: "`votos.txt` ya está ordenado. Completa para saber cuántas veces sale cada voto.",
          archivos: { "votos.txt": "gato\ngato\nperro\nperro\nperro\n" },
          term: `$ cat votos.txt
gato
gato
perro
perro
perro
$ uniq ___ votos.txt
      2 gato
      3 perro`,
          ops: ["-n", "-c", "-r", "-l"], ok: 1,
          por: "`uniq -c` junta los renglones repetidos que están seguidos y pone delante cuántas veces salió cada uno. La `c` es de «count», contar. Las otras letras son de otros comandos (`-n` y `-r`, de `sort`; `-l`, de `wc`): cada comando tiene sus propias opciones." },
        { id: "u104l2-7", tipo: "terminal", q: "`puntos.txt` guarda los puntos de cuatro partidas. Muéstralos del más alto al más bajo.",
          archivos: { "puntos.txt": "30\n7\n100\n15\n" },
          meta: { salida: "100\n30\n15\n7", usa: ["sort"] },
          solucion: ["sort -n -r puntos.txt"],
          pista: "Necesitas dos opciones de `sort` a la vez: la que ordena por número y la que invierte el orden.",
          por: "`-n` (de «numeric») ordena por valor numérico y `-r` (de «reverse») invierte el resultado, así el más alto queda arriba. También se pueden escribir juntas: `sort -nr puntos.txt`." },
      ],
    },
    {
      id: "u104l3", titulo: "grep: buscar texto",
      objetivo: "Vas a poder buscar una palabra o una frase dentro de un archivo o de toda una carpeta.",
      chuleta: [
        { t: "`grep texto archivo` muestra los renglones que contienen ese texto, aunque esté dentro de otra palabra. Con `-w` solo cuenta la palabra completa: `grep -w pan notas.txt` ya no muestra `empanadas`.", c: `$ grep pan notas.txt
comprar pan
hacer empanadas` },
        { t: "Distingue mayúsculas de minúsculas: `error` no encuentra `ERROR`. Con `-i` las ignora. Si nada coincide, no imprime nada." },
        { t: "`-n` pone el número de renglón (no es la `-n` de `head` ni la de `sort`), `-c` dice cuántos renglones coinciden y `-v` muestra los que NO tienen el texto.", c: `$ grep -n pan notas.txt
1:comprar pan
3:hacer empanadas` },
        { t: "Una frase con espacios va entre comillas, igual que un nombre con espacios. Sin ellas, `grep` toma la segunda palabra como nombre de archivo.", c: `$ grep "error fatal" registro.log` },
        { t: "`grep -r texto carpeta` busca en todos los archivos de la carpeta y dice en cuál lo encontró.", c: `$ grep -r luz notas
notas/casa.txt:pagar la luz` },
      ],
      preguntas: [
        { id: "u104l3-1", tipo: "opcion", q: "¿Qué muestra el último comando?",
          archivos: { "notas.txt": "comprar pan\nllamar a luis\nhacer empanadas\n" },
          term: `$ cat notas.txt
comprar pan
llamar a luis
hacer empanadas
$ grep pan notas.txt`,
          ops: ["comprar pan", "pan\nempanadas", "comprar pan\nhacer empanadas", "comprar pan\nllamar a luis\nhacer empanadas"], ok: 2, salida: true,
          por: "`grep` muestra completos los renglones donde aparece el texto. `empanadas` también cuenta, porque contiene `pan` dentro de la palabra; con `grep -w pan` saldría solo `comprar pan`." },
        { id: "u104l3-2", tipo: "hueco", q: "El primer `grep` no encontró nada. Completa el segundo para que no distinga mayúsculas de minúsculas.",
          archivos: { "registro.log": "INFO inicio\nERROR disco lleno\nError de red\n" },
          term: `$ cat registro.log
INFO inicio
ERROR disco lleno
Error de red
$ grep error registro.log
$ grep ___ error registro.log
ERROR disco lleno
Error de red`,
          ops: ["-v", "-n", "-i", "-c"], ok: 2,
          por: "`grep` distingue mayúsculas: `error` no es `ERROR` ni `Error`, y cuando nada coincide no imprime nada. Con `-i` (de «ignore», ignorar) pasa por alto esa diferencia y encuentra los dos renglones." },
        { id: "u104l3-3", tipo: "opcion", q: "¿Qué muestra el último comando?",
          archivos: { "lista.txt": "pan blanco\nleche\npan dulce\n" },
          term: `$ cat lista.txt
pan blanco
leche
pan dulce
$ grep -n pan lista.txt`,
          ops: ["pan blanco\npan dulce", "1:pan blanco\n3:pan dulce", "2", "1:pan blanco\n2:leche\n3:pan dulce"], ok: 1, salida: true,
          por: "`-n` (de «number») pone delante de cada renglón encontrado su número y dos puntos. Para saber solo cuántos renglones coinciden está `-c` (de «count»), que aquí respondería `2`." },
        { id: "u104l3-4", tipo: "hueco", q: "En este registro sobran los `INFO`. Completa para ver solo los renglones que NO lo tienen.",
          archivos: { "registro.log": "INFO inicio\nERROR disco lleno\nINFO copia lista\nAVISO poca memoria\n" },
          term: `$ cat registro.log
INFO inicio
ERROR disco lleno
INFO copia lista
AVISO poca memoria
$ grep ___ INFO registro.log
ERROR disco lleno
AVISO poca memoria`,
          ops: ["-c", "-i", "-n", "-v"], ok: 3,
          por: "`-v` (de «invert») invierte la búsqueda: muestra los renglones que no contienen el texto. Sirve para quitar el ruido de un registro y dejar a la vista lo importante." },
        { id: "u104l3-5", tipo: "opcion", q: "Fíjate en las comillas. ¿Qué muestra el último comando?",
          archivos: { "registro.log": "error leve en red\nfatal error de memoria\nerror fatal en disco\n" },
          term: `$ cat registro.log
error leve en red
fatal error de memoria
error fatal en disco
$ grep "error fatal" registro.log`,
          ops: ["error fatal en disco", "fatal error de memoria\nerror fatal en disco", "error leve en red\nfatal error de memoria\nerror fatal en disco", "error fatal"], ok: 0, salida: true,
          por: "Las comillas hacen que `error fatal` llegue a `grep` como un solo texto, con todo y espacio: solo coincide el renglón que lo tiene tal cual. Sin comillas, `grep` tomaría `fatal` como el nombre de un archivo." },
        { id: "u104l3-6", tipo: "arma", q: "Anotaste `dentista` en algún archivo de la carpeta `notas`. Arma el comando que lo busca en todos.",
          archivos: { "agenda.txt": "llamar al dentista\n", "notas/": null, "notas/lunes.txt": "comprar pan\n", "notas/martes.txt": "cita con el dentista\n", "notas/jueves.txt": "pagar la luz\n" },
          fichas: ["notas", "-v", "grep", "dentista", "ls", "-r"], solucion: "grep -r dentista notas",
          meta: { salida: "notas/martes.txt:cita con el dentista", usa: ["grep"] },
          por: "`-r` hace que `grep` entre a la carpeta y revise todos sus archivos. La respuesta dice en cuál lo encontró, seguido del renglón completo." },
        { id: "u104l3-7", tipo: "terminal", q: "Muestra solo el renglón de `registro.log` que contiene la frase `disco lleno`.",
          archivos: { "registro.log": "INFO inicio\nAVISO disco casi lleno\nERROR sin red\nERROR disco lleno\n" },
          meta: { salida: "ERROR disco lleno", usa: ["grep"] },
          solucion: ['grep "disco lleno" registro.log'],
          pista: "Una frase con espacios va entre comillas; después va el nombre del archivo.",
          por: "El espacio separa argumentos: con las comillas, `disco lleno` viaja como un solo texto. Sin ellas, `grep` buscaría solo `disco` en dos archivos, `lleno` (que no existe) y `registro.log`: saldrían un error y dos renglones en vez de uno." },
      ],
    },
    {
      id: "u104l4", titulo: "find: buscar archivos",
      objetivo: "Vas a poder encontrar un archivo o una carpeta cuando no recuerdas dónde quedó.",
      chuleta: [
        { t: "`grep` busca texto dentro de los archivos. `find` busca los archivos mismos, por su nombre." },
        { t: "`find . -name \"notas.txt\"` busca desde la carpeta actual (`.`) hacia abajo y responde con la ruta de lo que encontró. En lugar de `.` puedes dar otra carpeta para empezar.", c: `$ find . -name "notas.txt"
./docs/notas.txt` },
        { t: "`-name` compara el nombre completo. Para buscar por una parte usa `*`: `\"*.txt\"` es todo lo que termina en `.txt` y `\"*foto*\"`, todo lo que lleva `foto` en el nombre.", c: `$ find . -name "*.txt"` },
        { t: "Ese nombre con comodín (el patrón) va entre comillas para que bash no cambie el `*` por nombres de la carpeta actual antes de pasárselo a `find`." },
        { t: "`-iname` es como `-name`, pero sin distinguir mayúsculas. `-type d` deja solo las carpetas y `-type f`, solo los archivos. `find` es especial: primero va dónde buscar, y sus opciones son palabras con un solo guion.", c: `$ find . -type d
.
./docs` },
      ],
      preguntas: [
        { id: "u104l4-1", tipo: "opcion", q: "Guardaste `factura.pdf` en alguna carpeta y no recuerdas en cuál. ¿Qué comando la encuentra?",
          archivos: { "docs/": null, "docs/pagos/": null, "docs/pagos/factura.pdf": "", "notas.txt": "pagar la luz\n" },
          ops: ["grep -r factura.pdf .", "ls factura.pdf", "find . -name \"factura.pdf\"", "cat factura.pdf"], ok: 2, opsCodigo: true,
          meta: { salida: "./docs/pagos/factura.pdf", usa: ["find"] },
          por: "`find` busca archivos por su nombre, en la carpeta actual y en todas las de adentro. `grep` busca texto dentro de los archivos, y `ls` y `cat` necesitan que ya sepas la ruta." },
        { id: "u104l4-2", tipo: "opcion", q: "¿Qué muestra el último comando?",
          archivos: { "docs/": null, "docs/notas.txt": "comprar pan\n", "fotos/": null },
          term: `$ ls
docs  fotos
$ ls docs
notas.txt
$ find . -name "notas.txt"`,
          ops: ["notas.txt", "./notas.txt", "/home/ana/docs/notas.txt", "./docs/notas.txt"], ok: 3, salida: true,
          por: "`find` responde con la ruta de lo que encontró, empezando por donde le pediste buscar. Se lee así: desde aquí (`.`), entra a `docs` y ahí está `notas.txt`." },
        { id: "u104l4-3", tipo: "opcion", q: "Ana está en `~/fotos` y `notas.txt` está en otra carpeta, `~/docs`. ¿Qué muestra este comando?",
          archivos: { "fotos/": null, "fotos/gato.jpg": "", "docs/": null, "docs/notas.txt": "comprar pan\n" },
          cwd: "/home/ana/fotos",
          term: `~/fotos$ find . -name "notas.txt"`,
          ops: ["`./docs/notas.txt`: revisa todas las carpetas", "Nada: `.` solo busca de `fotos` hacia abajo", "`../docs/notas.txt`: sube y entra a `docs`", "Un error: `No such file or directory`"], ok: 1, espera: "",
          por: "El primer argumento de `find` dice dónde empezar, y `.` es la carpeta actual: busca ahí y en lo que tiene dentro, nunca hacia arriba. Desde `~` sí lo habría encontrado." },
        { id: "u104l4-4", tipo: "hueco", q: "Completa para encontrar todos los archivos que terminan en `.jpg`.",
          archivos: { "fotos/": null, "fotos/gato.jpg": "", "docs/": null, "docs/lista.txt": "pan\nleche\n" },
          term: `$ find . -name ___
./fotos/gato.jpg`,
          ops: ["\"jpg\"", "\".jpg\"", "\"*.jpg\"", "\"gato\""], ok: 2,
          por: "`-name` compara el nombre completo, por eso hace falta el comodín: `*.jpg` es cualquier nombre que termine en `.jpg`. Las comillas evitan que bash cambie el `*` por nombres de la carpeta actual antes de pasárselo a `find`." },
        { id: "u104l4-5", tipo: "opcion", q: "¿Qué buscó este comando?",
          archivos: { "fotos/": null, "fotos/viajes/": null, "fotos/viajes/playa.jpg": "", "notas.txt": "comprar pan\n" },
          term: `$ find . -type d
.
./fotos
./fotos/viajes`,
          ordenLibre: true,
          ops: ["Solo archivos, desde aquí hacia abajo", "Solo carpetas, desde aquí hacia abajo", "Solo los archivos cuyo nombre es `d`", "Todo lo que hay, sin filtrar nada"], ok: 1,
          por: "`-type d` deja solo las carpetas (la `d` es de «directory», directorio); el primer renglón, `.`, es la carpeta actual, que también cuenta. Con `-type f` saldrían solo los archivos." },
        { id: "u104l4-6", tipo: "arma", q: "La cámara guardó una foto como `PLAYA.JPG`. Arma el comando que la encuentra sin distinguir mayúsculas.",
          archivos: { "fotos/": null, "fotos/PLAYA.JPG": "", "fotos/gato.png": "" },
          fichas: ["-name", "find", "\"*.jpg\"", "grep", ".", "-iname"], solucion: "find . -iname \"*.jpg\"",
          meta: { salida: "./fotos/PLAYA.JPG", usa: ["find"] },
          por: "`-iname` funciona como `-name`, pero sin distinguir mayúsculas: `*.jpg` también encuentra `PLAYA.JPG`. En `find` el orden importa: primero dónde buscar (`.`) y después la opción con su patrón." },
        { id: "u104l4-7", tipo: "terminal", q: "No recuerdas dónde guardaste `receta.txt`. Encuéntralo con `find`, buscando desde la carpeta actual.",
          archivos: { "cocina/": null, "cocina/postres/": null, "cocina/postres/receta.txt": "flan\n", "fotos/": null, "fotos/gato.jpg": "", "notas.txt": "comprar pan\n" },
          meta: { salida: ["./cocina/postres/receta.txt", "/home/ana/cocina/postres/receta.txt", "cocina/postres/receta.txt", "./postres/receta.txt", "./receta.txt"], usa: ["find"] },
          solucion: ["find . -name \"receta.txt\""],
          pista: "Primero `find`, luego `.` para empezar aquí, luego `-name` y el nombre del archivo entre comillas.",
          por: "`find . -name \"receta.txt\"` recorre la carpeta actual y todas las de adentro. La ruta de la respuesta dice que `receta.txt` está en `postres`, dentro de `cocina`." },
      ],
    },
    {
      id: "u104l5", titulo: "nano: editar un archivo",
      objetivo: "Vas a poder crear y cambiar archivos de texto desde la terminal con el editor nano.",
      chuleta: [
        { t: "`nano notas.txt` abre el archivo en un editor dentro de la terminal. Escribes directamente y te mueves con las flechas (en el teléfono, tocando donde quieres escribir). Si el archivo no existe, se crea al guardar.", c: `$ nano notas.txt` },
        { t: "Abajo aparecen los atajos. El signo `^` significa la tecla Ctrl: `^O` es Ctrl+O y `^X` es Ctrl+X.", m: `^G Help      ^O Write Out
^X Exit      ^R Read File` },
        { t: "Guardar: Ctrl+O (`Write Out`) y luego Enter para confirmar el nombre. Salir: Ctrl+X." },
        { t: "Si sales con cambios sin guardar, nano pregunta `Save modified buffer?` (¿guardar los cambios?). Con `Y` («yes», sí) y luego Enter los guarda; con `N` los descarta." },
        { t: "¿Entraste a `vim` por accidente? Presiona Esc, escribe `:q!` y Enter: sales sin guardar nada." },
      ],
      preguntas: [
        { id: "u104l5-1", tipo: "opcion", q: "Quieres cambiar una palabra dentro de `notas.txt`. ¿Qué comando te deja hacerlo?",
          ops: ["cat notas.txt", "less notas.txt", "nano notas.txt", "touch notas.txt"], ok: 2, opsCodigo: true, noCorre: true,
          por: "`nano` es un editor: abre el archivo y te deja escribir y borrar. `cat` y `less` solo muestran el contenido, y `touch` no cambia lo que hay dentro." },
        { id: "u104l5-2", tipo: "opcion", q: "Escribes `nano ideas.txt` y el archivo `ideas.txt` todavía no existe. ¿Qué pasa?",
          ops: ["Aparece el error `No such file or directory`", "Se abre vacío y el archivo se crea al guardar", "Se crea el archivo vacío y regresas al prompt", "Se abre el último archivo que editaste con nano"], ok: 1, noCorre: true,
          por: "El editor se abre en blanco con ese nombre, y el archivo se crea en el momento en que guardas. Si sales sin guardar, no se crea nada." },
        { id: "u104l5-3", tipo: "opcion", q: "Esto aparece en la parte de abajo de nano. ¿Qué significa el signo `^`?",
          muestra: `^G Help      ^O Write Out
^X Exit      ^R Read File`, rotulo: "Atajos de nano",
          ops: ["La tecla Shift: `^X` es una X mayúscula", "Que escribes `^` y después la letra X", "La tecla Ctrl: `^X` es Ctrl más la X", "La flecha hacia arriba del teclado"], ok: 2, noCorre: true,
          por: "En los atajos de nano, `^` es la tecla Ctrl. `^X` se lee Ctrl+X: mantienes presionada Ctrl y tocas la X." },
        { id: "u104l5-4", tipo: "linea", q: "Estos son atajos de nano. Toca el que guarda el archivo.",
          codigo: `^G Help
^O Write Out
^W Where Is
^X Exit`,
          ok: 1, noCorre: true,
          por: "`^O Write Out` es guardar: presionas Ctrl+O y luego Enter para confirmar el nombre del archivo. `^X Exit` es salir y `^W Where Is` es buscar." },
        { id: "u104l5-5", tipo: "opcion", q: "Abriste un archivo con `vim` por accidente y no sabes salir. ¿Qué haces?",
          ops: ["Presionar Ctrl+X, igual que se hace en nano", "Escribir `exit` y después presionar Enter", "Presionar Ctrl+O y luego la tecla Enter", "Presionar Esc, escribir `:q!` y luego Enter"], ok: 3, noCorre: true,
          por: "`vim` es otro editor y no usa los atajos de nano. Esc te regresa a su modo normal, y `:q!` significa salir («quit») sin guardar los cambios." },
        { id: "u104l5-6", tipo: "terminal", q: "Crea con nano el archivo `saludo.txt` con un renglón que diga `hola linux`. Guarda y sal.",
          archivos: {},
          nano: { archivo: "saludo.txt", texto: "hola linux\n" },
          meta: { contiene: { "saludo.txt": "hola linux" }, hizo: ["nano"] },
          pista: "Escribe `nano saludo.txt`, teclea el texto, guarda con `^O` y Enter, y sal con `^X`.",
          por: "`nano saludo.txt` abre el editor, `^O` y Enter guardan, y `^X` te regresa a la terminal. Puedes comprobar el resultado con `cat saludo.txt`." },
        { id: "u104l5-7", tipo: "terminal", q: "`lista.txt` ya dice `pan`. Ábrelo con nano y agrega debajo un renglón que diga `leche`. Guarda y sal.",
          archivos: { "lista.txt": "pan\n" },
          nano: { archivo: "lista.txt", texto: "pan\nleche\n" },
          meta: { contiene: { "lista.txt": "pan\nleche" }, hizo: ["nano"] },
          pista: "Abre el archivo con `nano lista.txt`, coloca el cursor debajo de `pan` y escribe. Guarda con `^O` y Enter; sal con `^X`.",
          por: "El editor abre el archivo con lo que ya tenía: te colocas donde hace falta, escribes y guardas. Lo nuevo solo queda en el archivo cuando guardas; puedes comprobarlo con `cat lista.txt`." },
      ],
    },
    {
      id: "u104l6", titulo: "Misión: detective de registros", mision: true,
      objetivo: "Vas a poder investigar una falla leyendo un registro con `find`, `wc`, `tail` y `grep`.",
      chuleta: [
        { t: "El servidor de Ana falló anoche. Lo que pasó quedó anotado en un registro (log): hay que encontrarlo y leerlo con método, sin revisar renglón por renglón." },
        { t: "Ubicar y medir: `find . -name \"*.txt\"` busca desde aquí los archivos que terminan en `.txt`, y `wc -l archivo` cuenta sus renglones.", c: `$ find . -name "*.txt"` },
        { t: "Mirar: `tail -n 5 archivo` muestra el final, que en un registro es lo más reciente. `head` muestra el principio." },
        { t: "Filtrar: `grep AVISO archivo` deja solo los renglones con ese texto, escrito tal cual. `grep -i` no distingue mayúsculas de minúsculas." },
      ],
      preguntas: [
        { id: "u104l6-1", tipo: "terminal", q: "El servidor de Ana falló anoche. El nombre de su registro termina en `.log`: búscalo desde aquí con `find`.",
          archivos: { "servidor/": null, "servidor/registro.log": "22:00 INFO servidor iniciado\n22:05 INFO entra ana\n23:00 INFO respaldo iniciado\n23:40 AVISO queda poco disco\n00:10 INFO sale ana\n00:30 AVISO disco casi lleno\n00:50 AVISO memoria baja\n01:15 ERROR Disco lleno\n01:16 ERROR respaldo fallido\n01:17 INFO reintento\n01:18 ERROR respaldo fallido\n01:19 ERROR servidor detenido\n", "servidor/config.txt": "puerto 8080\nmodo normal\n", "fotos/": null, "fotos/gato.jpg": "", "notas.txt": "revisar el servidor\n" },
          meta: { salida: ["./servidor/registro.log", "/home/ana/servidor/registro.log", "servidor/registro.log", "./registro.log"], usa: ["find"] },
          solucion: ["find . -name \"*.log\""],
          pista: "Empieza en `.` y busca por nombre con un comodín: todo lo que termine en `.log`. El patrón va entre comillas.",
          por: "`find . -name \"*.log\"` recorre la carpeta actual y las de adentro. El registro apareció en la carpeta `servidor`." },
        { id: "u104l6-2", tipo: "terminal", q: "Ya estás en `~/servidor`, junto al registro. ¿Qué tan largo es? Cuenta los renglones de `registro.log`.",
          archivos: { "servidor/": null, "servidor/registro.log": "22:00 INFO servidor iniciado\n22:05 INFO entra ana\n23:00 INFO respaldo iniciado\n23:40 AVISO queda poco disco\n00:10 INFO sale ana\n00:30 AVISO disco casi lleno\n00:50 AVISO memoria baja\n01:15 ERROR Disco lleno\n01:16 ERROR respaldo fallido\n01:17 INFO reintento\n01:18 ERROR respaldo fallido\n01:19 ERROR servidor detenido\n", "servidor/config.txt": "puerto 8080\nmodo normal\n", "fotos/": null, "fotos/gato.jpg": "", "notas.txt": "revisar el servidor\n" },
          cwd: "/home/ana/servidor",
          meta: { salidaContiene: "12", usa: ["wc"] },
          solucion: ["wc -l registro.log"],
          pista: "`wc` cuenta; la opción `-l` es la de los renglones.",
          por: "`wc -l` responde `12 registro.log`. Aquí son pocos renglones, pero en un servidor real serían miles: por eso conviene filtrar en lugar de leer todo." },
        { id: "u104l6-3", tipo: "terminal", q: "En un registro lo último que pasó está al final. Muestra los 3 últimos renglones de `registro.log`.",
          archivos: { "servidor/": null, "servidor/registro.log": "22:00 INFO servidor iniciado\n22:05 INFO entra ana\n23:00 INFO respaldo iniciado\n23:40 AVISO queda poco disco\n00:10 INFO sale ana\n00:30 AVISO disco casi lleno\n00:50 AVISO memoria baja\n01:15 ERROR Disco lleno\n01:16 ERROR respaldo fallido\n01:17 INFO reintento\n01:18 ERROR respaldo fallido\n01:19 ERROR servidor detenido\n", "servidor/config.txt": "puerto 8080\nmodo normal\n", "fotos/": null, "fotos/gato.jpg": "", "notas.txt": "revisar el servidor\n" },
          cwd: "/home/ana/servidor",
          meta: { salida: "01:17 INFO reintento\n01:18 ERROR respaldo fallido\n01:19 ERROR servidor detenido", usa: ["tail"] },
          solucion: ["tail -n 3 registro.log"],
          pista: "`tail` muestra el final de un archivo y `-n` dice cuántos renglones.",
          por: "El final lo confirma: el servidor se detuvo a la 01:19, después de un respaldo fallido. Falta saber cuándo empezaron los errores." },
        { id: "u104l6-4", tipo: "terminal", q: "Hubo errores. Muestra solo los renglones de `registro.log` que dicen `ERROR` para ver cuándo empezó la falla.",
          archivos: { "servidor/": null, "servidor/registro.log": "22:00 INFO servidor iniciado\n22:05 INFO entra ana\n23:00 INFO respaldo iniciado\n23:40 AVISO queda poco disco\n00:10 INFO sale ana\n00:30 AVISO disco casi lleno\n00:50 AVISO memoria baja\n01:15 ERROR Disco lleno\n01:16 ERROR respaldo fallido\n01:17 INFO reintento\n01:18 ERROR respaldo fallido\n01:19 ERROR servidor detenido\n", "servidor/config.txt": "puerto 8080\nmodo normal\n", "fotos/": null, "fotos/gato.jpg": "", "notas.txt": "revisar el servidor\n" },
          cwd: "/home/ana/servidor",
          meta: { salida: "01:15 ERROR Disco lleno\n01:16 ERROR respaldo fallido\n01:18 ERROR respaldo fallido\n01:19 ERROR servidor detenido", usa: ["grep"] },
          solucion: ["grep ERROR registro.log"],
          pista: "Usa `grep` con el texto tal cual, en mayúsculas, y al final el nombre del archivo.",
          por: "`grep ERROR` deja solo cuatro renglones. El primero es de la 01:15 y dice `Disco lleno`: ahí empezó todo." },
        { id: "u104l6-5", tipo: "terminal", q: "Sospechoso: el disco. Muestra los renglones de `registro.log` que digan `disco`, sin importar mayúsculas.",
          archivos: { "servidor/": null, "servidor/registro.log": "22:00 INFO servidor iniciado\n22:05 INFO entra ana\n23:00 INFO respaldo iniciado\n23:40 AVISO queda poco disco\n00:10 INFO sale ana\n00:30 AVISO disco casi lleno\n00:50 AVISO memoria baja\n01:15 ERROR Disco lleno\n01:16 ERROR respaldo fallido\n01:17 INFO reintento\n01:18 ERROR respaldo fallido\n01:19 ERROR servidor detenido\n", "servidor/config.txt": "puerto 8080\nmodo normal\n", "fotos/": null, "fotos/gato.jpg": "", "notas.txt": "revisar el servidor\n" },
          cwd: "/home/ana/servidor",
          meta: { salida: "23:40 AVISO queda poco disco\n00:30 AVISO disco casi lleno\n01:15 ERROR Disco lleno", usa: ["grep"] },
          solucion: ["grep -i disco registro.log"],
          pista: "El registro dice `disco` y también `Disco`. Hay una opción de `grep` que ignora esa diferencia.",
          por: "Caso resuelto: el registro avisó dos veces que el disco se llenaba, hasta que a la 01:15 quedó lleno y el respaldo ya no pudo guardar. `-i` encontró `disco` y `Disco`." },
      ],
    },
  ],
});
