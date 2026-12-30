// Linux, unidad 7: Programas, procesos y sistema.
// Se registra en window.PASO.linux, aparte de las unidades de Python: así una copia vieja de app.js
// (que no sabe mostrar este curso) no la ve si el teléfono quedó a medio actualizar.
window.PASO = window.PASO || { unidades: [] };
(window.PASO.linux = window.PASO.linux || []).push({
  id: "u107", curso: "linux",
  titulo: "Programas, procesos y sistema", sub: "apt, procesos, espacio, tar y red",
  lecciones: [
    {
      id: "u107l1", titulo: "Instalar programas con apt",
      objetivo: "Vas a poder buscar, instalar, actualizar y quitar programas con `apt`, y explicar por qué es la forma segura de hacerlo.",
      chuleta: [
        { t: "En Linux los programas se instalan desde repositorios: almacenes oficiales de tu distribución, con programas ya revisados. Cada programa viene en un paquete (en los mensajes, `package`) y el gestor de paquetes lo descarga e instala por ti. En Ubuntu y Debian el gestor es `apt`." },
        { t: "`sudo apt update` pone al día la LISTA de programas disponibles; no instala nada. Córrelo antes de instalar. `sudo apt install tree` instala `tree`, un programa que dibuja tus carpetas en forma de árbol. Si `apt` pregunta algo que termina en `[Y/n]`, como `Do you want to continue? [Y/n]`, escribe `y` y presiona Enter.", c: `$ sudo apt update
$ sudo apt install tree` },
        { t: "`apt search palabra` busca programas y no necesita `sudo`. `sudo apt remove tree` quita uno. `sudo apt upgrade` actualiza todo lo que ya tienes instalado. Si `apt` contesta `Unable to locate package`, revisa el nombre (búscalo con `apt search`) o pon al día la lista con `sudo apt update`." },
        { t: "Instalar, quitar y actualizar cambian el sistema, por eso llevan `sudo`. Sin `sudo`, `apt install` responde con este error (en las versiones nuevas de Ubuntu empieza con `Error:` en vez de `E:`):", m: `E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)
E: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?` },
        { t: "Otras distribuciones usan otro gestor, con la misma idea: `dnf` en Fedora (`sudo dnf install tree`) y `pacman` en Arch. En tutoriales de Ubuntu también verás `apt-get`: es más antiguo que `apt` y se usa casi igual." },
      ],
      preguntas: [
        { id: "u107l1-1", tipo: "opcion", noCorre: true,
          q: "¿Por qué es más seguro instalar con `apt` que con un instalador bajado de cualquier página?",
          ops: ["Porque pasa cada programa por un antivirus antes de instalarlo",
            "Porque trae los programas del repositorio oficial",
            "Porque pide contraseña, y eso impide que entre un virus",
            "Porque lo que instala nunca puede tocar tus archivos"], ok: 1,
          por: "Los repositorios los mantiene tu distribución: ahí cada programa está revisado, y `apt` comprueba que lo que descarga venga de ahí sin alteraciones. Un instalador de una página cualquiera no trae esa garantía." },
        { id: "u107l1-2", tipo: "opcion", noCorre: true,
          q: "¿Qué hace `sudo apt update`?",
          ops: ["Pone al día la lista de programas disponibles",
            "Actualiza todos los programas que ya tienes instalados",
            "Instala la versión más nueva de Ubuntu que exista",
            "Quita los programas que llevas mucho tiempo sin usar"], ok: 0,
          por: "`update` solo refresca la lista de programas y versiones, sin instalar nada; por eso se corre antes de instalar. Lo que actualiza los programas ya instalados es `sudo apt upgrade`." },
        { id: "u107l1-3", tipo: "pares", q: "Une cada comando con lo que hace.",
          pares: [["sudo apt update", "pone al día la lista de programas"],
            ["sudo apt install tree", "instala tree en Ubuntu o Debian"],
            ["sudo apt remove tree", "quita el programa tree"],
            ["apt search zip", "busca programas relacionados con zip"],
            ["sudo dnf install tree", "instala tree en Fedora"]],
          por: "`update` refresca la lista, `install` instala, `remove` quita y `search` busca. Fedora usa otro gestor, `dnf`, pero funciona de forma muy parecida." },
        { id: "u107l1-4", tipo: "opcion", soloSim: true, archivos: {},
          q: "Ana escribió este comando y la terminal respondió así. ¿Qué le faltó?",
          term: `$ apt install tree
E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)
E: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?`,
          ops: ["Correr antes `apt search tree`", "Escribir `Tree` con mayúscula", "Poner `sudo` al principio", "Cerrar los demás programas abiertos"], ok: 2,
          por: "`Permission denied` y `are you root?` avisan que falta permiso de administrador, porque instalar cambia el sistema. Con `sudo apt install tree` sí se puede." },
        { id: "u107l1-5", tipo: "hueco", noCorre: true,
          q: "Ana ya no usa `tree` y quiere quitarlo de su compu. Completa el comando.",
          term: `$ sudo apt ___ tree`,
          ops: ["delete", "remove", "uninstall", "rm"], ok: 1,
          por: "En `apt`, quitar un programa se dice `remove`; `delete` y `uninstall` no existen ahí. `rm` es otro comando: borra archivos, no desinstala programas." },
        { id: "u107l1-6", tipo: "arma", soloSim: true,
          q: "Arma el comando que instala el programa `tree`.",
          archivos: {},
          fichas: ["sudo", "apt", "install", "tree", "update", "remove"], solucion: "sudo apt install tree",
          meta: { instalado: ["tree"] },
          por: "A `apt` se le dice qué hacer con una palabra: `install` instala, `update` solo refresca la lista y `remove` quita. Lleva `sudo` porque instalar cambia el sistema." },
        { id: "u107l1-7", tipo: "terminal", soloSim: true,
          q: "Pon al día la lista de programas, instala `tree` y úsalo para ver tu carpeta en forma de árbol.",
          archivos: { "notas.txt": "hola\n", "fotos/": null, "fotos/gato.jpg": "", "fotos/perro.jpg": "" },
          meta: { instalado: ["tree"], salidaContiene: "fotos", usa: ["tree"] },
          solucion: ["sudo apt update", "sudo apt install tree", "tree"],
          pista: "Son tres pasos: refrescar la lista con `sudo apt`, instalar con `sudo apt` y al final escribir el nombre del programa.",
          por: "`update` refresca la lista e `install` descarga e instala. Desde ese momento `tree` es un comando más: dibuja tus carpetas y archivos como las ramas de un árbol." },
      ],
    },
    {
      id: "u107l2", titulo: "Procesos: ps, top y kill",
      objetivo: "Vas a poder ver qué programas están corriendo, encontrar su número (PID) y detener uno que se quedó trabado.",
      chuleta: [
        { t: "Un proceso es un programa que está corriendo. Cada uno tiene un número único, el PID. `ps` muestra los procesos de tu terminal.", c: `$ ps
    PID TTY          TIME CMD
   2041 pts/0    00:00:00 bash
   2187 pts/0    00:00:00 ps` },
        { t: "`ps aux` lista los procesos de todo el sistema. Son muchos: fíltralos con una tubería, por ejemplo `ps aux | grep firefox`. Ahí el PID es la segunda columna, y un renglón suele ser el propio `grep`: ese no es Firefox." },
        { t: "`top` muestra los procesos en vivo, con el procesador (CPU) y la memoria que usa cada uno. Se sale con la tecla `q`. `htop` es parecido y más cómodo, pero a veces hay que instalarlo." },
        { t: "`kill 2317` le pide al proceso 2317 que termine. Si no hace caso, `kill -9 2317` lo cierra a la fuerza: es el último recurso, porque el programa no alcanza a guardar nada. Sin `sudo`, solo puedes detener tus propios procesos." },
        { t: "Ctrl+C detiene el programa que está corriendo en tu terminal. Un `&` al final lo deja en segundo plano y te devuelve la terminal: la respuesta trae el número de trabajo y el PID. `sleep 600` solo espera 600 segundos: sirve para practicar, también en la terminal de práctica.", c: `$ sleep 600 &
[1] 2317` },
      ],
      preguntas: [
        { id: "u107l2-1", tipo: "opcion", noCorre: true,
          q: "¿Qué es un proceso?",
          ops: ["Un programa instalado, aunque esté cerrado",
            "Un archivo con instrucciones para instalar algo",
            "Un programa que está corriendo en este momento",
            "Una carpeta donde el sistema guarda programas"], ok: 2,
          por: "El programa es lo que está guardado en el disco; el proceso es ese programa ya en marcha. Cada proceso recibe su propio número, el PID: si corres el mismo programa en dos terminales, son dos procesos." },
        { id: "u107l2-2", tipo: "opcion", noCorre: true, opsCodigo: true,
          q: "Tu compu se puso muy lenta. ¿Qué comando muestra en vivo cuál proceso está usando más procesador?",
          ops: ["ps aux", "top", "kill", "ps"], ok: 1,
          por: "`top` se actualiza cada pocos segundos y pone primero al proceso que más procesador (CPU) usa, junto con su PID; `ps aux` solo da una foto del momento. Se sale con la tecla `q`." },
        { id: "u107l2-3", tipo: "opcion", noCorre: true, opsCodigo: true,
          q: "`sleep` quedó en segundo plano, donde Ctrl+C no lo alcanza. Según `ps`, ¿qué comando le pide que termine?",
          term: `$ ps
    PID TTY          TIME CMD
   2041 pts/0    00:00:00 bash
   2317 pts/0    00:00:00 sleep
   2318 pts/0    00:00:00 ps`,
          ops: ["kill sleep", "kill 2041", "rm sleep", "kill 2317"], ok: 3,
          por: "`kill` necesita el PID, que está en la primera columna: el de `sleep` es 2317. El 2041 es `bash`, el programa que atiende tu terminal, y `rm` borra archivos, no detiene procesos." },
        { id: "u107l2-4", tipo: "opcion", noCorre: true, opsCodigo: true,
          q: "Abriste Firefox desde el menú, pero `ps` en tu terminal solo lista `bash` y `ps`. ¿Qué comando sí lo muestra?",
          ops: ["ps aux", "ps firefox", "ls firefox", "top firefox"], ok: 0,
          por: "`ps` a secas solo muestra los procesos de tu terminal, y ni `ps` ni `top` aceptan así el nombre de un programa. `ps aux` lista los de todo el sistema; para no leerlos todos, filtra con `ps aux | grep firefox`." },
        { id: "u107l2-5", tipo: "opcion", noCorre: true,
          q: "¿Por qué `kill -9` se deja como último recurso?",
          ops: ["Porque además de cerrar el programa lo desinstala",
            "Porque cierra también todos los demás programas abiertos",
            "Porque deja ese PID bloqueado y ya no se puede volver a usar",
            "Porque cierra el programa de golpe, sin dejarlo guardar"], ok: 3,
          por: "`kill` a secas le pide al programa que termine, y así alcanza a guardar y cerrar con orden. `kill -9` lo corta sin avisarle: lo que no estaba guardado se pierde." },
        { id: "u107l2-6", tipo: "hueco", noCorre: true,
          q: "Completa para que `sleep` corra en segundo plano y la terminal quede libre.",
          term: `$ sleep 600 ___
[1] 2317
$ ps
    PID TTY          TIME CMD
   2041 pts/0    00:00:00 bash
   2317 pts/0    00:00:00 sleep
   2318 pts/0    00:00:00 ps`,
          ops: ["&&", "&", "|", ">"], ok: 1,
          por: "Un solo `&` al final manda el programa al segundo plano: la terminal contesta con el número de trabajo (`[1]`) y el PID (2317), y te deja seguir escribiendo. `&&` es otra cosa: encadena dos comandos." },
        { id: "u107l2-7", tipo: "terminal", soloSim: true,
          q: "Deja `sleep 600` en segundo plano y después pídele que termine. Su PID sale en la respuesta y en `ps`.",
          archivos: {},
          meta: { usa: ["kill"], salidaContiene: "Terminated" },
          solucion: ["sleep 600 &", "ps", "kill 2317"],
          pista: "Primero `sleep 600` con un `&` al final. Después `kill` y el número que te contestó la terminal, sin `-9`: aquí se trata de pedírselo. Si ya lo cerraste a la fuerza, lanza otro `sleep 600 &`.",
          por: "El `&` deja a `sleep` en segundo plano y la terminal contesta con su PID. `kill` con ese número le pide que termine y bash avisa `Terminated` (en un Linux real, a veces no aparece hasta el siguiente Enter); con `kill -9` diría `Killed`." },
      ],
    },
    {
      id: "u107l3", titulo: "Disco, memoria y sistema",
      objetivo: "Vas a poder revisar cuánto espacio le queda al disco, cuánto pesa una carpeta, cuánta memoria hay disponible y qué sistema tienes.",
      chuleta: [
        { t: "`df -h` muestra el espacio de cada disco: tamaño (`Size`), ocupado (`Used`), libre (`Avail`) y porcentaje ocupado (`Use%`). `Mounted on` dice en qué carpeta se usa: el renglón de `/` es el principal. Los `tmpfs` viven en la memoria y `/boot/efi` es una parte pequeña para el arranque: ignóralos.", c: `$ df -h
Filesystem      Size  Used Avail Use% Mounted on
tmpfs           794M  1.6M  793M   1% /run
/dev/sda2        98G   21G   73G  23% /
tmpfs           3.9G     0  3.9G   0% /dev/shm
/dev/sda1       511M  6.1M  505M   2% /boot/efi` },
        { t: "`du -sh carpeta` dice cuánto pesa una carpeta: `-s` da solo el total y `-h` lo pone en K, M o G. El disco reparte el espacio en bloques de 4K: por eso hasta un archivo pequeño pesa `4.0K`.", c: `$ du -sh fotos
2.1G\tfotos` },
        { t: "`free -h` muestra la memoria RAM: cuánta hay (`total`), cuánta está en uso (`used`) y cuánta pueden usar todavía tus programas (`available`; no te guíes por `free`). Ahí las unidades se escriben `Mi` y `Gi`. La memoria no es el disco: es donde trabajan los programas mientras están abiertos." },
        { t: "La `h` viene de human-readable, legible para humanos: tamaños en K, M y G en vez de números largos. De menor a mayor: K (kilobytes), M (megabytes) y G (gigabytes); cada uno es unas mil veces el anterior." },
        { t: "`cat /etc/os-release` dice qué distribución y versión tienes. `uname -r` muestra la versión del kernel, el núcleo de Linux.", c: `$ uname -r
6.8.0-45-generic` },
      ],
      preguntas: [
        { id: "u107l3-1", tipo: "opcion", noCorre: true,
          q: "En `df -h`, `du -sh` y `free -h` aparece una `h`. ¿Qué hace esa opción?",
          ops: ["Muestra la ayuda del comando, igual que `--help`",
            "Incluye también los archivos ocultos",
            "Muestra los tamaños en K, M y G, fáciles de leer",
            "Ordena los resultados del más grande al más chico"], ok: 2,
          por: "La `h` viene de human-readable, legible para humanos: en vez de una cifra larga y difícil de leer ves `61G` o `850M`. Ojo: en otros comandos `-h` puede significar otra cosa, como pedir ayuda." },
        { id: "u107l3-2", tipo: "pares", q: "Une cada columna de `df -h` con lo que significa.",
          pares: [["Size", "tamaño total del disco"],
            ["Used", "espacio ya ocupado"],
            ["Avail", "espacio que queda libre"],
            ["Use%", "porcentaje ocupado"],
            ["Mounted on", "carpeta donde se usa ese disco"]],
          por: "Las columnas vienen en inglés: `Used` es lo usado, `Avail` (de available) lo disponible y `Use%` el porcentaje ocupado. Con `Mounted on` ubicas el renglón que te interesa, por ejemplo el de `/`." },
        { id: "u107l3-3", tipo: "opcion", noCorre: true,
          q: "En este servidor, ¿qué tan lleno está el disco donde viven los archivos de los usuarios, `/home`?",
          term: `$ df -h
Filesystem      Size  Used Avail Use% Mounted on
tmpfs           790M  2.2M  788M   1% /run
/dev/sda2        98G   61G   32G  66% /
/dev/sdb1       458G  412G   23G  95% /home`,
          ops: ["66%", "95%", "23G", "458G"], ok: 1,
          por: "`Mounted on` dice en qué carpeta se usa cada disco. En el renglón de `/home`, la columna `Use%` marca 95%: está casi lleno y solo le quedan 23G libres (`Avail`)." },
        { id: "u107l3-4", tipo: "hueco", noCorre: true,
          q: "Completa para ver cuánto pesa en total la carpeta `fotos`.",
          term: `$ ___ -sh fotos
2.1G\tfotos`,
          ops: ["df", "du", "ls", "free"], ok: 1,
          por: "`du` mide lo que ocupa una carpeta: `-s` da solo el total y `-h` lo pone en K, M o G. `df` se parece en el nombre, pero informa de discos completos." },
        { id: "u107l3-5", tipo: "opcion", noCorre: true,
          q: "Ana busca qué le está llenando el disco. Según esta salida, ¿qué ocupa más espacio?",
          term: `$ du -sh *
2.1G\tfotos
850M\tmusica
4.0K\tnotas.txt
12G\tvideos`,
          ops: ["musica", "fotos", "videos", "notas.txt"], ok: 2,
          por: "Primero cuenta la letra y después el número: un G (gigabyte) son unos mil M (megabytes), y un M son unos mil K. Por eso `12G` le gana a `850M`, aunque 850 sea un número más grande." },
        { id: "u107l3-6", tipo: "opcion", soloSim: true, archivos: {},
          q: "Un programa pide «Ubuntu 22.04 o más nuevo». ¿Qué dato de esta sesión dice si la compu lo cumple?",
          term: `$ uname -r
6.8.0-45-generic
$ head -n 2 /etc/os-release
PRETTY_NAME="Ubuntu 24.04.1 LTS"
NAME="Ubuntu"`,
          ops: ["`6.8.0`, que sale de `uname -r`",
            "`45-generic`, que sale de `uname -r`",
            "`24.04.1`, que sale de `os-release`",
            "Ninguno: hace falta correr `df -h`"], ok: 2,
          por: "El archivo `/etc/os-release` dice qué distribución y versión tienes: aquí, Ubuntu 24.04.1. `uname -r` muestra la versión del kernel, el núcleo de Linux, que lleva su propia numeración." },
        { id: "u107l3-7", tipo: "terminal", soloSim: true,
          q: "La compu se puso lenta. Muestra cuánta memoria RAM queda, en tamaños fáciles de leer.",
          archivos: {},
          meta: { usa: ["free"], salidaContiene: "Gi" },
          solucion: ["free -h"],
          pista: "No es el disco (`df`), sino la memoria: el comando se llama «libre» en inglés. Agrégale la opción de los tamaños fáciles de leer.",
          por: "`free -h` informa de la memoria RAM, donde trabajan los programas abiertos; `df -h` habla del disco. Lee la columna `available`, no `free`: Linux usa la memoria sobrante como caché y la suelta cuando un programa la necesita." },
      ],
    },
    {
      id: "u107l4", titulo: "Comprimir y empaquetar con tar",
      objetivo: "Vas a poder juntar una carpeta completa en un solo archivo comprimido, revisar qué trae y volver a sacarla.",
      chuleta: [
        { t: "Un `.tar.gz` (a veces `.tgz`) es una carpeta completa metida en un solo archivo y comprimida. Aquí lo llamamos paquete (no es lo mismo que los paquetes de `apt`). Sirve para respaldar o para mandar muchas cosas juntas." },
        { t: "Crear: `c` crea, `z` comprime con gzip y `f` avisa que enseguida va el nombre del paquete. Al final va lo que quieres guardar. No imprime nada y la carpeta original se queda.", c: `$ tar -czf respaldo.tar.gz fotos` },
        { t: "Listar: `t` muestra lo que trae el paquete, sin sacar nada. Hazlo antes de extraer: lo que ya exista con el mismo nombre se reemplaza sin preguntar.", c: `$ tar -tzf respaldo.tar.gz
fotos/
fotos/gato.jpg` },
        { t: "Extraer: `x` saca todo en la carpeta donde estás, y el paquete no se borra. Para extraer en otra carpeta, entra primero con `cd`. Con una `v` extra (`-czvf`, `-xzvf`), `tar` va mostrando cada archivo.", c: `~$ cd copia
~/copia$ tar -xzf ../respaldo.tar.gz` },
        { t: "`zip` y `unzip` hacen algo parecido con archivos `.zip`, pero no siempre vienen instalados: `sudo apt install zip unzip`." },
      ],
      preguntas: [
        { id: "u107l4-1", tipo: "opcion", noCorre: true,
          q: "Vas a mandar por correo una carpeta con 300 documentos. ¿Qué conviene hacer primero?",
          ops: ["Cambiarle el nombre a `documentos.tar.gz`",
            "Comprimir cada documento por separado",
            "Copiarla con `cp -r` y adjuntar la copia",
            "Empaquetarla en un solo archivo `.tar.gz`"], ok: 3,
          por: "Un `.tar.gz` junta toda la carpeta en un solo archivo y además lo comprime: viaja completo y suele pesar menos. Cambiar el nombre no empaqueta nada: seguiría siendo una carpeta." },
        { id: "u107l4-2", tipo: "opcion", q: "¿Qué muestra el último comando?",
          archivos: { "fotos/": null, "fotos/gato.jpg": "" },
          term: `$ ls
fotos
$ tar -czf respaldo.tar.gz fotos
$ ls`,
          ops: ["respaldo.tar.gz", "fotos  respaldo.tar.gz", "fotos", "gato.jpg  respaldo.tar.gz"], ok: 1, salida: true,
          por: "`tar -czf` crea el paquete `respaldo.tar.gz` y deja la carpeta original en su lugar. No imprime nada: en la terminal, que no haya mensaje suele significar que todo salió bien." },
        { id: "u107l4-3", tipo: "opcion", q: "¿Qué muestra el último comando?",
          archivos: { "tareas/": null, "tareas/lista.txt": "pan\nleche\n" },
          term: `$ ls tareas
lista.txt
$ tar -czf tareas.tar.gz tareas
$ tar -tzf tareas.tar.gz`,
          ops: ["tareas/\ntareas/lista.txt", "tareas\nlista.txt", "lista.txt", "tareas  tareas.tar.gz"], ok: 0, salida: true,
          por: "La `t` lista lo que trae el paquete sin extraer nada: primero la carpeta `tareas/` y después cada archivo con su ruta. Así sabes qué va a aparecer cuando lo extraigas." },
        { id: "u107l4-4", tipo: "arma",
          q: "Empaqueta y comprime la carpeta `musica` en el archivo `musica.tar.gz`.",
          archivos: { "musica/": null, "musica/cancion.mp3": "" },
          fichas: ["tar", "-czf", "musica.tar.gz", "musica", "-xzf", "-tzf"], solucion: "tar -czf musica.tar.gz musica",
          meta: { esArchivo: ["musica.tar.gz"], esDir: ["musica"] },
          por: "Justo después de la `f` va el nombre del paquete que se crea, y al final lo que quieres guardar. Si los inviertes, aquí `tar` falla porque `musica` es una carpeta; si fuera un archivo, lo reemplazaría por el paquete sin preguntar." },
        { id: "u107l4-5", tipo: "hueco",
          q: "Ana borró `fotos` y luego la recuperó del paquete. Completa el comando que usó.",
          archivos: { "fotos/": null, "fotos/gato.jpg": "" },
          term: `$ tar -czf respaldo.tar.gz fotos
$ rm -r fotos
$ tar ___ respaldo.tar.gz
fotos/
fotos/gato.jpg
$ ls
fotos  respaldo.tar.gz`,
          ops: ["-tzf", "-xzf", "-xzvf", "-czf"], ok: 2,
          por: "La carpeta volvió, así que fue una extracción (`x`), y `tar` fue mostrando cada cosa porque llevaba `v`. Con `-tzf` saldría la misma lista, pero `fotos` no habría regresado." },
        { id: "u107l4-6", tipo: "orden",
          q: "Ordena los comandos para que la carpeta `fotos` quede extraída dentro de `copia`.",
          archivos: { "fotos/": null, "fotos/gato.jpg": "", "copia/": null },
          lineas: ["tar -czf fotos.tar.gz fotos", "cd copia", "tar -xzf ../fotos.tar.gz"],
          meta: { esArchivo: ["copia/fotos/gato.jpg"] },
          por: "Primero se crea el paquete. Después entras a `copia`, porque `tar -xzf` extrae en la carpeta donde estás; desde ahí el paquete queda un nivel arriba, en `../`." },
        { id: "u107l4-7", tipo: "terminal",
          q: "Empaqueta la carpeta `tareas` en `tareas.tar.gz` y extrae ese paquete dentro de la carpeta `respaldo`.",
          archivos: { "tareas/": null, "tareas/lista.txt": "pan\nleche\n", "respaldo/": null },
          meta: { contenido: { "respaldo/tareas/lista.txt": "pan\nleche\n" }, esArchivo: ["tareas/lista.txt"], usa: ["tar"], linea: "tar\\s+(-?[a-wyz]*x|(.*\\s)?--(extract|get))" },
          solucion: ["tar -czf tareas.tar.gz tareas", "cd respaldo", "tar -xzf ../tareas.tar.gz"],
          pista: "Crea el paquete, entra a `respaldo` con `cd` y extrae desde ahí: el paquete queda un nivel arriba. A `tar` no se le dice el destino con una palabra al final, como a `cp`.",
          por: "`tar -xzf` extrae en la carpeta donde estás, por eso primero entras a `respaldo`; desde ahí el paquete está un nivel arriba, en `../tareas.tar.gz`. Otra forma, sin moverte: `tar -xzf tareas.tar.gz -C respaldo`." },
      ],
    },
    {
      id: "u107l5", titulo: "Red: ping, curl, wget y ssh",
      objetivo: "Vas a poder comprobar si hay conexión, traer cosas de internet desde la terminal y entender cómo se entra a otra computadora con `ssh`.",
      chuleta: [
        { t: "`ping -c 4 sitio` manda 4 mensajes de prueba y dice si el otro equipo responde y en cuánto tiempo. Si todo va bien, el resumen dice `0% packet loss`. Sin `-c 4` no se detiene solo: lo paras con Ctrl+C.", c: `$ ping -c 4 example.com`, m: `4 packets transmitted, 4 received, 0% packet loss, time 3003ms` },
        { t: "`curl URL` trae lo que hay en una dirección de internet (una URL) y lo muestra en la terminal; `wget URL` lo descarga y lo guarda como archivo. Si falta `curl`: `sudo apt install curl`. Cuidado con `curl URL | bash`: ejecuta lo que baja sin que lo hayas leído.", c: `$ wget https://example.com/datos.csv` },
        { t: "Cada equipo de una red tiene una dirección, su IP, como `192.168.1.50`. `ip a` muestra las tuyas después de la palabra `inet`: la primera, `127.0.0.1`, es la compu hablando consigo misma; la de tu red es la siguiente." },
        { t: "`ssh ana@servidor` abre una terminal en otra computadora: `ana` es tu usuario allá y `servidor` es el nombre o la dirección IP del equipo. La primera vez pregunta si confías en ese equipo (respondes `yes`) y luego pide tu contraseña de allá. Lo que escribas se ejecuta allá; se sale con `exit`.", c: `$ ssh ana@192.168.1.50` },
        { t: "Los servidores casi nunca tienen pantalla ni mouse: se manejan a distancia con `ssh`. Por eso saber usar la terminal importa tanto." },
      ],
      preguntas: [
        { id: "u107l5-1", tipo: "pares", q: "Une cada comando con lo que hace.",
          pares: [["ping", "comprueba si otro equipo responde"],
            ["curl", "muestra una página en la terminal"],
            ["wget", "descarga y guarda un archivo"],
            ["ip a", "muestra tus direcciones de red"],
            ["ssh", "abre una terminal en otro equipo"]],
          por: "`ping` prueba la conexión; `curl` y `wget` traen cosas de internet, uno para mostrarlas y el otro para guardarlas. `ip a` enseña tus direcciones y `ssh` te deja trabajar en otra computadora." },
        { id: "u107l5-2", tipo: "opcion", noCorre: true,
          q: "Un `ping -c 4` a tu servidor termina con `100% packet loss`. ¿Qué significa?",
          ops: ["Los 4 mensajes de prueba llegaron y regresaron sin problema",
            "Ninguno de los 4 mensajes de prueba tuvo respuesta",
            "El servidor ya recibió el 100% de tus archivos",
            "Tu compu perdió 4 archivos durante la prueba"], ok: 1,
          por: "`packet loss` es el porcentaje de mensajes de prueba que se perdieron. Con 100%, el otro equipo no contestó ninguno: puede estar apagado, sin red o tener bloqueado el `ping`." },
        { id: "u107l5-3", tipo: "opcion", noCorre: true, opsCodigo: true,
          q: "Quieres guardar en tu carpeta el archivo `datos.csv` de una página. ¿Qué comando lo descarga y lo guarda?",
          ops: ["curl https://example.com/datos.csv",
            "cp https://example.com/datos.csv .",
            "wget https://example.com/datos.csv",
            "ping -c 4 example.com/datos.csv"], ok: 2,
          por: "`wget` descarga el archivo y lo guarda con su nombre en la carpeta donde estás. `curl` lo mostraría en la terminal sin guardarlo, y `cp` solo copia archivos que ya están en tu compu." },
        { id: "u107l5-4", tipo: "linea", noCorre: true,
          q: "Un tutorial trae estos comandos. Toca el que ejecuta un script de internet sin que lo hayas leído.",
          codigo: `ping -c 4 example.com
wget https://example.com/datos.csv
curl https://example.com/instalar.sh | bash
ip a`,
          ok: 2,
          por: "La tubería le entrega a `bash` lo que `curl` descarga, y `bash` lo ejecuta de inmediato. Hazlo solo con sitios en los que confías; si dudas, descarga el script y léelo antes." },
        { id: "u107l5-5", tipo: "hueco", noCorre: true,
          q: "Los servidores se manejan a distancia. Completa para entrar con el usuario `ana` al equipo `192.168.1.50`.",
          term: `$ ssh ___`,
          ops: ["192.168.1.50@ana", "ana@192.168.1.50", "ana:192.168.1.50", "ana/192.168.1.50"], ok: 1,
          por: "Primero el usuario, luego una arroba y al final el equipo: la misma forma que ves al inicio de cada renglón de tu terminal, `ana@compu`. A partir de ahí, lo que escribas se ejecuta en esa otra computadora." },
        { id: "u107l5-6", tipo: "opcion", noCorre: true,
          q: "Estás dentro de `servidor` por `ssh` y ya terminaste. ¿Cómo regresas a la terminal de tu compu?",
          ops: ["Escribes `cd ~`", "Escribes `q`", "Escribes `exit`", "Presionas Ctrl+C"], ok: 2,
          por: "`exit` cierra la sesión remota y te devuelve a tu compu: el inicio del renglón vuelve a decir `ana@compu`. `cd ~` solo te lleva a tu carpeta personal dentro del servidor." },
        { id: "u107l5-7", tipo: "opcion", noCorre: true,
          q: "Sesión resumida de Ana. ¿Aparecerá `hola.txt` en el último `ls`?",
          muestra: `ana@compu:~$ ssh ana@servidor
ana@servidor:~$ touch hola.txt
ana@servidor:~$ exit
ana@compu:~$ ls`,
          rotulo: "Terminal",
          ops: ["Sí: `ssh` copia a tu compu todo lo que haces allá",
            "Sí: las dos computadoras comparten las mismas carpetas",
            "No: `touch` no funciona dentro de una sesión de `ssh`",
            "No: se creó en `servidor` y ese `ls` corre en `compu`"], ok: 3,
          por: "El inicio de cada renglón (el prompt) dice en qué equipo estás: `touch` se ejecutó en `servidor` y, después de `exit`, el `ls` ya corre en `compu`. Así se administran los servidores, que casi nunca tienen pantalla: todo se hace por `ssh`." },
        { id: "u107l5-8", tipo: "terminal", soloSim: true,
          q: "Averigua la dirección IP de esta compu en su red: muestra sus direcciones y busca la que no es `127.0.0.1`.",
          archivos: {},
          meta: { usa: ["ip"], salidaContiene: "inet 192.168.1.23" },
          solucion: ["ip a"],
          pista: "El comando es `ip` seguido de una `a`. En la respuesta, cada dirección va después de la palabra `inet`.",
          por: "`ip a` lista tus conexiones de red; la dirección de cada una va después de `inet`. `127.0.0.1` es la compu hablando consigo misma; la de tu red es la otra: aquí, `192.168.1.23` (el `/24` que le sigue no es parte de la dirección)." },
      ],
    },
    {
      id: "u107l6", titulo: "Misión: pon a punto el equipo", mision: true,
      objetivo: "Vas a poder dejar lista una compu para trabajar: revisar el espacio, instalar un programa y respaldar una carpeta.",
      chuleta: [
        { t: "Ana va a empezar un proyecto y quiere su compu lista. Espacio: `df -h` muestra los discos y `du -sh carpeta` dice cuánto pesa una carpeta." },
        { t: "Programas: primero se pone al día la lista y después se instala. Los dos comandos llevan `sudo`.", c: `$ sudo apt update
$ sudo apt install nombre` },
        { t: "Respaldo con `tar`: crear (`c`), listar (`t`) y extraer (`x`).", c: `$ tar -czf fotos.tar.gz fotos
$ tar -tzf fotos.tar.gz
$ tar -xzf fotos.tar.gz` },
        { t: "`tar -xzf` extrae en la carpeta donde estás. Para extraer en otra, entra primero con `cd` y da la ruta del paquete, por ejemplo `../fotos.tar.gz`." },
      ],
      preguntas: [
        { id: "u107l6-1", tipo: "terminal", soloSim: true,
          q: "Ana prepara su compu para un proyecto. Primero, muestra el espacio de los discos en tamaños fáciles de leer.",
          archivos: { "notas.txt": "ideas del proyecto\n", "proyecto/": null, "proyecto/plan.txt": "espacio\nprogramas\nrespaldo\n" },
          meta: { usa: ["df"], salidaContiene: "Size" },
          solucion: ["df -h"],
          pista: "El comando es `df`; agrégale la opción que pone los tamaños en K, M y G.",
          por: "`df -h` muestra cada disco con su tamaño, lo ocupado y lo libre. Conviene mirarlo antes de instalar o descargar algo grande." },
        { id: "u107l6-2", tipo: "terminal", soloSim: true,
          q: "Hay espacio de sobra. Pon al día la lista de programas, instala `tree` y úsalo para ver qué hay en `proyecto`.",
          archivos: { "notas.txt": "ideas del proyecto\n", "proyecto/": null, "proyecto/plan.txt": "espacio\nprogramas\nrespaldo\n" },
          meta: { instalado: ["tree"], salidaContiene: "plan.txt", usa: ["tree"] },
          solucion: ["sudo apt update", "sudo apt install tree", "tree proyecto"],
          pista: "Son tres comandos: dos con `sudo apt` (refrescar la lista e instalar) y al final `tree` con el nombre de la carpeta.",
          por: "Primero `update`, para que `apt` conozca las versiones más recientes; después `install`. Desde ese momento `tree` es un comando más y dibuja la carpeta como un árbol." },
        { id: "u107l6-3", tipo: "terminal", soloSim: true,
          q: "Antes de respaldar, Ana quiere saber cuánto pesa `proyecto`. Muestra el total en un tamaño fácil de leer.",
          archivos: { "notas.txt": "ideas del proyecto\n", "proyecto/": null, "proyecto/plan.txt": "espacio\nprogramas\nrespaldo\n" },
          meta: { usa: ["du"], salidaContiene: "8.0K" },
          solucion: ["du -sh proyecto"],
          pista: "El comando es `du` con dos opciones juntas: una para ver solo el total y otra para el tamaño en K, M o G.",
          por: "`du -sh proyecto` suma lo que ocupa la carpeta con todo lo que tiene dentro: `-s` da solo el total y `-h` lo pone en K, M o G. Son `8.0K` porque el disco reparte el espacio en bloques de 4K: uno para la carpeta y otro para el archivo." },
        { id: "u107l6-4", tipo: "terminal",
          q: "Ahora el respaldo: empaqueta `proyecto` en `proyecto.tar.gz` y después lista lo que trae el paquete.",
          archivos: { "notas.txt": "ideas del proyecto\n", "proyecto/": null, "proyecto/plan.txt": "espacio\nprogramas\nrespaldo\n" },
          meta: { esArchivo: ["proyecto.tar.gz"], salidaContiene: "proyecto/plan.txt", usa: ["tar"], linea: "tar\\s+(-?[a-su-z]*t|(.*\\s)?--list)" },
          solucion: ["tar -czf proyecto.tar.gz proyecto", "tar -tzf proyecto.tar.gz"],
          pista: "Son dos comandos `tar`: uno con `c` para crear el paquete y otro con `t` para listar lo que trae.",
          por: "`-czf` crea el paquete y `-tzf` lo revisa sin extraer nada. Listar un respaldo recién hecho confirma que guardó lo que esperabas." },
        { id: "u107l6-5", tipo: "terminal",
          q: "Prueba el respaldo: empaqueta `proyecto` en `proyecto.tar.gz` y extráelo dentro de la carpeta `prueba`.",
          archivos: { "notas.txt": "ideas del proyecto\n", "proyecto/": null, "proyecto/plan.txt": "espacio\nprogramas\nrespaldo\n", "prueba/": null },
          meta: { contenido: { "prueba/proyecto/plan.txt": "espacio\nprogramas\nrespaldo\n" }, esArchivo: ["proyecto/plan.txt"], usa: ["tar"], linea: "tar\\s+(-?[a-wyz]*x|(.*\\s)?--(extract|get))" },
          solucion: ["tar -czf proyecto.tar.gz proyecto", "cd prueba", "tar -xzf ../proyecto.tar.gz"],
          pista: "Crea el paquete, entra a `prueba` con `cd` y extrae desde ahí: el paquete queda un nivel arriba, en `../`. A `tar` no se le dice el destino con una palabra al final, como a `cp`.",
          por: "`tar -xzf` extrae en la carpeta donde estás, por eso entras antes a `prueba`. Un respaldo solo es confiable cuando ya comprobaste que se puede recuperar." },
      ],
    },
  ],
});
