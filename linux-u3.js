// Linux, unidad 3: Crear, copiar, mover y borrar.
// Se registra en window.PASO.linux, aparte de las unidades de Python: así una copia vieja de app.js
// (que no sabe mostrar este curso) no la ve si el teléfono quedó a medio actualizar.
window.PASO = window.PASO || { unidades: [] };
(window.PASO.linux = window.PASO.linux || []).push({
  id: "u103", curso: "linux",
  titulo: "Crear, copiar, mover y borrar", sub: "mkdir, touch, cp, mv, rm y los comodines",
  lecciones: [
    {
      id: "u103l1", titulo: "mkdir y touch: crear",
      objetivo: "Vas a poder crear carpetas con `mkdir` y archivos vacíos con `touch`, justo en el lugar que quieras.",
      chuleta: [
        { t: "`mkdir fotos` crea la carpeta `fotos`. Acepta varios nombres a la vez, y también rutas: `mkdir fotos/viajes` crea `viajes` dentro de `fotos`.", c: `$ mkdir fotos musica
$ mkdir fotos/viajes
$ ls fotos
viajes` },
        { t: "`mkdir` solo crea la última carpeta de la ruta: si falta alguna de las anteriores, falla. Con `-p` crea también las que falten: `mkdir -p a/b`.", m: `mkdir: cannot create directory ‘a/b’: No such file or directory` },
        { t: "`touch notas.txt` crea un archivo vacío, listo para llenarlo después. Si el archivo ya existe, no lo borra ni lo cambia: solo actualiza su fecha." },
        { t: "Si ya existe algo con ese nombre, `mkdir` avisa y no toca nada.", m: `mkdir: cannot create directory ‘fotos’: File exists` },
        { t: "Ni `mkdir` ni `touch` responden nada cuando salen bien. Comprueba el resultado con `ls`." },
      ],
      preguntas: [
        { id: "u103l1-1", tipo: "opcion", q: "Ana escribe estos dos comandos y la terminal no responde nada. ¿Qué pasó?",
          archivos: {},
          term: `$ mkdir fotos
$ touch notas.txt`,
          ops: ["Creó la carpeta `fotos` y el archivo `notas.txt`", "Creó dos carpetas vacías: `fotos` y `notas.txt`", "Creó el archivo `fotos` y la carpeta `notas.txt`", "Nada: si la terminal no responde, es que fallaron"], ok: 0, espera: "",
          por: "`mkdir` crea carpetas y `touch` crea archivos vacíos. Ninguno responde cuando sale bien: en la terminal, el silencio es buena señal." },
        { id: "u103l1-2", tipo: "opcion", q: "Ya existe la carpeta `fotos`, vacía. ¿Qué muestra el último comando?",
          archivos: { "fotos/": null },
          term: `$ mkdir fotos/playa fotos/viajes
$ touch fotos/gato.jpg
$ ls fotos`,
          ops: ["gato.jpg", "playa  viajes", "fotos  gato.jpg  playa  viajes", "gato.jpg  playa  viajes"], ok: 3, salida: true,
          por: "`mkdir` acepta varios nombres, y la ruta dice dónde crear: las dos carpetas y `gato.jpg` quedan dentro de `fotos`. `ls fotos` muestra los tres nombres en orden alfabético." },
        { id: "u103l1-3", tipo: "opcion", q: "La carpeta de Ana está vacía. ¿Qué pasa con este comando?",
          archivos: {},
          term: `$ mkdir viajes/playa`,
          ops: ["Crea `viajes` y, dentro de ella, `playa`", "Crea una sola carpeta llamada `viajes/playa`", "Da error: todavía no existe `viajes`", "Crea `playa` aquí y se olvida de `viajes`"], ok: 2,
          espera: "mkdir: cannot create directory ‘viajes/playa’: No such file or directory",
          por: "`mkdir` solo crea la última carpeta de la ruta, y aquí falta `viajes`: por eso responde `No such file or directory`. Con `mkdir -p viajes/playa` crea también la que falta." },
        { id: "u103l1-4", tipo: "hueco", q: "Completa para que después el `cd` pueda entrar.",
          archivos: {},
          term: `~$ ___ proyectos
~$ cd proyectos
~/proyectos$ pwd
/home/ana/proyectos`,
          ops: ["touch", "mkdir", "ls", "cd"], ok: 1,
          por: "Con `cd` solo se entra a carpetas, y las carpetas se crean con `mkdir`. `touch` crearía un archivo llamado `proyectos`, y `cd` respondería `Not a directory`." },
        { id: "u103l1-5", tipo: "linea", q: "Ya existen la carpeta `fotos` y el archivo `notas.txt`. Toca el comando que da error.",
          archivos: { "fotos/": null, "notas.txt": "pan\nleche\n" },
          codigo: `touch notas.txt
mkdir musica
mkdir fotos
touch fotos/gato.jpg`,
          ok: 2, falla: true,
          por: "`fotos` ya existe, así que `mkdir` responde `File exists` y no cambia nada. En cambio, `touch` sobre un archivo que ya existe no es un error: no lo borra, solo le actualiza la fecha." },
        { id: "u103l1-6", tipo: "arma", q: "Aquí no hay nada todavía. Crea de una sola vez la ruta de carpetas `viajes/2024/playa`.",
          archivos: {},
          fichas: ["viajes/2024/playa", "touch", "mkdir", "cd", "-p"], solucion: "mkdir -p viajes/2024/playa",
          meta: { esDir: ["viajes/2024/playa"], noExiste: ["touch", "cd"] },
          por: "Con `-p`, `mkdir` crea también las carpetas intermedias `viajes` y `2024`. Sin `-p` fallaría, porque ninguna de las dos existe todavía." },
        { id: "u103l1-7", tipo: "terminal", q: "Crea la carpeta `recetas`, dentro de ella la carpeta `postres` y, en `postres`, el archivo vacío `flan.txt`.",
          archivos: {},
          meta: { esDir: ["recetas/postres"], esArchivo: ["recetas/postres/flan.txt"] },
          solucion: ["mkdir -p recetas/postres", "touch recetas/postres/flan.txt"],
          pista: "Las dos carpetas salen con un solo `mkdir` y la opción `-p`. Para el archivo, la ruta que le des a `touch` debe pasar por las dos carpetas.",
          por: "`mkdir -p` crea `recetas` y `postres` de una vez, y `touch` con la ruta `recetas/postres/flan.txt` pone el archivo vacío justo ahí." },
      ],
    },
    {
      id: "u103l2", titulo: "cp y mv: copiar, mover y renombrar",
      objetivo: "Vas a poder copiar con `cp`, y mover o renombrar con `mv`, sabiendo dónde queda cada cosa.",
      chuleta: [
        { t: "`cp origen destino` (de «copy», copiar) copia: el original se queda en su lugar.", c: `$ cp notas.txt copia.txt
$ ls
copia.txt  notas.txt` },
        { t: "`mv origen destino` (de «move», mover) mueve: el original ya no está. Si el destino es un nombre nuevo, `mv` cambia el nombre: así se renombra.", c: `$ mv copia.txt lista.txt
$ ls
lista.txt  notas.txt` },
        { t: "Si el destino es una carpeta que ya existe, el archivo cae dentro con el mismo nombre; vale para `cp` y para `mv`. Si la carpeta no existe, el destino se toma como nombre nuevo: créala antes.", c: `$ mkdir respaldo
$ cp notas.txt respaldo
$ ls respaldo
notas.txt` },
        { t: "Para copiar una carpeta con todo lo que tiene hace falta `-r`: `cp -r fotos respaldo`. Si `respaldo` ya existe, la copia cae dentro (`respaldo/fotos`); si no, la copia se llama `respaldo`. `mv` mueve carpetas sin necesitar `-r`; `cp`, en cambio, sin `-r` se salta la carpeta y avisa:", m: `cp: -r not specified; omitting directory 'fotos'` },
        { t: "Cuidado: `cp` y `mv` sobrescriben el destino sin avisar. Si ya había un archivo con ese nombre, su contenido se pierde. Mira con `ls` antes, o agrega `-i` (`cp -i`, `mv -i`) para que pregunten primero." },
      ],
      preguntas: [
        { id: "u103l2-1", tipo: "opcion", q: "En la carpeta solo está `notas.txt`. ¿Qué muestra el último comando?",
          archivos: { "notas.txt": "hola\n" },
          term: `$ cp notas.txt copia.txt
$ mv notas.txt lista.txt
$ ls`,
          ops: ["copia.txt  lista.txt  notas.txt", "copia.txt  lista.txt", "copia.txt  notas.txt", "lista.txt  notas.txt"], ok: 1, salida: true,
          por: "`cp` crea `copia.txt` y deja el original en su lugar. Después `mv` le cambia el nombre al original: `notas.txt` ya no aparece porque ahora se llama `lista.txt`." },
        { id: "u103l2-2", tipo: "opcion", q: "`fotos` es una carpeta con una foto dentro. ¿Qué pasa con este comando?",
          archivos: { "fotos/": null, "fotos/gato.jpg": "" },
          term: `$ cp fotos respaldo`,
          ops: ["Copia `fotos` con su foto y la llama `respaldo`", "Copia la carpeta, pero vacía: sin la foto", "Mueve la carpeta `fotos`: ahora se llama `respaldo`", "No copia nada: para carpetas hace falta `-r`"], ok: 3,
          espera: "cp: -r not specified; omitting directory 'fotos'",
          por: "Sin `-r`, `cp` se salta las carpetas y avisa con `omitting directory` (omitiendo la carpeta). `cp -r fotos respaldo` sí copia la carpeta con todo lo que tiene." },
        { id: "u103l2-3", tipo: "opcion", q: "Ya existía un `informe.txt` con texto. ¿Qué pasó con ese texto?",
          archivos: { "borrador.txt": "version nueva\n", "informe.txt": "version vieja\n" },
          term: `$ ls
borrador.txt  informe.txt
$ mv borrador.txt informe.txt
$ ls
informe.txt`,
          ops: ["Se perdió: `mv` lo reemplazó sin avisar", "Sigue ahí: `mv` no toca lo que ya existe", "Se juntó con el texto de `borrador.txt`", "Se guardó aparte, en una copia de respaldo"], ok: 0,
          por: "`mv` y `cp` sobrescriben el destino sin preguntar: lo que tenía `informe.txt` se perdió. Antes de mover o copiar, mira con `ls` si ese nombre ya está ocupado." },
        { id: "u103l2-4", tipo: "hueco", q: "Completa para que la copia quede dentro de `respaldo` y se llame `lunes.txt`.",
          archivos: { "notas.txt": "hola\n", "respaldo/": null },
          term: `$ cp notas.txt ___
$ ls respaldo
lunes.txt`,
          ops: ["respaldo", "lunes.txt", "respaldo/lunes.txt", "lunes.txt/respaldo"], ok: 2,
          por: "El destino puede ser una ruta: primero la carpeta y, después, el nombre nuevo. Con solo `respaldo`, la copia conservaría el nombre `notas.txt`; al revés, `cp` buscaría una carpeta llamada `lunes.txt`." },
        { id: "u103l2-5", tipo: "orden", q: "Ordena: guardar una copia de `notas.txt` en la carpeta nueva `respaldo` y, al final, renombrar el original.",
          archivos: { "notas.txt": "hola\n" },
          lineas: ["mkdir respaldo", "cp notas.txt respaldo", "mv notas.txt lista.txt"],
          meta: { noExiste: ["notas.txt"], contenido: { "respaldo/notas.txt": "hola\n", "lista.txt": "hola\n" } },
          por: "La carpeta debe existir antes de copiar: si no, `cp` crearía un archivo llamado `respaldo`. Y se copia antes de renombrar, porque después `notas.txt` ya no existe." },
        { id: "u103l2-6", tipo: "arma", q: "Copia la carpeta `fotos`, con todo lo que tiene, a una carpeta nueva llamada `respaldo`.",
          archivos: { "fotos/": null, "fotos/gato.jpg": "", "fotos/perro.jpg": "" },
          fichas: ["respaldo", "mv", "-r", "cp", "fotos"], solucion: "cp -r fotos respaldo",
          meta: { existe: ["fotos/gato.jpg", "fotos/perro.jpg", "respaldo/gato.jpg", "respaldo/perro.jpg"] },
          por: "Para copiar una carpeta con su contenido hace falta `-r`; sin esa opción, `cp` se la salta. `mv` la habría movido: `fotos` ya no estaría en su lugar." },
        { id: "u103l2-7", tipo: "terminal", q: "Copia `borrador.txt` con el nombre `final.txt` y después mueve `borrador.txt` a la carpeta `viejos`.",
          archivos: { "borrador.txt": "Mi tarea\n", "viejos/": null },
          meta: { noExiste: ["borrador.txt"], contenido: { "final.txt": "Mi tarea\n", "viejos/borrador.txt": "Mi tarea\n" } },
          solucion: ["cp borrador.txt final.txt", "mv borrador.txt viejos/"],
          pista: "La copia se hace con `cp` y un nombre nuevo. Para mover, el destino de `mv` es la carpeta.",
          por: "`cp` con un nombre nuevo crea la copia, y `mv` con una carpeta que ya existe mete ahí el archivo. La barra final de `viejos/` es opcional, pero protege: si la carpeta no existiera, `mv` daría error en vez de renombrar el archivo." },
      ],
    },
    {
      id: "u103l3", titulo: "rm y rmdir: borrar con cuidado",
      objetivo: "Vas a poder borrar archivos y carpetas, y revisar antes de hacerlo para no perder nada.",
      chuleta: [
        { t: "En la terminal no hay papelera: lo que borras con `rm` no se puede recuperar, salvo que tengas una copia. Antes de borrar, mira con `ls` qué vas a borrar." },
        { t: "`rm notas.txt` (de «remove», quitar) borra un archivo. Para una carpeta con todo lo que tiene dentro: `rm -r fotos`. La `-r` es de «recursive»: la carpeta y todo lo que hay adentro, igual que en `cp -r`. Sin `-r`, `rm` se niega:", m: `rm: cannot remove 'fotos': Is a directory` },
        { t: "`rmdir fotos` solo borra carpetas vacías. Si la carpeta tiene algo, se niega: es la forma prudente de borrar una carpeta.", m: `rmdir: failed to remove 'fotos': Directory not empty` },
        { t: "`rm -i` pregunta antes de borrar cada cosa: contestas `y` (sí) o `n` (no).", c: `$ rm -i notas.txt
rm: remove regular file 'notas.txt'? n` },
        { t: "Nunca ejecutes un `rm -rf` que no entiendes: `-r` borra carpetas completas y `-f` (de «force», a la fuerza) hace que no pregunte ni avise." },
      ],
      preguntas: [
        { id: "u103l3-1", tipo: "opcion", q: "Borraste `tesis.txt` con `rm` y te arrepientes. ¿Cómo lo recuperas?",
          ops: ["Lo sacas de la papelera, como en el escritorio", "Lo buscas con `ls -a`: solo quedó oculto", "No se puede: `rm` borra de verdad, sin papelera", "Cierras la terminal sin guardar los cambios"], ok: 2, noCorre: true,
          por: "En la terminal no hay papelera ni deshacer: lo que borra `rm` ya no vuelve, salvo que tengas una copia. Por eso conviene mirar con `ls` antes de borrar, o usar `rm -i`, que pregunta primero." },
        { id: "u103l3-2", tipo: "opcion", q: "Ana iba a borrar `notas.txt`, pero usó `-i`. Fíjate en lo que contestó: ¿qué muestra el último comando?",
          term: `$ ls
notas.txt  viejo.txt
$ rm -i notas.txt
rm: remove regular file 'notas.txt'? n
$ ls`,
          ops: ["notas.txt  viejo.txt", "viejo.txt", "notas.txt"], ok: 0, salida: true, noCorre: true,
          por: "`rm -i` pregunta antes de borrar cada cosa y espera tu respuesta: con `n` (no) el archivo se queda y con `y` (sí) lo borra. `cp -i` y `mv -i` preguntan igual antes de sobrescribir." },
        { id: "u103l3-3", tipo: "linea", q: "Están `notas.txt`, `vacia` (carpeta sin nada) y `fotos` (con una foto). Toca el comando que da error.",
          archivos: { "fotos/": null, "fotos/gato.jpg": "", "notas.txt": "hola\n", "vacia/": null },
          codigo: `rm notas.txt
rmdir fotos
rmdir vacia
rm -r fotos`,
          ok: 1, falla: true,
          por: "`rmdir` solo borra carpetas vacías: con `vacia` funciona, pero `fotos` tiene una foto y responde `Directory not empty`. Para borrarla con todo se usa `rm -r fotos`." },
        { id: "u103l3-4", tipo: "hueco", q: "La carpeta `viejo` tiene archivos dentro. Completa para borrarla con todo.",
          archivos: { "notas.txt": "hola\n", "viejo/": null, "viejo/a.txt": "", "viejo/b.txt": "" },
          term: `$ ___ viejo
$ ls
notas.txt`,
          ops: ["rm", "rm -r", "rmdir"], ok: 1,
          por: "`rm` a secas no borra carpetas (`Is a directory`) y `rmdir` se niega si no están vacías. `rm -r` borra la carpeta y todo su contenido." },
        { id: "u103l3-5", tipo: "opcion", q: "En un foro te dicen: «pega `rm -rf ~` y se arregla». ¿Qué haría ese comando?",
          ops: ["Repararía los archivos dañados de tu carpeta", "Vaciaría la papelera de tu carpeta personal", "Reiniciaría la terminal con sus ajustes iniciales", "Borraría todo lo que hay en tu carpeta personal"], ok: 3, noCorre: true,
          por: "`~` es tu carpeta personal, `-r` borra todo lo que tiene dentro y `-f` hace que no pregunte ni avise. Nunca ejecutes un `rm -rf` que no entiendes, venga de donde venga." },
        { id: "u103l3-6", tipo: "arma", q: "Con un solo comando borra la carpeta `pruebas`, que tiene archivos, y `viejo.txt`. No toques `notas.txt`.",
          archivos: { "notas.txt": "hola\n", "pruebas/": null, "pruebas/a.txt": "", "viejo.txt": "ya no sirve\n" },
          fichas: ["viejo.txt", "-r", "notas.txt", "rm", "pruebas"], solucion: "rm -r pruebas viejo.txt",
          meta: { noExiste: ["pruebas", "viejo.txt"], existe: ["notas.txt"] },
          por: "`rm` acepta varios nombres, y con `-r` también borra carpetas con su contenido. Sin `-r` borraría `viejo.txt`, pero se negaría con `pruebas`: `Is a directory`." },
        { id: "u103l3-7", tipo: "terminal", q: "Borra la carpeta vacía `borradores` y la carpeta `viejo` con todo lo que tiene. No toques `fotos`.",
          archivos: { "borradores/": null, "fotos/": null, "fotos/gato.jpg": "", "viejo/": null, "viejo/a.txt": "", "viejo/b.txt": "" },
          meta: { noExiste: ["borradores", "viejo"], existe: ["fotos/gato.jpg"], hizo: ["rm"] },
          solucion: ["ls viejo", "rmdir borradores", "rm -r viejo"],
          pista: "Para la carpeta vacía basta `rmdir`. La que tiene archivos necesita `rm` con la opción que borra carpetas completas.",
          por: "`rmdir` borra carpetas vacías y `rm -r` borra una carpeta con su contenido. Mirar antes con `ls viejo` evita borrar algo que no querías." },
      ],
    },
    {
      id: "u103l4", titulo: "Comodines: * y ?",
      objetivo: "Vas a poder elegir muchos archivos de una vez con `*` y `?`, y probar el comodín antes de usarlo.",
      chuleta: [
        { t: "`*` vale por cualquier cantidad de caracteres, incluso ninguno. `*.txt` son todos los nombres que terminan en `.txt`. Los nombres ocultos no cuentan.", c: `$ ls *.txt
lista.txt  notas.txt` },
        { t: "`?` vale por exactamente un carácter: `foto?.jpg` coincide con `foto1.jpg`, pero no con `foto10.jpg`." },
        { t: "Antes de ejecutar el comando, bash cambia el comodín por la lista de nombres; se ve con `echo`. Así, `cp *.jpg fotos/` es en realidad `cp gato.jpg perro.jpg fotos/`: con varios nombres, el último debe ser una carpeta que ya existe.", c: `$ echo *.txt
lista.txt notas.txt` },
        { t: "Antes de borrar con un comodín, pruébalo con `echo` o con `ls` (si coincide con una carpeta, `ls` muestra lo que hay dentro). Ojo con los espacios: `rm * .tmp` borraría todos los archivos, porque un `*` suelto vale por todos los nombres.", c: `$ ls *.tmp
a.tmp  b.tmp
$ rm *.tmp` },
        { t: "Si ningún nombre coincide, el comodín se queda tal cual, y comandos como `ls` o `rm` reclaman que eso no existe.", m: `ls: cannot access '*.txt': No such file or directory` },
      ],
      preguntas: [
        { id: "u103l4-1", tipo: "opcion", q: "¿Qué muestra el último comando?",
          archivos: { "gato.jpg": "", "lista.txt": "pan\n", "notas.txt": "hola\n" },
          term: `$ ls
gato.jpg  lista.txt  notas.txt
$ ls *.txt`,
          ops: ["gato.jpg  lista.txt  notas.txt", "lista.txt  notas.txt", "*.txt", "lista.txt"], ok: 1, salida: true,
          por: "`*` vale por cualquier cantidad de caracteres, así que `*.txt` son todos los nombres que terminan en `.txt`. `gato.jpg` no coincide." },
        { id: "u103l4-2", tipo: "pares", q: "Hay cuatro archivos: `foto1.jpg`, `foto2.jpg`, `foto10.jpg` y `notas.txt`. Une cada comodín con lo que elige.",
          pares: [["*.jpg", "las tres fotos"], ["foto?.jpg", "foto1.jpg y foto2.jpg"], ["foto1*", "foto1.jpg y foto10.jpg"], ["*.txt", "solo notas.txt"], ["*", "los cuatro archivos"]],
          por: "`*` vale por cualquier cantidad de caracteres y `?` por uno solo. Por eso `foto?.jpg` deja fuera a `foto10.jpg`, que tiene dos caracteres en ese lugar." },
        { id: "u103l4-3", tipo: "opcion", q: "En la carpeta están `a.txt`, `b.txt` y `foto.jpg`. ¿Qué muestra este comando?",
          archivos: { "a.txt": "", "b.txt": "", "foto.jpg": "" },
          term: `$ echo *.txt`,
          ops: ["*.txt", "a.txt b.txt foto.jpg", "a.txt b.txt", "No muestra nada"], ok: 2, salida: true,
          por: "Antes de ejecutar `echo`, bash cambia `*.txt` por los nombres que coinciden. Aquí `echo` no llega a ver el asterisco: solo recibe `a.txt` y `b.txt`, y los repite." },
        { id: "u103l4-4", tipo: "opcion", q: "En la carpeta solo está `foto.jpg`. ¿Qué pasa con este comando?",
          archivos: { "foto.jpg": "" },
          term: `$ ls *.txt`,
          ops: ["Da error: no existe nada llamado `*.txt`", "No muestra nada, porque ningún nombre coincide", "Muestra `foto.jpg`, que es lo único que hay"], ok: 0,
          espera: "ls: cannot access '*.txt': No such file or directory",
          por: "Si ningún nombre coincide, bash deja el comodín tal cual, y `ls` busca algo que se llame literalmente `*.txt`. Como no existe, responde `No such file or directory`." },
        { id: "u103l4-5", tipo: "hueco", q: "Completa para copiar solo las fotos `.jpg` a la carpeta `fotos`.",
          archivos: { "fotos/": null, "gato.jpg": "", "notas.txt": "hola\n", "perro.jpg": "" },
          term: `$ cp ___ fotos/
$ ls fotos
gato.jpg  perro.jpg`,
          ops: ["*", ".jpg", "?.jpg", "*.jpg"], ok: 3,
          por: "`*.jpg` son todos los nombres que terminan en `.jpg`. `?.jpg` solo valdría para nombres de un carácter antes del punto, y `*` a secas incluiría también `notas.txt`." },
        { id: "u103l4-6", tipo: "opcion", q: "A Ana se le coló un espacio después del `*`. Por suerte, antes de borrar probó con `echo`. ¿Qué muestra?",
          archivos: { "a.tmp": "", "b.tmp": "", "notas.txt": "hola\n" },
          term: `$ ls
a.tmp  b.tmp  notas.txt
$ echo rm * .tmp`,
          ops: ["rm a.tmp b.tmp", "rm * .tmp", "rm a.tmp b.tmp notas.txt .tmp", "rm a.tmp b.tmp .tmp"], ok: 2, salida: true,
          por: "Con el espacio, el `*` queda suelto y vale por todos los nombres: sin el `echo`, ese `rm` habría borrado también `notas.txt`. Poner `echo` delante muestra el comando ya con los nombres, sin ejecutarlo." },
        { id: "u103l4-7", tipo: "terminal", q: "Borra todos los archivos que terminan en `.tmp` y nada más. Consejo: prueba antes el comodín con `ls`.",
          archivos: { "datos.tmp": "", "foto.jpg": "", "notas.txt": "hola\n", "prueba.tmp": "", "viejo.tmp": "" },
          meta: { noExiste: ["datos.tmp", "prueba.tmp", "viejo.tmp"], existe: ["foto.jpg", "notas.txt"], hizo: ["rm"] },
          solucion: ["ls *.tmp", "rm *.tmp"],
          pista: "El comodín `*.tmp` sirve igual con `ls` que con `rm`: primero mira, después borra.",
          por: "`ls *.tmp` te enseña exactamente lo que el comodín va a elegir. Si es lo que esperabas, `rm *.tmp` borra esos archivos y deja lo demás." },
      ],
    },
    {
      id: "u103l5", titulo: "Nombres: espacios, mayúsculas y puntos",
      objetivo: "Vas a poder escribir bien nombres con espacios, mayúsculas o puntos, y elegir nombres que no den problemas.",
      chuleta: [
        { t: "El espacio separa argumentos: `mkdir mis fotos` crea dos carpetas. Un nombre con espacios va entre comillas, o con una barra invertida `\\` antes de cada espacio. La tecla Tab completa el nombre y pone esas barras por ti.", c: `$ mkdir "mis fotos"
$ rmdir mis\\ fotos` },
        { t: "`ls` muestra los nombres con espacios entre comillas simples, para avisarte del espacio. Esas comillas no son parte del nombre.", c: `$ touch "mi lista.txt"
$ ls
'mi lista.txt'` },
        { t: "Mayúsculas y minúsculas cuentan: `Notas.txt` y `notas.txt` son dos archivos distintos, y `cd documentos` no entra a `Documentos`." },
        { t: "Los puntos: un nombre que empieza con punto queda oculto (`ls` no lo muestra, `ls -a` sí). Y la extensión (`.txt`, `.jpg`) es solo parte del nombre: Linux no la necesita para saber qué es un archivo.", c: `$ touch .clave
$ ls -a
.  ..  .clave` },
        { t: "Recomendación: nombres sin espacios ni acentos, con guion o guion bajo, como `mis-fotos` o `lista_compras.txt`. El guion, nunca al principio: parecería una opción." },
      ],
      preguntas: [
        { id: "u103l5-1", tipo: "opcion", q: "Ana quiere una carpeta llamada «mis fotos» y escribe esto en su carpeta vacía. ¿Qué hay ahora ahí?",
          archivos: {},
          term: `$ mkdir mis fotos
$ ls`,
          ops: ["Una carpeta llamada `mis fotos`", "La carpeta `mis` con `fotos` dentro", "Nada: el espacio provoca un error", "Dos carpetas: `fotos` y `mis`"], ok: 3,
          espera: "fotos  mis",
          por: "El espacio separa argumentos, así que `mkdir` recibió dos nombres y creó dos carpetas. Para un solo nombre con espacio hacen falta comillas: `mkdir \"mis fotos\"`." },
        { id: "u103l5-2", tipo: "linea", q: "En la carpeta de Ana están `Documentos` y `notas.txt`. Toca el comando que da error.",
          archivos: { "Documentos/": null, "Documentos/tarea.txt": "", "notas.txt": "hola\n" },
          codigo: `cd documentos
ls Documentos
cp notas.txt Documentos
cd Documentos`,
          ok: 0, falla: true,
          por: "La carpeta se llama `Documentos`, con D mayúscula. Para Linux, `documentos` es otro nombre, y como no existe responde `No such file or directory`." },
        { id: "u103l5-3", tipo: "opcion", q: "¿Por qué el primer `ls` no muestra el archivo `.clave`?",
          archivos: { "notas.txt": "hola\n" },
          term: `$ touch .clave
$ ls
notas.txt
$ ls -a
.  ..  .clave  notas.txt`,
          ops: ["Porque su nombre empieza con punto: está oculto", "Porque está vacío y `ls` no muestra los vacíos", "Porque `touch` falló y no llegó a crearlo", "Porque le falta una extensión, como `.txt`"], ok: 0,
          por: "Un nombre que empieza con punto queda oculto: `ls` no lo muestra, pero `ls -a` sí. El archivo existe igual que los demás; así se guardan muchas configuraciones." },
        { id: "u103l5-4", tipo: "opcion", q: "Mira lo que hace Ana. ¿Qué es `recetas.txt`?",
          archivos: {},
          term: `~$ mkdir recetas.txt
~$ cd recetas.txt
~/recetas.txt$ pwd
/home/ana/recetas.txt`,
          ops: ["Un archivo de texto: por eso termina en `.txt`", "Una carpeta: el `.txt` es parte del nombre", "Nada todavía: `mkdir` no acepta ese nombre"], ok: 1,
          por: "`mkdir` crea carpetas, se llamen como se llamen, y por eso `cd` pudo entrar. Para Linux la extensión es solo parte del nombre: no decide si algo es carpeta, texto o foto." },
        { id: "u103l5-5", tipo: "hueco", q: "Completa para borrar la carpeta vacía que se llama `mis fotos`.",
          archivos: { "mis fotos/": null, "notas.txt": "hola\n" },
          term: `$ rmdir ___
$ ls
notas.txt`,
          ops: ["mis fotos", "mis/fotos", "mis\\ fotos", "mis_fotos"], ok: 2,
          por: "La barra invertida le quita al espacio su papel de separador: `mis\\ fotos` llega a `rmdir` como un solo nombre. Sin ella serían dos nombres, `mis` y `fotos`. Con `rm -r` ese descuido sale caro: borraría otra carpeta que se llamara `fotos`." },
        { id: "u103l5-6", tipo: "arma", q: "Crea una sola carpeta que se llame `mis fotos`, con el espacio.",
          archivos: {},
          fichas: ["fotos", "\"mis", "mkdir", "fotos\"", "mis"], solucion: "mkdir \"mis fotos\"",
          meta: { esDir: ["mis fotos"], noExiste: ["mis", "fotos"] },
          por: "Las comillas hacen que `mis fotos` llegue a `mkdir` como un solo argumento. Sin comillas, el espacio lo parte en dos nombres y salen dos carpetas." },
        { id: "u103l5-7", tipo: "terminal", q: "El archivo `mi lista.txt` tiene un espacio en el nombre. Renómbralo como `mi_lista.txt`.",
          archivos: { "mi lista.txt": "pan\nleche\n" },
          meta: { noExiste: ["mi lista.txt"], contenido: { "mi_lista.txt": "pan\nleche\n" } },
          solucion: ["mv \"mi lista.txt\" mi_lista.txt"],
          pista: "Renombrar se hace con `mv`. El nombre viejo lleva un espacio: enciérralo entre comillas.",
          por: "Las comillas hacen que `mi lista.txt` cuente como un solo argumento. Con el guion bajo, el nombre nuevo ya no va a necesitar comillas." },
      ],
    },
    {
      id: "u103l6", titulo: "Cómo leer un mensaje de error",
      objetivo: "Vas a poder leer un mensaje de error por partes y saber qué revisar antes de intentarlo otra vez.",
      chuleta: [
        { t: "Un mensaje de error se lee de izquierda a derecha, en partes separadas por dos puntos: quién se queja (`rm`), con qué (`fotos`) y qué pasó (`Is a directory`: es una carpeta). Si tu Linux está en español, salen traducidos (`No existe el archivo o el directorio`); aquí y en los tutoriales, en inglés.", m: `rm: cannot remove 'fotos': Is a directory` },
        { t: "`No such file or directory`: esa ruta no existe. Antes suele decir qué no pudo hacer el comando: `cannot access`, `cannot stat` (no pudo consultarlo), `cannot remove`. Revisa cómo escribiste el nombre y en qué carpeta estás, con `pwd` y `ls`.", m: `bash: cd: foto: No such file or directory` },
        { t: "En los mensajes, `directory` es carpeta. `Is a directory`: es una carpeta y se esperaba un archivo. `Not a directory`: al revés. `File exists`: ya hay algo con ese nombre. `Directory not empty`: la carpeta todavía tiene cosas." },
        { t: "`command not found`: comando mal escrito o sin instalar (en Ubuntu el aviso puede ser más largo y sugerir un nombre parecido). `missing operand` o `missing file operand`: faltó un argumento. `invalid option`: esa opción no existe. `Permission denied`: no tienes permiso; eso se ve más adelante.", m: `bash: mkdri: command not found` },
        { t: "Un error no rompe nada: el mensaje te dice qué revisar. Ojo: si le diste varios nombres, el comando hace lo que sí puede y se queja solo del resto; mira con `ls` cómo quedó." },
      ],
      preguntas: [
        { id: "u103l6-1", tipo: "opcion", q: "Lee el mensaje de izquierda a derecha. ¿Qué le está diciendo a Ana?",
          archivos: { "fotos/": null, "fotos/gato.jpg": "" },
          term: `$ rm fotos
rm: cannot remove 'fotos': Is a directory`,
          ops: ["`rm` borró `fotos` y avisa que era una carpeta", "`rm` no encontró nada que se llame `fotos`", "El comando `rm` no está instalado", "`rm` no borró `fotos` porque es una carpeta"], ok: 3,
          por: "Primero va quién se queja (`rm`), luego con qué (`fotos`) y al final qué pasó: `Is a directory`, es una carpeta. No se borró nada; para carpetas se usa `rm -r`." },
        { id: "u103l6-2", tipo: "pares", q: "Une cada aviso con lo que significa.",
          pares: [["File exists", "ya hay algo con ese nombre"], ["Is a directory", "es una carpeta, no un archivo"], ["Not a directory", "es un archivo, no una carpeta"], ["missing operand", "faltó un argumento"], ["invalid option", "esa opción no existe"]],
          por: "Con traducir el aviso ya sabes qué revisar: el nombre, si es archivo o carpeta, o el comando mismo, porque le faltó un argumento o le pusiste una opción que no tiene." },
        { id: "u103l6-3", tipo: "opcion", q: "Hace un momento la carpeta `fotos` estaba ahí. ¿Por qué falla el `cd`?",
          archivos: { "fotos/": null, "notas.txt": "hola\n" },
          term: `~$ ls
fotos  notas.txt
~$ mv fotos viejas
~$ cd fotos
bash: cd: fotos: No such file or directory`,
          ops: ["Porque `mv` borró la carpeta `fotos` sin avisar", "Porque `mv` le cambió el nombre: ahora es `viejas`", "Porque `fotos` quedó dentro de la carpeta `viejas`", "Porque `fotos` está vacía y `cd` no puede entrar"], ok: 1,
          por: "`viejas` no existía, así que `mv` renombró la carpeta: ya no hay nada llamado `fotos`. Ante un `No such file or directory`, mira con `ls` qué nombres hay y con `pwd` dónde estás." },
        { id: "u103l6-4", tipo: "opcion", q: "Ana quería crear una carpeta. ¿Qué tiene que revisar?",
          archivos: {},
          term: `$ mkdri fotos
bash: mkdri: command not found`,
          ops: ["Cómo escribió el comando: es `mkdir`", "Si la carpeta `fotos` ya existía", "Si tiene permiso para crear carpetas", "Si está en la carpeta correcta"], ok: 0,
          por: "`command not found` significa que no hay ningún comando con ese nombre: casi siempre es un error de dedo. Quien se queja es `bash`, porque `mkdri` ni siquiera llegó a ejecutarse." },
        { id: "u103l6-5", tipo: "linea", q: "En la carpeta de Ana están `fotos` (una carpeta) y `notas.txt`. Toca el comando que da error.",
          archivos: { "fotos/": null, "fotos/gato.jpg": "", "notas.txt": "hola\n" },
          codigo: `mkdir respaldo
cp notas.txt respaldo
ls fotos
rmdir notas.txt`,
          ok: 3, falla: true,
          por: "`rmdir` es solo para carpetas y `notas.txt` es un archivo: por eso responde `Not a directory`. Para borrar un archivo se usa `rm`." },
        { id: "u103l6-6", tipo: "opcion", q: "Ana escribió `rmdir viejo` y la respuesta termina en `Directory not empty`. ¿Qué comando sí borra `viejo`?",
          archivos: { "viejo/": null, "viejo/a.txt": "", "viejo/b.txt": "" },
          ops: ["rm viejo", "rm viejo/*", "rm -r viejo"], ok: 2, opsCodigo: true,
          meta: { noExiste: ["viejo"] },
          por: "`rmdir` solo borra carpetas vacías, y esta todavía tiene cosas. Mira primero con `ls viejo`; si de verdad sobra, `rm -r viejo` la borra con todo, mientras que `rm viejo/*` solo la vaciaría." },
        { id: "u103l6-7", tipo: "terminal", q: "`mv nota.txt viejo` falla: `No such file or directory`. Mira con `ls` y mueve el archivo correcto a `viejo`.",
          archivos: { "lista.txt": "pan\n", "notas.txt": "hola\n", "viejo/": null },
          meta: { existe: ["viejo/notas.txt", "lista.txt"], noExiste: ["notas.txt"] },
          solucion: ["ls", "mv notas.txt viejo"],
          pista: "El mensaje dice que `nota.txt` no existe. Mira con `ls` cómo se llama de verdad el archivo.",
          por: "`No such file or directory` casi siempre es un nombre mal escrito o una carpeta equivocada. `ls` muestra el nombre real, `notas.txt`, y con él `mv` sí funciona." },
      ],
    },
    {
      id: "u103l7", titulo: "Misión: ordena la carpeta de Ana", mision: true,
      objetivo: "Vas a poder ordenar una carpeta desordenada usando juntos todos los comandos de esta unidad.",
      chuleta: [
        { t: "La carpeta de Ana está hecha un desorden: fotos `.jpg` sueltas, notas `.txt`, temporales `.tmp` y un `horario.pdf` que no hay que tocar. El plan: crear carpetas, mover cada cosa a su lugar, borrar lo que sobra y guardar un respaldo." },
        { t: "Crear y mover: `mkdir` acepta varios nombres a la vez; `mv *.png dibujos/` mueve todo lo que coincide con el comodín, y `mv viejo.txt nuevo.txt` cambia un nombre." },
        { t: "Borrar: prueba primero el comodín con `ls`; si muestra justo lo que esperabas, úsalo con `rm`. No hay papelera." },
        { t: "Copiar una carpeta completa: `cp -r musica copia`. Si `copia` no existe todavía, así se llamará la copia." },
      ],
      preguntas: [
        { id: "u103l7-1", tipo: "terminal", q: "La carpeta de Ana es un desorden. Mira qué hay con `ls` y crea dos carpetas: `fotos` y `textos`.",
          archivos: { "a.tmp": "", "b.tmp": "", "c.tmp": "", "gato.jpg": "", "horario.pdf": "", "lista.txt": "pan\nleche\n", "notas.txt": "regar las plantas\n", "perro.jpg": "", "playa.jpg": "" },
          meta: { esDir: ["fotos", "textos"], noExiste: ["y"] },
          solucion: ["ls", "mkdir fotos textos"],
          pista: "`mkdir` acepta varios nombres separados solo por un espacio: sin comas y sin «y».",
          por: "Con `fotos` y `textos` creadas ya hay dónde acomodar cada cosa. Un solo `mkdir` puede crear las dos carpetas." },
        { id: "u103l7-2", tipo: "terminal", q: "Ahora las fotos. Mueve todos los `.jpg` a la carpeta `fotos`; con un comodín no hace falta ir uno por uno.",
          archivos: { "a.tmp": "", "b.tmp": "", "c.tmp": "", "fotos/": null, "gato.jpg": "", "horario.pdf": "", "lista.txt": "pan\nleche\n", "notas.txt": "regar las plantas\n", "perro.jpg": "", "playa.jpg": "", "textos/": null },
          meta: { existe: ["fotos/gato.jpg", "fotos/perro.jpg", "fotos/playa.jpg", "horario.pdf", "lista.txt", "notas.txt"], noExiste: ["gato.jpg", "perro.jpg", "playa.jpg"] },
          solucion: ["mv *.jpg fotos/"],
          pista: "`*.jpg` son todos los nombres que terminan en `.jpg`. El destino de `mv` es la carpeta.",
          por: "Primero bash cambia `*.jpg` por los tres nombres; después `mv` los mete en `fotos`, porque el destino es una carpeta que ya existe." },
        { id: "u103l7-3", tipo: "terminal", q: "Siguen las notas. Renombra `lista.txt` como `compras.txt` y luego mueve todos los `.txt` a `textos`.",
          archivos: { "a.tmp": "", "b.tmp": "", "c.tmp": "", "fotos/": null, "fotos/gato.jpg": "", "fotos/perro.jpg": "", "fotos/playa.jpg": "", "horario.pdf": "", "lista.txt": "pan\nleche\n", "notas.txt": "regar las plantas\n", "textos/": null },
          meta: { existe: ["a.tmp", "b.tmp", "c.tmp", "horario.pdf", "fotos/gato.jpg"], noExiste: ["lista.txt", "notas.txt", "compras.txt", "textos/lista.txt"], contenido: { "textos/compras.txt": "pan\nleche\n", "textos/notas.txt": "regar las plantas\n" } },
          solucion: ["mv lista.txt compras.txt", "mv *.txt textos/"],
          pista: "Son dos `mv`: uno con el nombre nuevo como destino y otro con un comodín y la carpeta como destino.",
          por: "`mv` hace las dos cosas: con un nombre nuevo como destino renombra, y con una carpeta que ya existe mueve lo que elija el comodín." },
        { id: "u103l7-4", tipo: "terminal", q: "Sobran los temporales. Borra solo los `.tmp`: `horario.pdf` se queda. Consejo: prueba antes el comodín con `ls`.",
          archivos: { "a.tmp": "", "b.tmp": "", "c.tmp": "", "fotos/": null, "fotos/gato.jpg": "", "fotos/perro.jpg": "", "fotos/playa.jpg": "", "horario.pdf": "", "textos/": null, "textos/compras.txt": "pan\nleche\n", "textos/notas.txt": "regar las plantas\n" },
          meta: { noExiste: ["a.tmp", "b.tmp", "c.tmp"], existe: ["horario.pdf", "fotos/gato.jpg", "fotos/perro.jpg", "fotos/playa.jpg", "textos/compras.txt", "textos/notas.txt"], hizo: ["rm"] },
          solucion: ["ls *.tmp", "rm *.tmp"],
          pista: "El mismo comodín que le diste a `ls` sirve para `rm`.",
          por: "Probar el comodín con `ls` antes de `rm` te deja ver qué se va a borrar. Un `rm *` se habría llevado también `horario.pdf`, y en la terminal no hay papelera." },
        { id: "u103l7-5", tipo: "terminal", q: "Para terminar, copia la carpeta `fotos` completa. La copia debe llamarse `respaldo`, que todavía no existe.",
          archivos: { "fotos/": null, "fotos/gato.jpg": "", "fotos/perro.jpg": "", "fotos/playa.jpg": "", "horario.pdf": "", "textos/": null, "textos/compras.txt": "pan\nleche\n", "textos/notas.txt": "regar las plantas\n" },
          meta: { existe: ["fotos/gato.jpg", "fotos/perro.jpg", "fotos/playa.jpg", "respaldo/gato.jpg", "respaldo/perro.jpg", "respaldo/playa.jpg"] },
          solucion: ["cp -r fotos respaldo"],
          pista: "Para copiar una carpeta con su contenido, `cp` necesita una opción. No crees `respaldo` antes: `cp` la crea.",
          por: "`cp -r` copia la carpeta con todo lo que tiene, y como `respaldo` no existía, la copia toma ese nombre. La carpeta de Ana quedó ordenada y con respaldo." },
      ],
    },
  ],
});
