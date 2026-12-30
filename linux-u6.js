// Linux, unidad 6: Permisos y usuarios.
// Se registra en window.PASO.linux, aparte de las unidades de Python: así una copia vieja de app.js
// (que no sabe mostrar este curso) no la ve si el teléfono quedó a medio actualizar.
window.PASO = window.PASO || { unidades: [] };
(window.PASO.linux = window.PASO.linux || []).push({
  id: "u106", curso: "linux",
  titulo: "Permisos y usuarios", sub: "ls -l, chmod y sudo",
  lecciones: [
    {
      id: "u106l1", titulo: "Usuarios, grupos y root",
      objetivo: "Vas a poder decir con qué cuenta trabajas, a qué grupos perteneces y por qué root no se usa para el día a día.",
      chuleta: [
        { t: "Linux es multiusuario: cada persona entra con su cuenta y tiene su carpeta personal dentro de `/home`. La de Ana es `/home/ana`; la de su hermano Leo sería `/home/leo`." },
        { t: "`whoami` dice tu nombre de usuario. `id` agrega tu número de usuario (`uid`), tu grupo principal (`gid`) y todos tus grupos (`groups`). En Ubuntu cada cuenta tiene un grupo propio con su mismo nombre: por eso existe el grupo `ana`, donde solo está Ana.", c: `$ whoami
ana
$ id
uid=1000(ana) gid=1000(ana) groups=1000(ana),27(sudo)` },
        { t: "Cada archivo tiene un dueño (una cuenta) y un grupo (un conjunto de cuentas). Los permisos dicen qué puede hacer el dueño, qué puede hacer el grupo y qué pueden hacer los otros." },
        { t: "`root` es el administrador: puede leer, cambiar y borrar todo. Por eso no se usa para el día a día. Su prompt termina en `#` (`root@compu:~#`); el de una cuenta normal, en `$` (`ana@compu:~$`)." },
        { t: "Los permisos sirven para dos cosas: que otras cuentas no toquen tus archivos y que un error tuyo no dañe el sistema. Cuando algo no está permitido, Linux contesta `Permission denied` (permiso denegado), como al intentar entrar a `/root`.", m: "bash: cd: /root: Permission denied" },
      ],
      preguntas: [
        { id: "u106l1-1", tipo: "opcion", q: "Ana y su hermano Leo comparten la compu, cada quien con su cuenta. Ana crea `diario.txt`. ¿De quién es el archivo?",
          ops: ["De `root`: el administrador es dueño de todo", "De `ana`: la cuenta que lo crea queda como dueña", "De los dos: en una compu compartida todo es común", "De nadie: los archivos de texto no tienen dueño"], ok: 1, noCorre: true,
          por: "En Linux cada archivo tiene un dueño, que normalmente es la cuenta que lo creó. Por eso lo que Ana guarda en `/home/ana` es suyo y no de Leo." },
        { id: "u106l1-2", tipo: "opcion", q: "Ana quiere que Leo pueda leer `tareas.txt`, pero no cualquier otra cuenta. ¿Qué pieza de Linux sirve para eso?",
          ops: ["Un grupo: cuentas que comparten permisos", "La cuenta root, prestada a Leo por un rato", "Los permisos de «otros», que son solo para Leo", "Una contraseña propia para ese archivo"], ok: 0, noCorre: true,
          por: "Un grupo reúne varias cuentas, y cada archivo tiene un grupo con sus propios permisos: así se da acceso a ese conjunto sin abrir el archivo a todos. «Otros» no serviría: ahí caben todas las demás cuentas, no solo Leo." },
        { id: "u106l1-3", tipo: "opcion", q: "Según esta salida de `id`, ¿a qué grupos pertenece la cuenta `ana`?",
          archivos: {},
          term: `$ id
uid=1000(ana) gid=1000(ana) groups=1000(ana),27(sudo)`,
          ops: ["A uno solo: `ana`", "A tres: `uid`, `gid` y `groups`", "A dos: `ana` y `sudo`", "A ninguno: solo root tiene grupos"], ok: 2, soloSim: true,
          por: "`groups=` enumera los grupos de la cuenta: `ana` y `sudo` (los números son sus identificadores). `uid` es el usuario y `gid`, su grupo principal. En un Ubuntu real la lista suele ser más larga (`adm`, `plugdev` y otros): es normal." },
        { id: "u106l1-4", tipo: "opcion", q: "`/etc/shadow` guarda, en clave, las contraseñas de todas las cuentas. ¿Por qué Ana no puede leerlo?",
          archivos: {},
          term: `$ cat /etc/shadow
cat: /etc/shadow: Permission denied`,
          ops: ["Porque `/etc/shadow` no existe en este equipo", "Porque `cat` no funciona fuera de `/home`", "Porque antes hay que entrar con `cd /etc`", "Porque sus permisos solo dejan leerlo a root"], ok: 3, soloSim: true,
          por: "`Permission denied` significa permiso denegado: el archivo existe, pero es de root y sus permisos no dejan leerlo a otras cuentas. Para eso sirven los permisos: aquí protegen las contraseñas de todos." },
        { id: "u106l1-5", tipo: "opcion", q: "Con la cuenta `ana`, un `rm` equivocado solo borra cosas de Ana. ¿Qué cambia si el prompt dice `root@compu:~#`?",
          ops: ["Puede borrar todo, hasta archivos del sistema", "Nada: root tiene los mismos permisos que `ana`", "Linux pide confirmar antes de borrar cada cosa", "Solo puede borrar lo que hay en la carpeta `/root`"], ok: 0, noCorre: true,
          por: "El `#` avisa que trabajas como `root`, y a root no lo frenan los permisos: puede leer, cambiar y borrar todo. Por eso no se usa para el día a día: un error suyo no tiene quién lo detenga." },
        { id: "u106l1-6", tipo: "pares", q: "Une cada cosa con lo que le corresponde.",
          pares: [["whoami", "dice solo tu nombre de usuario"], ["id", "muestra tu usuario y tus grupos"], ["uid=1000", "el número de la cuenta ana"], ["root", "la cuenta del administrador"], ["/home/leo", "carpeta personal de la cuenta leo"]],
          por: "`whoami` e `id` hablan de tu cuenta; el `uid` es el número con que Linux la reconoce (1000 para Ana). Cada persona tiene su carpeta en `/home`; la de `root`, la cuenta que todo lo puede, está aparte en `/root`." },
        { id: "u106l1-7", tipo: "terminal", q: "Muestra tu número de usuario y los grupos a los que perteneces.",
          archivos: {}, soloSim: true,
          meta: { salida: "uid=1000(ana) gid=1000(ana) groups=1000(ana),27(sudo)", usa: ["id"] },
          solucion: ["id"],
          pista: "Está en la chuleta: es el comando que muestra `uid`, `gid` y `groups` en un solo renglón.",
          por: "`id` muestra tu usuario (`uid`), tu grupo principal (`gid`) y todos tus grupos (`groups`). Cuando algo falla por permisos, conviene revisarlo junto con `ls -l`." },
      ],
    },
    {
      id: "u106l2", titulo: "Leer ls -l",
      objetivo: "Vas a poder leer un renglón de `ls -l`: qué es, de quién es y qué puede hacer cada quien con él.",
      chuleta: [
        { t: "`ls -l` (el listado largo) da un renglón por archivo: tipo y permisos, un número (enlaces; casi nunca lo usarás), dueño, grupo, tamaño en bytes (más o menos, uno por letra), fecha de la última modificación y nombre.", c: `$ ls -l nota.txt
-rw-r--r-- 1 ana ana 5 Mar  3 10:15 nota.txt` },
        { t: "Ya sabes que el primer carácter es el tipo: `-` archivo, `d` carpeta. Los nueve siguientes son tres tríos: dueño, grupo y otros. En `-rw-r--r--`: dueño `rw-`, grupo `r--`, otros `r--`. En un Ubuntu real, lo que tú crees suele traer además `w` para el grupo (`-rw-rw-r--`): es tu grupo personal, donde solo estás tú, así que no cambia nada." },
        { t: "En cada trío: `r` leer (read), `w` modificar (write), `x` ejecutar (execute), es decir, correr el archivo como un programa. Un `-` en su lugar quiere decir que ese permiso no está." },
        { t: "A ti te toca un solo trío: el del dueño si el archivo es tuyo; si no, el del grupo si perteneces a él; y si no, el de los otros." },
        { t: "Al listar una carpeta, el primer renglón (`total`) es el espacio que ocupa lo listado: no es un archivo. Para ver los permisos de la carpeta misma y no su contenido, usa `ls -ld`.", c: `$ ls -ld fotos
drwxr-xr-x 2 ana ana 4096 Mar  3 10:15 fotos` },
      ],
      preguntas: [
        { id: "u106l2-1", tipo: "pares", q: "Une cada parte de `-rw-r--r-- 1 ana ana 5 Mar  3 10:15 nota.txt` con lo que significa.",
          pares: [["-rw-r--r--", "tipo y permisos"], ["ana ana", "dueño y grupo"], ["5", "tamaño en bytes"], ["Mar  3 10:15", "fecha de la última modificación"], ["nota.txt", "nombre del archivo"]],
          por: "El orden siempre es el mismo: permisos, enlaces, dueño, grupo, tamaño, fecha y nombre. Con eso sabes de quién es un archivo y qué se puede hacer con él." },
        { id: "u106l2-2", tipo: "opcion", q: "¿Qué puede hacer Ana, la dueña, con `nota.txt`?",
          archivos: { "nota.txt": "hola\n" },
          term: `$ ls -l nota.txt
-rw-r--r-- 1 ana ana 5 Mar  3 10:15 nota.txt`,
          ops: ["Leerlo y modificarlo, pero no ejecutarlo", "Solo leerlo, igual que el grupo y los otros", "Leerlo, modificarlo y ejecutarlo", "Nada: el guion del principio se lo impide"], ok: 0,
          por: "El primer trío, `rw-`, es el del dueño: `r` leer, `w` modificar y un `-` donde iría la `x` de ejecutar. El guion del principio solo dice que es un archivo." },
        { id: "u106l2-3", tipo: "opcion", q: "`hola.sh` es un archivo con comandos que se puede correr como programa. ¿Quiénes pueden ejecutarlo?",
          archivos: { "hola.sh": "echo \"Hola, Ana\"\n" }, modos: { "hola.sh": "750" },
          term: `$ ls -l hola.sh
-rwxr-x--- 1 ana ana 17 Mar  3 10:15 hola.sh`,
          ops: ["Solo la dueña: es la única con `rwx` completo", "La dueña y las cuentas del grupo, pero no los otros", "Todas las cuentas: en el renglón hay varias `x`", "Nadie: el último trío, `---`, manda sobre los demás"], ok: 1,
          por: "Ejecutar pide `x`. La tiene el trío de la dueña (`rwx`) y también el del grupo (`r-x`); el de los otros es `---`. Cada trío se lee por separado." },
        { id: "u106l2-4", tipo: "opcion", q: "Leo no es el dueño ni está en el grupo `ana`. ¿Qué puede hacer con `pago.txt`?",
          archivos: { "pago.txt": "luz 350\n" }, modos: { "pago.txt": "640" },
          term: `$ ls -l pago.txt
-rw-r----- 1 ana ana 8 Mar  3 10:15 pago.txt`,
          ops: ["Leerlo: le toca el segundo trío, `r--`", "Nada: le toca el tercer trío, `---`", "Leerlo y modificarlo: le toca `rw-`", "Leerlo: leer siempre está permitido"], ok: 1,
          por: "Quien no es el dueño ni está en el grupo cae en «otros», el tercer trío. Aquí es `---`: Leo no puede leer, modificar ni ejecutar el archivo." },
        { id: "u106l2-5", tipo: "opcion", q: "Según sus permisos, ¿cuál de estos archivos deja que cualquier cuenta lo modifique?",
          archivos: { "menu.txt": "sopa\n", "nota.txt": "hola\n", "plan.txt": "viaje\n" }, modos: { "nota.txt": "666", "plan.txt": "600" },
          term: `$ ls -l
total 12
-rw-r--r-- 1 ana ana 5 Mar  3 10:15 menu.txt
-rw-rw-rw- 1 ana ana 5 Mar  3 10:15 nota.txt
-rw------- 1 ana ana 6 Mar  3 10:15 plan.txt`,
          ops: ["`menu.txt`", "`plan.txt`", "Los tres: todos tienen `w`", "`nota.txt`"], ok: 3,
          por: "Modificar pide `w`, y cada cuenta mira solo su trío. Solo `nota.txt` tiene `w` en los tres (`rw-rw-rw-`); en `menu.txt` y `plan.txt` la `w` es solo de la dueña." },
        { id: "u106l2-6", tipo: "hueco", q: "Completa para ver los permisos de la carpeta `fotos`, no los de su contenido.",
          archivos: { "fotos/": null, "fotos/gato.jpg": "" },
          term: `$ ls ___ fotos
drwxr-xr-x 2 ana ana 4096 Mar  3 10:15 fotos`,
          ops: ["-l", "-ld", "-d", "-a"], ok: 1,
          por: "Con `-l` sola, `ls` lista lo que hay dentro de la carpeta. La `d` le pide mostrar la carpeta misma, y la `l`, el renglón largo con sus permisos." },
        { id: "u106l2-7", tipo: "terminal", q: "Muestra los permisos de la carpeta `musica`: los de la carpeta misma, no los de lo que tiene dentro.",
          archivos: { "musica/": null, "musica/cancion.mp3": "", "notas.txt": "hola mundo\n" }, modos: { "musica": "750" },
          meta: { salidaContiene: "drwxr-x---", usa: ["ls"] },
          solucion: ["ls -ld musica"],
          pista: "Es el listado largo con una letra más: la que le pide a `ls` no entrar a la carpeta.",
          por: "`ls -ld musica` muestra un solo renglón, el de la carpeta: `drwxr-x---`. También sale con `ls -l` desde la carpeta de arriba, mezclado con lo demás. Qué significan `r`, `w` y `x` en una carpeta lo ves en la siguiente lección." },
      ],
    },
    {
      id: "u106l3", titulo: "chmod con letras",
      objetivo: "Vas a poder dar y quitar permisos con `chmod` usando letras, y entender qué te falta cuando aparece `Permission denied`.",
      chuleta: [
        { t: "`chmod` cambia permisos. Se arma con tres piezas: a quién (`u` dueño, `g` grupo, `o` otros, `a` todos), `+` para dar o `-` para quitar, y el permiso (`r`, `w`, `x`).", c: `$ chmod u+x hola.sh
$ chmod go-r diario.txt` },
        { t: "Sin letra delante, `+x` vale para todos: `chmod +x hola.sh` da ejecución a dueño, grupo y otros. Con `w` no pasa igual (`chmod +w` no da escritura a todos): ante la duda, escribe la letra." },
        { t: "Un script es un archivo con comandos dentro. `./hola.sh` ejecuta el que está en esta carpeta, y para eso hace falta `x`. Lo que vuelve ejecutable a un archivo es ese permiso, no su nombre. Sin él, Linux contesta `Permission denied`.", m: "bash: ./hola.sh: Permission denied" },
        { t: "En un archivo: `r` leer, `w` modificar, `x` ejecutar. En una carpeta cambian de sentido: `r` listar lo que hay, `w` crear o borrar dentro, `x` entrar con `cd` y llegar a lo que hay dentro." },
        { t: "Solo el dueño de un archivo (o root) puede cambiarle los permisos. Después de `chmod`, comprueba el resultado con `ls -l`." },
      ],
      preguntas: [
        { id: "u106l3-1", tipo: "pares", q: "En `chmod`, ¿a quién se refiere cada letra?",
          pares: [["u", "el dueño del archivo"], ["g", "el grupo del archivo"], ["o", "los otros: ni dueño ni grupo"], ["a", "todos: dueño, grupo y otros"]],
          por: "Vienen del inglés: `u` de «user» (el dueño), `g` de «group», `o` de «others» y `a` de «all». Cuidado con la `o`: no es de «owner»." },
        { id: "u106l3-2", tipo: "opcion", q: "`hola.sh` es un script: un archivo con comandos dentro. ¿Qué muestra el último comando?",
          archivos: { "hola.sh": "echo \"Hola, Ana\"\n" },
          term: `$ cat hola.sh
echo "Hola, Ana"
$ ./hola.sh
bash: ./hola.sh: Permission denied
$ chmod u+x hola.sh
$ ./hola.sh`,
          ops: ["echo \"Hola, Ana\"", "bash: ./hola.sh: Permission denied", "Hola, Ana", "-rwxr--r--"], ok: 2, salida: true,
          por: "Ejecutar un archivo exige el permiso `x`, y al principio nadie lo tenía: `Permission denied`. `chmod u+x` se lo da al dueño (`u`), y entonces `./hola.sh` corre el `echo` que tiene dentro." },
        { id: "u106l3-3", tipo: "hueco", q: "`hola.sh` tenía `-rw-r--r--`. Completa para dar ejecución a todos: dueño, grupo y otros.",
          archivos: { "hola.sh": "echo \"Hola, Ana\"\n" },
          term: `$ chmod ___ hola.sh
$ ls -l hola.sh
-rwxr-xr-x 1 ana ana 17 Mar  3 10:15 hola.sh`,
          ops: ["u+x", "o+x", "+x", "g+x"], ok: 2,
          por: "Sin letra delante, `+x` vale para los tres tríos. Con `u+x` solo cambiaría el del dueño y quedaría `-rwxr--r--`." },
        { id: "u106l3-4", tipo: "linea", q: "`nota.txt` es de Ana y tiene `-r--r--r--`: solo lectura para todos. Toca el comando que falla.",
          archivos: { "nota.txt": "hola\n" }, modos: { "nota.txt": "444" },
          codigo: `cat nota.txt
ls -l nota.txt
echo fin >> nota.txt
chmod u+w nota.txt`,
          ok: 2, falla: true,
          por: "Leer con `cat` solo pide `r`, pero agregar texto con `>>` es modificar y pide `w`: `bash: nota.txt: Permission denied`. El último sí funciona: la dueña siempre puede cambiar los permisos de lo suyo." },
        { id: "u106l3-5", tipo: "opcion", q: "`fotos` es una carpeta. ¿Qué perdió Ana al quitarle la `x`?",
          archivos: { "fotos/": null, "fotos/gato.jpg": "" },
          term: `$ chmod u-x fotos
$ cd fotos
bash: cd: fotos: Permission denied`,
          ops: ["El permiso de entrar a la carpeta", "El permiso de ver los nombres con `ls fotos`", "El permiso de usar `chmod` sobre la carpeta", "Nada: la `x` solo cuenta en los scripts"], ok: 0,
          por: "En una carpeta los permisos cambian de sentido: `x` es entrar con `cd`, `r` es listar los nombres y `w` es crear o borrar dentro. Con `chmod u+x fotos` Ana vuelve a entrar." },
        { id: "u106l3-6", tipo: "arma", q: "Quita al grupo y a los otros el permiso de leer `diario.txt`. La dueña conserva los suyos.",
          archivos: { "diario.txt": "querido diario\n" },
          fichas: ["chmod", "go-r", "diario.txt", "go+r", "u-r", "a-r"], solucion: "chmod go-r diario.txt",
          meta: { modo: { "diario.txt": "600" }, salida: "", usa: ["chmod"] },
          por: "`go` son grupo y otros a la vez, y `-r` les quita la lectura: queda `-rw-------`. Con `a-r` también se la quitarías a la dueña." },
        { id: "u106l3-7", tipo: "terminal", q: "`secreto.txt` quedó sin permisos. Dale lectura solo a su dueña (`r--------`) y muestra el contenido con `cat`.",
          archivos: { "secreto.txt": "el regalo es una bici\n" }, modos: { "secreto.txt": "000" },
          meta: { modo: { "secreto.txt": "400" }, salida: "el regalo es una bici", usa: ["cat"] },
          solucion: ["chmod u+r secreto.txt", "cat secreto.txt"],
          pista: "Primero `chmod` con la letra del dueño, `+` y el permiso de leer. Después, `cat`. Si le diste lectura a todos (`chmod +r`), quítasela al grupo y a los otros con `chmod go-r secreto.txt`.",
          por: "Con `----------` hasta la dueña recibe `cat: secreto.txt: Permission denied`. `chmod u+r` le devuelve la lectura solo a ella, y entonces `cat` ya puede mostrar el archivo." },
      ],
    },
    {
      id: "u106l4", titulo: "chmod con números",
      objetivo: "Vas a poder traducir permisos a números como 644 o 755 y aplicarlos con `chmod`.",
      chuleta: [
        { t: "Cada permiso vale un número: `r` = 4, `w` = 2, `x` = 1. Se suman por trío: `rwx` = 7, `rw-` = 6, `r-x` = 5, `r--` = 4, `---` = 0." },
        { t: "Son tres cifras en este orden: dueño, grupo, otros. `chmod 640` deja `rw-r-----`: 6 para el dueño, 4 para el grupo y 0 para los otros.", c: `$ chmod 640 nota.txt
$ ls -l nota.txt
-rw-r----- 1 ana ana 5 Mar  3 10:15 nota.txt` },
        { t: "Los más usados: `644` archivo normal (`rw-r--r--`), `755` script o carpeta (`rwxr-xr-x`), `600` archivo privado (`rw-------`) y `700` carpeta privada (`rwx------`). Las carpetas llevan `x` porque sin ella no se puede entrar." },
        { t: "Con letras cambias una parte y lo demás queda igual; con números fijas los tres tríos de una vez." },
        { t: "`777` es todo para todos (`rwxrwxrwx`): cualquier cuenta puede cambiar el archivo. Quita el error, pero abre la puerta. Da solo el permiso que falta." },
      ],
      preguntas: [
        { id: "u106l4-1", tipo: "opcion", q: "Para `chmod`, `r` vale 4, `w` vale 2 y `x` vale 1. ¿Qué trío vale 6?",
          ops: ["`r-x`", "`rw-`", "`rwx`", "`-wx`"], ok: 1, noCorre: true,
          por: "6 = 4 + 2: están `r` y `w`, y falta `x`. Así se lee un número al revés: buscando qué letras lo suman." },
        { id: "u106l4-2", tipo: "pares", q: "Une cada trío con su número. Recuerda: `r` = 4, `w` = 2, `x` = 1.",
          pares: [["rwx", "7"], ["rw-", "6"], ["r-x", "5"], ["r--", "4"], ["---", "0"]],
          por: "Cada trío es una suma: 4+2+1 = 7, 4+2 = 6, 4+1 = 5, solo `r` = 4 y nada = 0. Con estos cinco lees casi cualquier permiso." },
        { id: "u106l4-3", tipo: "opcion", q: "¿Qué comando deja `plan.sh` con los permisos `rwxr-xr--`?",
          archivos: { "plan.sh": "echo plan\n" },
          ops: ["chmod 755 plan.sh", "chmod 745 plan.sh", "chmod 764 plan.sh", "chmod 754 plan.sh"], ok: 3, opsCodigo: true,
          meta: { modo: { "plan.sh": "754" } },
          por: "Trío por trío: `rwx` = 7, `r-x` = 5 y `r--` = 4. En el orden dueño, grupo, otros, da 754." },
        { id: "u106l4-4", tipo: "hueco", q: "Completa: la dueña lee y modifica, el grupo solo lee y los otros nada.",
          archivos: { "nota.txt": "hola\n" },
          term: `$ chmod ___ nota.txt
$ ls -l nota.txt
-rw-r----- 1 ana ana 5 Mar  3 10:15 nota.txt`,
          ops: ["640", "604", "460", "644"], ok: 0,
          por: "`rw-` = 6, `r--` = 4 y `---` = 0, en el orden dueño, grupo, otros: 640. Con 604 la lectura sería para los otros y no para el grupo." },
        { id: "u106l4-5", tipo: "opcion", q: "Un tutorial dice: «si hay error de permisos, usa `chmod 777`». Según el resultado, ¿por qué es mala idea?",
          archivos: { "nota.txt": "hola\n" },
          term: `$ chmod 777 nota.txt
$ ls -l nota.txt
-rwxrwxrwx 1 ana ana 5 Mar  3 10:15 nota.txt`,
          ops: ["El archivo pierde todo su contenido", "Después solo root puede abrir el archivo", "Cualquier cuenta puede cambiar el archivo", "El archivo ya no se puede volver a cambiar"], ok: 2,
          por: "777 es `rwxrwxrwx`: el error desaparece, pero cualquier cuenta o programa puede cambiar el archivo. Lo correcto es dar solo el permiso que falta." },
        { id: "u106l4-6", tipo: "arma", q: "Deja `ahorros.txt` privado: la dueña lee y modifica; el grupo y los otros, nada.",
          archivos: { "ahorros.txt": "meta: 5000\n" },
          fichas: ["chmod", "600", "ahorros.txt", "006", "644", "666"], solucion: "chmod 600 ahorros.txt",
          meta: { modo: { "ahorros.txt": "600" }, salida: "", usa: ["chmod"] },
          por: "Dueña `rw-` = 6; grupo y otros `---` = 0: 600. El orden importa: 006 dejaría a la dueña sin nada y daría esos permisos a los otros." },
        { id: "u106l4-7", tipo: "terminal", q: "Alguien le puso 644 a la carpeta `fotos` y ya no se puede entrar. Devuélvele `rwxr-xr-x`.",
          archivos: { "fotos/": null, "fotos/gato.jpg": "" }, modos: { "fotos": "644" },
          meta: { modo: { "fotos": "755" } },
          solucion: ["chmod 755 fotos"],
          pista: "Para entrar a una carpeta hace falta `x`. Con números: traduce `rwx`, `r-x` y `r-x`.",
          por: "644 no tiene ninguna `x`, y en una carpeta `x` es el permiso de entrar: por eso a los archivos les va 644 y a las carpetas 755 (o 700 si son privadas). Con letras también sale: `chmod +x fotos`." },
      ],
    },
    {
      id: "u106l5", titulo: "sudo: permiso de administrador",
      objetivo: "Vas a poder decidir cuándo hace falta `sudo` y usarlo sin poner en riesgo el sistema.",
      chuleta: [
        { t: "Fuera de tu carpeta personal casi todo es del sistema y su dueño es root. Puedes mirar, pero si intentas cambiar algo verás `Permission denied`.", m: "mkdir: cannot create directory ‘/opt/juegos’: Permission denied" },
        { t: "`sudo comando` ejecuta ese comando, y solo ese, como administrador. Ana puede usarlo porque su cuenta está en el grupo `sudo`." },
        { t: "`sudo` pide TU contraseña, no la de root. Mientras la escribes, en Ubuntu 24.04 y anteriores no se ve nada en pantalla, ni asteriscos; desde Ubuntu 26.04 aparece un asterisco por letra. Las dos cosas son normales. Después la recuerda unos minutos. (La terminal de práctica no la pide.)", c: `$ sudo mkdir /opt/juegos
[sudo] password for ana:` },
        { t: "Úsalo solo cuando haga falta (instalar programas, cambiar el sistema) y sabiendo qué hace el comando. Nunca pegues con `sudo` algo de internet que no entiendes." },
        { t: "`sudo` no arregla todo: mira primero con `ls -l` de quién es el archivo. Si es tuyo, corrige el permiso con `chmod`, y no con `777`. Lo que creas con `sudo` queda a nombre de root; `chown` cambia el dueño y el grupo: aquí, a `ana` y `ana`.", c: `$ sudo chown ana:ana plan.txt` },
      ],
      preguntas: [
        { id: "u106l5-1", tipo: "opcion", q: "`/etc/hostname` guarda el nombre del equipo. Según el listado, ¿qué puede hacer con él la cuenta `ana`?",
          archivos: {}, cwd: "/etc",
          term: `/etc$ ls -l hostname
-rw-r--r-- 1 root root 6 Mar  3 10:15 hostname`,
          ops: ["Leerlo y modificarlo, igual que su dueño", "Solo leerlo: a ella le toca el trío `r--`", "Nada: lo que es de root no se puede ni abrir", "Todo, porque `ana` está en el grupo `sudo`"], ok: 1, soloSim: true,
          por: "El dueño y el grupo son root, así que Ana cae en «otros»: `r--`, solo leer. Estar en el grupo `sudo` no cambia eso: solo le permite usar el comando `sudo`." },
        { id: "u106l5-2", tipo: "opcion", q: "¿Qué demuestra esta sesión sobre `sudo`?",
          archivos: {},
          term: `$ whoami
ana
$ sudo whoami
root
$ whoami
ana`,
          ops: ["Que convierte tu cuenta en root hasta cerrar la terminal", "Que le cambia el nombre a la cuenta `ana` por `root`", "Que solo sirve para saber cómo se llama el administrador", "Que ese comando corre como root y luego sigues siendo `ana`"], ok: 3, soloSim: true,
          por: "`sudo` presta los permisos del administrador a un solo comando: el que escribes después. El tercer `whoami` lo confirma: sigues siendo `ana`." },
        { id: "u106l5-3", tipo: "linea", q: "Ana ejecuta estos comandos sin `sudo`. Toca el único que falla con `Permission denied`.",
          archivos: {}, soloSim: true,
          codigo: `ls /etc
mkdir /opt/juegos
cat /etc/hostname
mkdir ~/juegos`,
          ok: 1, falla: true,
          por: "Mirar dentro de `/etc` y leer `/etc/hostname` se puede: casi todo el sistema se deja ver. Crear una carpeta en `/opt` ya es cambiarlo, y eso pide permiso de administrador; en tu carpeta personal mandas tú." },
        { id: "u106l5-4", tipo: "opcion", q: "Empiezas a teclear tu contraseña y en la pantalla no aparece nada. ¿Qué haces?",
          term: `$ sudo mkdir /opt/juegos
[sudo] password for ana:`,
          ops: ["Cierro la terminal: el teclado se trabó", "Sigo escribiendo: es normal que no se vea nada", "Escribo la contraseña de root en lugar de la mía", "Espero a que aparezcan los asteriscos"], ok: 1, noCorre: true,
          por: "`sudo` pide tu propia contraseña, la de `ana`. En muchos sistemas (como Ubuntu 24.04) la terminal no muestra nada mientras la escribes, para que nadie la vea ni cuente sus letras: escríbela completa y presiona Enter. Desde Ubuntu 26.04 sí aparece un asterisco por letra." },
        { id: "u106l5-5", tipo: "opcion", q: "`nota.txt` es de Ana y está en su carpeta. ¿Cuál es la forma correcta de volver a leerlo?",
          archivos: { "nota.txt": "hola\n" }, modos: { "nota.txt": "000" },
          term: `$ cat nota.txt
cat: nota.txt: Permission denied
$ ls -l nota.txt
---------- 1 ana ana 5 Mar  3 10:15 nota.txt`,
          ops: ["`chmod u+r nota.txt`: es suyo y se da el permiso", "`sudo cat nota.txt` cada vez que quiera leerlo", "`chmod 777 nota.txt`: así nunca vuelve a fallar", "`sudo rm nota.txt` y escribirlo de nuevo"], ok: 0,
          por: "El archivo es suyo, así que basta con darse el permiso que falta: `chmod u+r`. `sudo` es para lo que pertenece al sistema, y 777 lo dejaría abierto a todas las cuentas." },
        { id: "u106l5-6", tipo: "opcion", q: "En un foro recomiendan pegar `sudo chmod -R 777 /` para «arreglar los permisos». ¿Qué haces?",
          ops: ["Lo pego: si lleva `sudo`, alguien ya lo revisó", "Lo pruebo sin `sudo`: así no puede dañar nada", "No lo pego: abriría el sistema entero a todos", "Lo pego y, si algo sale mal, lo deshago después"], ok: 2, noCorre: true,
          por: "`sudo` no revisa nada: obedece, y ese comando aplicaría 777 a todo lo que hay bajo `/` (eso hace `-R`) hasta dejar el sistema inservible. Sin `sudo` tampoco es inocuo: haría lo mismo con todos tus archivos." },
        { id: "u106l5-7", tipo: "terminal", q: "Los programas extra para todas las cuentas van en `/opt`, una carpeta del sistema. Crea ahí la carpeta `extras`.",
          archivos: {}, soloSim: true,
          meta: { esDir: ["/opt/extras"] },
          solucion: ["sudo mkdir /opt/extras"],
          pista: "Prueba primero con `mkdir` y la ruta completa, y lee el mensaje. Después pon delante la palabra que lo ejecuta como administrador.",
          por: "`/opt` es de root: sin `sudo`, `mkdir` contesta `Permission denied`. Con `sudo` corre como administrador, y aquí sí hace falta porque vas a cambiar el sistema. La carpeta nueva queda a nombre de root: míralo con `ls -ld /opt/extras`." },
      ],
    },
    {
      id: "u106l6", titulo: "Misión: el guardián de los archivos", mision: true,
      objetivo: "Vas a poder revisar y corregir los permisos de una carpeta completa, como se hace en una compu compartida.",
      chuleta: [
        { t: "Ana comparte la compu con su hermano Leo, que tiene su propia cuenta. Tu misión: que cada cosa de Ana tenga justo los permisos que necesita. (En un Ubuntu real la carpeta personal ya viene cerrada para las otras cuentas, `drwxr-x---`; aun así es buen hábito, porque en carpetas compartidas y en otros sistemas no pasa.)" },
        { t: "Mira antes de cambiar y comprueba después: `ls -l` para ver todo, `ls -ld` para una carpeta.", c: `$ ls -l
$ ls -ld privado` },
        { t: "Con letras cambias una parte: `chmod u+x respaldo.sh`, `chmod go-r diario.txt`. Con números fijas todo: `600` privado, `644` normal, `700` carpeta privada, `755` script o carpeta." },
        { t: "Da solo el permiso que falta. `777` y `sudo` no son atajos." },
      ],
      preguntas: [
        { id: "u106l6-1", tipo: "terminal", q: "Ana comparte la compu con su hermano Leo. Muestra el listado largo de la carpeta de Ana, con los permisos.",
          archivos: { "diario.txt": "querido diario\n", "fotos/": null, "respaldo.sh": "echo \"Respaldo listo\"\n", "tareas.txt": "lavar ropa\n" },
          meta: { salidaContiene: "-rw-r--r--", usa: ["ls"] },
          solucion: ["ls -l"],
          pista: "Es `ls` con la opción del listado largo.",
          por: "Antes de tocar permisos conviene mirar cómo están. `ls -l` muestra de cada cosa el tipo, los tres tríos, el dueño y el grupo." },
        { id: "u106l6-2", tipo: "terminal", q: "Leo no debe leer el diario. Deja `diario.txt` en `rw-------`: solo su dueña lo lee y lo modifica.",
          archivos: { "diario.txt": "querido diario\n", "fotos/": null, "respaldo.sh": "echo \"Respaldo listo\"\n", "tareas.txt": "lavar ropa\n" },
          meta: { modo: { "diario.txt": "600" } },
          solucion: ["chmod 600 diario.txt"],
          pista: "Con números: `rw-` y dos veces `---`. Con letras: quítales la lectura a `g` y a `o`.",
          por: "600 es `rw-------`: todo el acceso queda en el trío de la dueña. También sirve `chmod go-r diario.txt`, que quita la lectura al grupo y a los otros." },
        { id: "u106l6-3", tipo: "terminal", q: "El script `respaldo.sh` no corre. Dale ejecución solo a su dueña (`rwxr--r--`) y ejecútalo con `./respaldo.sh`.",
          archivos: { "diario.txt": "querido diario\n", "fotos/": null, "respaldo.sh": "echo \"Respaldo listo\"\n", "tareas.txt": "lavar ropa\n" }, modos: { "diario.txt": "600" },
          meta: { modo: { "respaldo.sh": "744" }, salida: "Respaldo listo", usa: ["respaldo.sh"] },
          solucion: ["chmod u+x respaldo.sh", "./respaldo.sh"],
          pista: "La letra del dueño es `u`. Sin letra, la `x` sería para todos. Si ya se la diste a todos, quítasela al grupo y a los otros con `chmod go-x respaldo.sh` y compruébalo con `ls -l`.",
          por: "`u+x` agrega la `x` solo en el trío de la dueña: queda `-rwxr--r--` (744) y el script ya corre. Con `+x` a secas la `x` iría a los tres tríos, y aquí solo hacía falta la de la dueña." },
        { id: "u106l6-4", tipo: "terminal", q: "Por seguir un mal consejo, un archivo quedó con `rwxrwxrwx`. Encuéntralo con `ls -l` y déjalo en `rw-r--r--`.",
          archivos: { "diario.txt": "querido diario\n", "fotos/": null, "respaldo.sh": "echo \"Respaldo listo\"\n", "tareas.txt": "lavar ropa\n" }, modos: { "diario.txt": "600", "respaldo.sh": "744", "tareas.txt": "777" },
          meta: { modo: { "tareas.txt": "644" } },
          solucion: ["ls -l", "chmod 644 tareas.txt"],
          pista: "Busca el renglón con los tres tríos completos. `rw-r--r--` en números es 644.",
          por: "`ls -l` delata a `tareas.txt` con `-rwxrwxrwx` (777). `chmod 644` lo deja como un archivo normal: la dueña lee y modifica; el grupo y los otros solo leen." },
        { id: "u106l6-5", tipo: "terminal", q: "Queda la carpeta `privado`: déjala en `rwx------` para que solo Ana entre, y comprueba con el renglón de la carpeta misma.",
          archivos: { "diario.txt": "querido diario\n", "fotos/": null, "privado/": null, "privado/ideas.txt": "juego nuevo\n", "respaldo.sh": "echo \"Respaldo listo\"\n", "tareas.txt": "lavar ropa\n" }, modos: { "diario.txt": "600", "respaldo.sh": "744" },
          meta: { modo: { "privado": "700" }, salidaContiene: "drwx------", usa: ["ls"] },
          solucion: ["chmod 700 privado", "ls -ld privado"],
          pista: "Con números: `rwx` y dos veces `---`. Después, el renglón de la carpeta misma con `ls -ld`.",
          por: "700 es `rwx------`: solo la dueña puede entrar (`x`), listar (`r`) y crear o borrar dentro (`w`). Leo ya no puede ni asomarse, y `ls -ld privado` lo confirma con `drwx------`." },
      ],
    },
  ],
});
