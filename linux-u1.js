// Linux, unidad 1: Primeros pasos.
// Se registra en window.PASO.linux, aparte de las unidades de Python: así una copia vieja de app.js
// (que no sabe mostrar este curso) no la ve si el teléfono quedó a medio actualizar.
window.PASO = window.PASO || { unidades: [] };
(window.PASO.linux = window.PASO.linux || []).push({
  id: "u101", curso: "linux",
  titulo: "Primeros pasos", sub: "Qué es Linux, la terminal y tu primer comando",
  lecciones: [
    {
      id: "u101l1", titulo: "Qué es Linux",
      objetivo: "Vas a poder explicar qué es Linux, dónde se usa y por qué vale la pena aprender la terminal.",
      chuleta: [
        { t: "Linux es un sistema operativo, como Windows o macOS: el programa base que hace funcionar una computadora y todo lo que instalas en ella. Es libre y gratuito." },
        { t: "El kernel (núcleo) es la parte que habla con el hardware: procesador, memoria, disco. Kernel más programas forman una distribución o «distro»: Ubuntu, Debian, Fedora y Linux Mint son sabores del mismo sistema." },
        { t: "Es de código abierto: cualquiera puede leer cómo está hecho, usarlo y mejorarlo." },
        { t: "Está en la mayoría de los servidores de internet, en la nube, en los teléfonos Android, en las Raspberry Pi y en las supercomputadoras." },
        { t: "Se maneja con escritorio gráfico (ventanas y mouse) o con la terminal (comandos escritos). La terminal conviene: muchos servidores no tienen pantalla, un comando se puede repetir y automatizar, lo básico funciona igual en cualquier distro y es lo que usan los tutoriales." },
      ],
      preguntas: [
        { id: "u101l1-1", tipo: "opcion", q: "¿Qué es Linux?",
          ops: ["Un lenguaje de programación, como Python", "Un sistema operativo libre y gratuito", "Una marca de computadoras para servidores", "Un programa para escribir comandos"], ok: 1, noCorre: true,
          por: "Linux es un sistema operativo: el programa base que hace funcionar el equipo y todo lo que instalas en él, igual que Windows o macOS. La diferencia es que es libre y usarlo no cuesta nada." },
        { id: "u101l1-2", tipo: "opcion", q: "¿De qué se encarga el kernel (núcleo) de Linux?",
          ops: ["De conectar los programas con el hardware", "De dibujar las ventanas, menús e íconos", "De leer los comandos que tú le escribes", "De instalar y actualizar los programas"], ok: 0, noCorre: true,
          por: "El kernel es el centro del sistema: reparte el procesador, la memoria y el disco entre los programas. Las ventanas y la terminal son programas aparte que funcionan encima de él." },
        { id: "u101l1-3", tipo: "opcion", q: "Aprendiste con Ubuntu y una amiga te presta su laptop con Fedora. ¿Qué tan distinto es?",
          ops: ["Mucho: son sistemas operativos sin relación entre sí", "Nada: son idénticos y solo cambia el nombre", "Poco: mismo kernel y mismos comandos básicos"], ok: 2, noCorre: true,
          por: "Ubuntu y Fedora son distribuciones (distros): las dos llevan el kernel de Linux y los mismos comandos básicos. Cambian detalles, como el programa con el que se instalan otros programas y las versiones que traen." },
        { id: "u101l1-4", tipo: "pares", q: "Une cada palabra con lo que significa.",
          pares: [["kernel", "núcleo que habla con el hardware"], ["distro", "kernel más programas, lista para usar"], ["código abierto", "cualquiera puede leerlo y mejorarlo"], ["terminal", "ventana donde escribes comandos"]],
          por: "El kernel es el núcleo y, con programas alrededor, forma una distro. Código abierto describe cómo se comparte Linux, y la terminal es la manera de manejarlo con comandos." },
        { id: "u101l1-5", tipo: "opcion", q: "¿Dónde se usa Linux hoy?",
          ops: ["En los iPhone y las Mac, que traen su kernel", "En casi todas las computadoras de casa y oficina", "En servidores de internet, la nube y teléfonos Android", "Solo en equipos viejos que ya no aguantan Windows"], ok: 2, noCorre: true,
          por: "Linux mueve la mayoría de los servidores de internet y de la nube, y su kernel está dentro de los teléfonos Android. Los iPhone y las Mac usan un sistema de Apple, y en las computadoras de casa todavía domina Windows." },
        { id: "u101l1-6", tipo: "opcion", q: "Linux es de código abierto. ¿Qué quiere decir eso?",
          ops: ["Que cualquiera puede entrar a tu equipo sin contraseña", "Que cualquiera puede leer su código, usarlo y mejorarlo", "Que solo funciona mientras hay conexión a internet", "Que viene incompleto y tú terminas de programarlo"], ok: 1, noCorre: true,
          por: "Lo abierto es el código con el que está hecho, no tu equipo: tus archivos siguen protegidos con tu contraseña. Que mucha gente pueda revisar ese código ayuda a encontrar y corregir fallas." },
        { id: "u101l1-7", tipo: "opcion", q: "Linux también tiene escritorio con ventanas. ¿Por qué conviene aprender la terminal?",
          ops: ["Porque el escritorio gráfico de Linux se paga aparte", "Porque sin terminal no se puede abrir ningún programa", "Porque los comandos cambian por completo en cada distro", "Porque muchos servidores solo se manejan con comandos"], ok: 3, noCorre: true,
          por: "Un servidor normalmente no tiene ventanas ni mouse: se trabaja escribiendo comandos. Además, un comando se puede repetir y automatizar, lo básico sirve igual en cualquier distro y es lo que usan casi todos los tutoriales." },
      ],
    },
    {
      id: "u101l2", titulo: "La terminal y el prompt",
      objetivo: "Vas a poder leer el prompt, ejecutar tus primeros comandos y entender lo que responde la terminal.",
      chuleta: [
        { t: "La terminal es la ventana donde escribes; en Ubuntu se abre con Ctrl+Alt+T. Dentro corre el shell, el programa que entiende tus comandos y los ejecuta. El más común se llama `bash`." },
        { t: "El prompt es el texto que la terminal muestra cuando espera tu comando. Se lee `usuaria@equipo:carpeta`: aquí la usuaria es `ana`, el equipo `compu` y la carpeta `~`, que abrevia tu carpeta personal, `/home/ana`. Termina en `$` en una cuenta normal y en `#` si entraste como administrador.", m: "ana@compu:~$" },
        { t: "Escribes el comando y presionas Enter (en el teléfono, la tecla de enviar del teclado); la terminal responde y vuelve a mostrar el prompt. Si todo sale bien, muchas veces no responde nada: el silencio es buena señal. En los ejemplos, el renglón con `$` es lo que tú escribes (el `$` no se teclea) y lo demás es la respuesta.", c: `$ whoami
ana
$ echo Hola
Hola
$ pwd
/home/ana` },
        { t: "`whoami`: tu nombre de usuario. `echo`: repite el texto que le das. `pwd`: la carpeta donde estás (en Linux, a las carpetas también se les llama directorios). `clear`: limpia la pantalla." },
        { t: "Mayúsculas y minúsculas son distintas: `whoami` existe, `Whoami` no. `command not found` significa que no hay ningún comando con ese nombre. En Ubuntu el aviso puede ser más largo y hasta proponer instalar algo: antes revisa cómo lo escribiste.", m: `bash: Whoami: command not found` },
      ],
      preguntas: [
        { id: "u101l2-1", tipo: "opcion", q: "Escribes un comando y presionas Enter. ¿Qué programa lo lee y entiende qué quieres hacer?",
          ops: ["La terminal: la ventana donde escribes", "El shell: un programa como `bash`", "El prompt: el texto antes del cursor", "El kernel: el núcleo del sistema"], ok: 1, noCorre: true,
          por: "La terminal es solo la ventana. Dentro corre el shell, que lee lo que escribes, lo entiende y lo ejecuta, pidiéndole al kernel lo que haga falta; el shell más común en Linux es `bash`." },
        { id: "u101l2-2", tipo: "pares", q: "Une cada parte del prompt con lo que indica. El de Ana es `ana@compu:~$`.",
          pares: [["ana", "nombre de la usuaria"], ["compu", "nombre del equipo"], ["~", "carpeta actual: tu carpeta personal"], ["$", "final del prompt: usuaria normal"], ["#", "final del prompt: administrador"]],
          por: "El prompt se lee `usuaria@equipo:carpeta` y termina en `$` para una usuaria normal. Si termina en `#` estás como administrador y un comando puede cambiar todo el sistema: ahí se escribe con más cuidado." },
        { id: "u101l2-3", tipo: "opcion", q: "Escribes un comando, presionas Enter y solo vuelve a aparecer el prompt, sin ningún mensaje. ¿Qué pasó?",
          ops: ["Lo más probable es que haya salido bien", "El comando no existe en este equipo", "La terminal se trabó y hay que cerrarla", "Faltó presionar Enter una segunda vez"], ok: 0, noCorre: true,
          por: "En Linux el silencio es buena señal: muchos comandos no responden nada cuando terminan bien. Si algo falla, la terminal te lo dice con un mensaje de error." },
        { id: "u101l2-4", tipo: "opcion", q: "¿Qué muestra el último comando?",
          archivos: {},
          term: `~$ whoami
ana
~$ echo Hola
Hola
~$ pwd`,
          ops: ["~", "ana", "/home/ana", "ana@compu"], ok: 2, salida: true,
          por: "`pwd` («print working directory») imprime la ruta completa de la carpeta donde estás. El prompt la abrevia: `~` es la forma corta de escribir tu carpeta personal, `/home/ana`." },
        { id: "u101l2-5", tipo: "hueco", q: "Completa para que la terminal responda `Hola Ana`.",
          archivos: {},
          term: `$ ___ Hola Ana
Hola Ana`,
          ops: ["print", "Echo", "echo", "pwd"], ok: 2,
          por: "`echo` repite en pantalla el texto que le des. `print` es la forma de Python; en la terminal se usa `echo`, y con mayúscula (`Echo`) ya sería otro nombre." },
        { id: "u101l2-6", tipo: "opcion", q: "Ana quería ver su nombre de usuario. ¿Por qué le salió este mensaje?",
          archivos: {},
          term: `$ Whoami
bash: Whoami: command not found`,
          ops: ["Porque `whoami` no viene instalado en su equipo", "Porque escribió el comando con mayúscula", "Porque no tiene permiso para usar ese comando", "Porque le faltó escribir su nombre después"], ok: 1,
          por: "Linux distingue mayúsculas de minúsculas: `whoami` existe, `Whoami` no. `command not found` significa que no hay un comando con ese nombre; el mensaje empieza con `bash:` porque quien te contesta es el shell." },
        { id: "u101l2-7", tipo: "terminal", q: "Ahora tú: escribe el comando que muestra tu nombre de usuario.",
          archivos: {},
          meta: { salida: "ana", usa: ["whoami"] },
          solucion: ["whoami"],
          pista: "Es la pregunta «¿quién soy?» en inglés, todo junto y en minúsculas.",
          por: "`whoami` viene de «who am I?» (¿quién soy?) y responde con el nombre de usuario de la sesión: `ana`. Va todo en minúsculas." },
      ],
    },
    {
      id: "u101l3", titulo: "Anatomía de un comando",
      objetivo: "Vas a poder distinguir el comando, sus opciones y sus argumentos, y escribirlos bien separados.",
      chuleta: [
        { t: "Un comando se arma con hasta tres partes separadas por espacios: el comando (qué hacer), las opciones (cómo hacerlo) y los argumentos (sobre qué). Aquí `ls` lista lo que hay, `-l` pide los detalles y `fotos` dice de qué carpeta.", c: `$ ls -l fotos` },
        { t: "Las opciones cortas llevan un guion y una letra. `ls -a` incluye lo oculto: los nombres que empiezan con punto (`.` y `..` son la propia carpeta y la que la contiene). Se pueden juntar: `-la` es lo mismo que `-l -a`.", c: `$ ls
fotos  notas.txt
$ ls -a
.  ..  .bashrc  fotos  notas.txt` },
        { t: "Las opciones largas llevan dos guiones y una palabra: `ls --all` hace lo mismo que `ls -a`." },
        { t: "Los espacios separan las partes. Sin el espacio, bash busca un comando que se llame `ls-l`, y no existe.", m: `bash: ls-l: command not found` },
        { t: "Un comando puede recibir varios argumentos: `mkdir` («make directory») crea una carpeta por cada nombre y `echo` imprime todas las palabras.", c: `$ mkdir musica videos
$ echo uno dos
uno dos` },
      ],
      preguntas: [
        { id: "u101l3-1", tipo: "pares", q: "Une cada parte de `ls -l --all fotos` con lo que es.",
          pares: [["ls", "el comando: qué hacer"], ["-l", "opción corta: un guion y una letra"], ["--all", "opción larga: dos guiones y palabra"], ["fotos", "el argumento: sobre qué trabajar"]],
          por: "Primero va el comando; después, lo habitual es poner las opciones, que cambian cómo trabaja, y al final el argumento, que dice sobre qué. Las opciones se reconocen por el guion: uno si son de una letra, dos si son una palabra." },
        { id: "u101l3-2", tipo: "opcion", q: "En un tutorial ves `ls -la`. ¿Cómo se lee?",
          ops: ["`ls` con una sola opción llamada `la`", "`ls` con dos opciones juntas: `-l` y `-a`", "`ls` con la opción `-l` y el argumento `a`", "`ls` con un argumento: la carpeta `-la`"], ok: 1, noCorre: true,
          por: "Las opciones de una letra se pueden juntar detrás de un solo guion: `-la` es lo mismo que `-l -a`. Así `ls` da la lista con detalles y además incluye lo oculto." },
        { id: "u101l3-3", tipo: "opcion", q: "¿Qué muestra el último comando?",
          archivos: {},
          term: `$ mkdir fotos musica videos
$ ls`,
          ops: ["fotos", "'fotos musica videos'", "videos", "fotos  musica  videos"], ok: 3, salida: true,
          por: "Los espacios separan los argumentos: `mkdir` recibe tres nombres y crea tres carpetas, no una sola con espacios en el nombre. No respondió nada porque salió bien, y `ls` lo confirma." },
        { id: "u101l3-4", tipo: "linea", q: "Uno de estos comandos está mal escrito. Toca el que da error.",
          archivos: { "fotos/": null, "notas.txt": "pan\nleche\n" },
          codigo: `ls -a
ls -l fotos
ls-l fotos
ls -la`,
          ok: 2, falla: true,
          por: "Sin el espacio, bash lee `ls-l` como el nombre de un solo comando, y ese no existe: `bash: ls-l: command not found`. El espacio es lo que separa el comando de sus opciones." },
        { id: "u101l3-5", tipo: "hueco", q: "Completa para que `ls` muestre también los archivos ocultos.",
          archivos: { ".bashrc": "# configuracion de bash\n", "fotos/": null, "notas.txt": "pan\nleche\n" },
          term: `$ ls
fotos  notas.txt
$ ls ___
.  ..  .bashrc  fotos  notas.txt`,
          ops: ["a", "-l", "all", "-a"], ok: 3,
          por: "`-a` (de «all», todo) incluye lo oculto: los nombres que empiezan con punto, como `.bashrc`, además de `.` y `..`, que son la propia carpeta y la que la contiene. Sin el guion, `ls` buscaría un archivo llamado `a`." },
        { id: "u101l3-6", tipo: "arma", q: "Arma el comando que crea las carpetas `musica` y `videos` de una sola vez.",
          archivos: { "fotos/": null },
          fichas: ["videos", "y", "mkdir", "echo", "musica"], solucion: "mkdir musica videos",
          meta: { esDir: ["musica", "videos"], noExiste: ["y", "echo"] },
          por: "`mkdir` crea una carpeta por cada argumento, y los argumentos se separan solo con espacios. Con la `y` en medio habrías creado tres carpetas: `musica`, `y` y `videos`." },
        { id: "u101l3-7", tipo: "terminal", q: "Muestra todo lo que hay en la carpeta `fotos`, incluido lo oculto.",
          archivos: { "fotos/": null, "fotos/.oculta.jpg": "", "fotos/sol.jpg": "", "notas.txt": "pan\nleche\n" },
          meta: { salidaContiene: ".oculta.jpg", usa: ["ls"] },
          solucion: ["ls -a fotos"],
          pista: "Son tres partes separadas por espacios: el comando que lista, la opción de una letra para lo oculto y el nombre de la carpeta.",
          por: "El orden habitual es comando, opción y argumento: `ls` lista, `-a` pide incluir lo oculto y `fotos` dice de qué carpeta. Sin el guion, `a` sería otro argumento: algo llamado `a` que `ls` no encontraría." },
      ],
    },
    {
      id: "u101l4", titulo: "Pedir ayuda y atajos",
      objetivo: "Vas a poder consultar la ayuda de un comando y usar los atajos que ahorran tiempo y errores.",
      chuleta: [
        { t: "`man ls` abre el manual de `ls`: la barra espaciadora avanza, `/texto` busca y la tecla `q` sale. `ls --help` da un resumen más corto. Consultarlos es lo normal: nadie se sabe todas las opciones.", c: `$ man ls
$ ls --help` },
        { t: "Tab autocompleta: escribes el principio de un nombre y Tab pone el resto. Si varios nombres empiezan igual, completa hasta donde coinciden; con Tab dos veces ves las opciones." },
        { t: "La flecha arriba trae de vuelta los comandos anteriores, y `history` los lista numerados.", c: `$ history
    1  whoami
    2  pwd
    3  history` },
        { t: "Ctrl+C cancela lo que esté corriendo y te devuelve el prompt; también si la terminal se queda en `>` porque dejaste una comilla sin cerrar. `clear` o Ctrl+L limpian la pantalla; no borran ningún archivo." },
        { t: "Para cerrar la terminal al terminar, escribe `exit`. En el teléfono no hay teclas Tab, flechas ni Ctrl: la terminal de práctica las trae en su barra de abajo como `Tab`, `↑` y `^C` (así se escribe Ctrl+C: el signo `^` quiere decir Ctrl). En una computadora puedes usar las de tu teclado." },
      ],
      preguntas: [
        { id: "u101l4-1", tipo: "opcion", q: "No recuerdas qué opción de `ls` muestra los archivos ocultos. ¿Qué conviene hacer?",
          ops: ["Probar letras al azar hasta atinarle", "Consultarlo con `man ls` o `ls --help`", "Pegar un comando de internet sin entenderlo", "Memorizar todas las opciones primero"], ok: 1, noCorre: true,
          por: "Nadie se sabe todas las opciones: hasta quienes llevan años en Linux consultan `man` y `--help`. Probar al azar o pegar comandos que no entiendes es mal hábito, porque con otros comandos puedes borrar cosas sin querer." },
        { id: "u101l4-2", tipo: "opcion", q: "Abriste `man ls` y ya encontraste lo que buscabas. ¿Cómo regresas al prompt?",
          ops: ["Con la tecla Esc", "Escribiendo `exit`", "Con la barra espaciadora", "Con la tecla `q`"], ok: 3, noCorre: true,
          por: "El manual se abre en un lector de páginas que no se cierra solo: la tecla `q` (de «quit», salir) lo cierra y te devuelve al prompt. La barra espaciadora solo avanza una pantalla." },
        { id: "u101l4-3", tipo: "hueco", q: "Completa para ver el resumen de ayuda de `mkdir` sin abrir el manual.",
          term: `$ mkdir ___`,
          ops: ["help", "-help", "--help", "--ayuda"], ok: 2, noCorre: true,
          por: "`--help` es una opción larga: una palabra con dos guiones, y casi todos los comandos la aceptan. Sin guiones sería un argumento: `mkdir help` crearía una carpeta llamada `help`." },
        { id: "u101l4-4", tipo: "pares", q: "Une cada tecla o comando con lo que hace.",
          pares: [["Tab", "completa el nombre que empezaste"], ["Flecha arriba", "trae de vuelta el comando anterior"], ["Ctrl+C", "cancela lo que está corriendo"], ["Ctrl+L", "limpia la pantalla, igual que clear"], ["history", "lista numerada de tus comandos"]],
          por: "Tab y la flecha arriba ahorran teclear y evitan errores de dedo; `history` te recuerda lo que hiciste. Ctrl+C detiene un comando que no termina y Ctrl+L despeja la pantalla sin borrar ningún archivo." },
        { id: "u101l4-5", tipo: "opcion", q: "En tu carpeta solo hay un archivo, `notas.txt`. Escribes `ls not` y presionas Tab. ¿Qué pasa?",
          ops: ["Se ejecuta `ls not` y marca error", "Se borra lo que llevabas escrito", "Se completa el nombre: `ls notas.txt`", "Se abre el manual del comando `ls`"], ok: 2, noCorre: true,
          por: "Tab autocompleta: como solo un nombre empieza con `not`, la terminal escribe el resto. Además de ahorrar teclas evita errores de dedo, porque el nombre queda tal como existe." },
        { id: "u101l4-6", tipo: "opcion", q: "Un comando se quedó trabajando y no te devuelve el prompt. ¿Cómo lo cancelas?",
          ops: ["Con Ctrl+C", "Con Ctrl+L", "Con la tecla Tab", "Con la tecla `q`"], ok: 0, noCorre: true,
          por: "Ctrl+C interrumpe el programa que está corriendo y te devuelve el prompt. Ojo: en la terminal no sirve para copiar texto, como en otros programas." },
        { id: "u101l4-7", tipo: "terminal", q: "Abre el manual de `ls`. Échale un vistazo y sal para volver al prompt.",
          archivos: {},
          meta: { usa: ["man"], exito: true, linea: "\\bman\\s+ls\\b" },
          solucion: ["man ls"],
          pista: "Escribe `man` y, después de un espacio, el comando que quieres consultar. Para salir del manual, la tecla `q`.",
          por: "`man ls` abre el manual en un lector de páginas que no se cierra solo: sales con `q`. En un Linux real el manual es más largo y casi siempre está en inglés." },
      ],
    },
    {
      id: "u101l5", titulo: "Misión: tu primera sesión", mision: true,
      objetivo: "Vas a poder orientarte en una terminal recién abierta usando solo lo que aprendiste en esta unidad.",
      chuleta: [
        { t: "Al entrar a una terminal, oriéntate con tres preguntas: quién soy (`whoami`), dónde estoy (`pwd`) y qué hay aquí (`ls`).", c: `$ whoami
ana
$ pwd
/home/ana` },
        { t: "`ls -a` incluye lo oculto y `ls -l` da detalles. `echo` escribe el texto que le des." },
        { t: "`history` repasa lo que has escrito y `clear` limpia la pantalla." },
        { t: "Si aparece `command not found`, revisa mayúsculas, letras y espacios antes de intentarlo otra vez." },
      ],
      preguntas: [
        { id: "u101l5-1", tipo: "terminal", q: "Ana abre la terminal por primera vez. Comprueba con qué nombre de usuario entró.",
          archivos: { ".bashrc": "# configuracion de bash\n", "fotos/": null, "musica/": null },
          meta: { salida: "ana", usa: ["whoami"] },
          solucion: ["whoami"],
          pista: "Es la pregunta «¿quién soy?» en inglés, sin espacios.",
          por: "`whoami` responde con el nombre de usuario de la sesión. Es buena costumbre comprobarlo al entrar a un equipo, sobre todo si tienes más de una cuenta." },
        { id: "u101l5-2", tipo: "terminal", q: "Ahora Ana quiere saber dónde está. Muestra la ruta completa de la carpeta actual.",
          archivos: { ".bashrc": "# configuracion de bash\n", "fotos/": null, "musica/": null },
          meta: { salida: "/home/ana", usa: ["pwd"] },
          solucion: ["pwd"],
          pista: "El comando son las iniciales de «print working directory».",
          por: "`pwd` imprime la ruta completa de la carpeta donde estás. Al abrir la terminal empiezas en tu carpeta personal, `/home/ana`, la misma que el prompt abrevia como `~`." },
        { id: "u101l5-3", tipo: "terminal", q: "Ana mira qué hay en su carpeta. Muestra todo el contenido, incluidos los archivos ocultos.",
          archivos: { ".bashrc": "# configuracion de bash\n", "fotos/": null, "musica/": null },
          meta: { salidaContiene: ".bashrc", usa: ["ls"] },
          solucion: ["ls -a"],
          pista: "Es `ls` con una opción de una letra: la inicial de «all» (todo).",
          por: "`ls -a` lista también lo oculto, como `.bashrc`, el archivo de configuración de bash. Los nombres que empiezan con punto no aparecen con `ls` a secas." },
        { id: "u101l5-4", tipo: "terminal", q: "Ana quiere dejar un saludo. Haz que la terminal escriba `Hola Linux`.",
          archivos: { ".bashrc": "# configuracion de bash\n", "fotos/": null, "musica/": null },
          meta: { salida: "Hola Linux", usa: ["echo"] },
          solucion: ["echo Hola Linux"],
          pista: "Usa el comando que repite el texto que le das, y respeta las mayúsculas.",
          por: "`echo` imprime sus argumentos separados por un espacio: sin comillas recibe dos, `Hola` y `Linux`; con comillas, uno solo, y en pantalla se ve igual. Más adelante servirá para escribir texto dentro de archivos." },
        { id: "u101l5-5", tipo: "terminal", q: "Antes de irse, Ana revisa su historial. Ejecuta `pwd` otra vez y luego muestra la lista numerada de comandos.",
          archivos: { ".bashrc": "# configuracion de bash\n", "fotos/": null, "musica/": null },
          meta: { salidaContiene: "pwd", usa: ["history"], hizo: ["pwd"] },
          solucion: ["pwd", "history"],
          pista: "Primero `pwd`. Después, la palabra «historial» en inglés.",
          por: "`history` lista lo que has escrito, cada comando con su número: aquí, `pwd` y el propio `history`. En tu equipo también recuerda lo de días anteriores: si olvidas cómo hiciste algo, ahí está el comando exacto." },
      ],
    },
  ],
});
