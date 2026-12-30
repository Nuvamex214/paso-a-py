// Linux, unidad 8: Scripts y Python en Linux.
// Se registra en window.PASO.linux, aparte de las unidades de Python: así una copia vieja de app.js
// (que no sabe mostrar este curso) no la ve si el teléfono quedó a medio actualizar.
window.PASO = window.PASO || { unidades: [] };
(window.PASO.linux = window.PASO.linux || []).push({
  id: "u108", curso: "linux",
  titulo: "Scripts y Python en Linux", sub: "Automatiza con bash y corre tus programas",
  lecciones: [
    {
      id: "u108l1", titulo: "Tu primer script",
      objetivo: "Vas a poder crear un script de bash, darle permiso de ejecución y ejecutarlo de dos formas.",
      chuleta: [
        { t: "Un script es un archivo de texto con comandos, uno por renglón, escrito con un editor como `nano`. Al ejecutarlo, bash (el programa que interpreta tus comandos) los corre en orden.", c: `$ cat hola.sh
#!/bin/bash
# mi primer script
echo "Hola desde un script"` },
        { t: "El primer renglón, `#!/bin/bash`, dice con qué programa se ejecuta el script. En los demás, lo que empieza con `#` es un comentario, igual que en Python." },
        { t: "Forma 1: `bash hola.sh`. Le pasas el archivo a bash; no hace falta permiso de ejecución.", c: `$ bash hola.sh
Hola desde un script` },
        { t: "Forma 2: dale permiso una sola vez con `chmod +x` y llámalo con `./` delante, que significa «en esta carpeta». Sin `./`, bash solo busca en las carpetas de `$PATH`.", c: `$ chmod +x hola.sh
$ ./hola.sh
Hola desde un script` },
        { t: "Sin `./` verás `command not found`; sin permiso, `Permission denied`. Antes de ejecutar un script que no escribiste, léelo con `cat`: va a hacer todo lo que diga.", m: "bash: hola.sh: command not found" },
      ],
      preguntas: [
        { id: "u108l1-1", tipo: "opcion", q: "Cada lunes Ana escribe los mismos cinco comandos para ordenar su carpeta. ¿Qué le conviene hacer?",
          ops: ["Nada: la terminal no permite guardar comandos para después", "Guardarlos en un archivo y ejecutar ese archivo: un script", "Unirlos todos con tuberías `|` en un solo renglón enorme", "Buscar con `apt` algún programa que haga justo esa tarea"], ok: 1, noCorre: true,
          por: "Un script es un archivo de texto con comandos, uno por renglón. Al ejecutarlo, bash los corre en orden, como si los escribieras tú: lo escribes una vez y lo usas siempre." },
        { id: "u108l1-2", tipo: "opcion", q: "¿Qué muestra el último comando?",
          archivos: { "hola.sh": "#!/bin/bash\n# mi primer script\necho \"Hola\"\necho \"Soy un script\"\n" },
          term: `$ cat hola.sh
#!/bin/bash
# mi primer script
echo "Hola"
echo "Soy un script"
$ bash hola.sh`,
          ops: ["Hola\nSoy un script", "# mi primer script\nHola\nSoy un script", "echo \"Hola\"\necho \"Soy un script\"", "Soy un script"], ok: 0, salida: true,
          por: "bash ejecuta los renglones en orden, de arriba hacia abajo. Los que empiezan con `#` no imprimen nada: el primero dice con qué programa se ejecuta y el segundo es un comentario." },
        { id: "u108l1-3", tipo: "opcion", q: "¿Para qué sirve el primer renglón de un script, `#!/bin/bash`?",
          ops: ["Le da permiso de ejecución al archivo", "Cambia a la carpeta `/bin` antes de empezar", "Dice con qué programa se ejecuta el script", "Muestra en pantalla la ruta `/bin/bash`"], ok: 2, noCorre: true,
          por: "Ese renglón le dice al sistema qué programa debe leer el archivo cuando lo llamas con `./hola.sh`: aquí, bash. No da permisos; para eso está `chmod +x`." },
        { id: "u108l1-4", tipo: "hueco", q: "El script no tiene permiso de ejecución. Completa para ejecutarlo de todos modos.",
          archivos: { "hola.sh": "#!/bin/bash\necho \"Hola\"\n" },
          term: `$ ./hola.sh
bash: ./hola.sh: Permission denied
$ ___ hola.sh
Hola`,
          ops: ["cat", "bash", "chmod", "echo"], ok: 1,
          por: "Con `bash hola.sh` el programa que corre es bash, que solo necesita leer tu archivo. Con `./hola.sh` se ejecuta el archivo mismo, y para eso sí hace falta el permiso `x` que da `chmod +x`." },
        { id: "u108l1-5", tipo: "linea", q: "`hola.sh` ya tiene permiso de ejecución. Toca el comando que da error.",
          archivos: { "hola.sh": "#!/bin/bash\necho \"Hola\"\n" }, modos: { "hola.sh": "755" },
          codigo: `cat hola.sh
bash hola.sh
hola.sh
./hola.sh`,
          ok: 2, falla: true,
          por: "Sin `./`, bash busca `hola.sh` solo en las carpetas de `$PATH` (como `/usr/bin`), no en la carpeta donde estás, y contesta `command not found`. Con `./` le dices que el archivo está aquí." },
        { id: "u108l1-6", tipo: "arma", q: "En un solo renglón: dale permiso de ejecución a `hola.sh` y, si eso sale bien, ejecútalo.",
          archivos: { "hola.sh": "#!/bin/bash\necho \"Hola\"\n" },
          fichas: ["chmod", "+x", "hola.sh", "&&", "./hola.sh", "||"], solucion: "chmod +x hola.sh && ./hola.sh",
          meta: { modo: { "hola.sh": "755" }, salida: "Hola", usa: ["chmod"] },
          por: "`chmod +x` da el permiso y `./hola.sh` ejecuta el script. `&&` corre el segundo comando solo si el primero salió bien; con `||` sería al revés: solo si el primero falla." },
        { id: "u108l1-7", tipo: "terminal", q: "Crea el script `hola.sh` con un solo renglón, `echo Hola`, y ejecútalo con `bash`.",
          archivos: {},
          meta: { esArchivo: ["hola.sh"], salida: "Hola", usa: ["bash"] },
          solucion: ["echo 'echo Hola' > hola.sh", "bash hola.sh"],
          pista: "Un script es solo texto: escríbelo con `nano hola.sh`, o guarda el renglón con `echo '…' > hola.sh`. Después pásale el archivo a `bash`.",
          por: "Primero guardas el texto `echo Hola` en el archivo y luego le pides a bash que lo ejecute: un script no es más que comandos guardados. Con `bash hola.sh` funciona aunque no lleve `#!/bin/bash` ni permiso de ejecución." },
      ],
    },
    {
      id: "u108l2", titulo: "Variables y argumentos en un script",
      objetivo: "Vas a poder usar variables dentro de un script y pasarle datos con `$1` y `$2` al ejecutarlo.",
      chuleta: [
        { t: "Dentro de un script las variables funcionan como en la terminal: se definen sin `$` y sin espacios junto al `=`, y se usan con `$`.", c: `$ cat saludo.sh
#!/bin/bash
nombre="Ana"
echo "Hola, $nombre"
$ bash saludo.sh
Hola, Ana` },
        { t: "Los argumentos son las palabras que escribes después del nombre del script. Adentro se llaman `$1`, `$2` y así, según su posición. Si no escribes ninguno, `$1` queda vacío.", c: `$ cat saluda.sh
#!/bin/bash
echo "Hola, $1"
$ bash saluda.sh Luis
Hola, Luis` },
        { t: "Con comillas dobles, `$1` se cambia por su valor. Con comillas simples queda tal cual: `echo 'Hola, $1'` imprime `Hola, $1`." },
        { t: "El espacio separa argumentos. Para pasar dos palabras como un solo argumento, enciérralas entre comillas.", c: `$ bash saluda.sh "Ana Luisa"
Hola, Ana Luisa` },
        { t: "Comparado con Python: allá escribes `nombre = \"Ana\"` y la usas como `nombre`. En bash se define sin espacios (`nombre=\"Ana\"`) y se usa con `$` (`$nombre`)." },
      ],
      preguntas: [
        { id: "u108l2-1", tipo: "opcion", q: "¿Qué muestra el último comando?",
          archivos: { "saludo.sh": "#!/bin/bash\nnombre=\"Ana\"\necho \"Hola, $nombre\"\n" },
          term: `$ cat saludo.sh
#!/bin/bash
nombre="Ana"
echo "Hola, $nombre"
$ bash saludo.sh`,
          ops: ["Hola, $nombre", "Hola, Ana", "Hola, nombre", "nombre=\"Ana\"\nHola, Ana"], ok: 1, salida: true,
          por: "Dentro de un script las variables funcionan igual que en la terminal: `nombre=\"Ana\"` guarda el valor sin imprimir nada y `$nombre` lo usa. En Python la leerías sin `$`; en bash el `$` es obligatorio." },
        { id: "u108l2-2", tipo: "opcion", q: "El script recibe un argumento. ¿Qué muestra el último comando?",
          archivos: { "saluda.sh": "#!/bin/bash\necho \"Hola, $1\"\n" },
          term: `$ cat saluda.sh
#!/bin/bash
echo "Hola, $1"
$ bash saluda.sh Luis`,
          ops: ["Hola, Luis", "Hola, $1", "Hola, saluda.sh", "Hola, 1"], ok: 0, salida: true,
          por: "Lo que escribes después del nombre del script llega adentro como `$1`: aquí vale `Luis`. Con otro nombre, el mismo script saludaría a otra persona sin cambiarle nada." },
        { id: "u108l2-3", tipo: "opcion", q: "Fíjate en las comillas de cada `echo`. ¿Qué muestra el último comando?",
          archivos: { "comillas.sh": "#!/bin/bash\necho \"Hola, $1\"\necho 'Hola, $1'\n" },
          term: `$ cat comillas.sh
#!/bin/bash
echo "Hola, $1"
echo 'Hola, $1'
$ bash comillas.sh Luis`,
          ops: ["Hola, Luis\nHola, Luis", "Hola, $1\nHola, Luis", "Hola, Luis\nHola, $1", "Hola, $1\nHola, $1"], ok: 2, salida: true,
          por: "Entre comillas dobles, bash cambia `$1` por su valor. Entre comillas simples todo queda literal, así que el segundo `echo` imprime `$1` tal cual." },
        { id: "u108l2-4", tipo: "hueco", q: "Completa para que el nombre completo llegue como un solo argumento.",
          archivos: { "saluda.sh": "#!/bin/bash\necho \"Hola, $1\"\n" },
          term: `$ cat saluda.sh
#!/bin/bash
echo "Hola, $1"
$ bash saluda.sh ___
Hola, Ana Luisa`,
          ops: ["Ana Luisa", "\"Ana Luisa\"", "Ana,Luisa", "Ana+Luisa"], ok: 1,
          por: "El espacio separa argumentos: sin comillas, `Ana` sería `$1` y `Luisa` sería `$2`. Las comillas juntan las dos palabras en un solo argumento." },
        { id: "u108l2-5", tipo: "linea", q: "Toca el comando que da error.",
          archivos: { "saluda.sh": "#!/bin/bash\necho \"Hola, $1\"\n" },
          muestra: `#!/bin/bash
echo "Hola, $1"`, rotulo: "saluda.sh",
          codigo: `bash saluda.sh Luis
bash saluda.sh
bash Luis saluda.sh
bash saluda.sh Luis Ana`,
          ok: 2, falla: true,
          por: "bash toma la primera palabra como el nombre del script: busca un archivo llamado `Luis` y no lo encuentra. Que falte un argumento no es error (`$1` queda vacío), y los que sobran se ignoran." },
        { id: "u108l2-6", tipo: "arma", q: "El script imprime `$1 y $2`. Arma el comando para que muestre `Ana y Luis`.",
          archivos: { "pareja.sh": "#!/bin/bash\necho \"$1 y $2\"\n" },
          muestra: `#!/bin/bash
echo "$1 y $2"`, rotulo: "pareja.sh",
          fichas: ["bash", "pareja.sh", "Ana", "Luis", "y"], solucion: "bash pareja.sh Ana Luis",
          meta: { salida: "Ana y Luis", usa: ["bash"] },
          por: "Los argumentos se reparten por posición: el primero llega como `$1` y el segundo como `$2`. La `y` ya la pone el script; si la escribes entre los dos nombres, se vuelve el segundo argumento y sale `Ana y y`." },
        { id: "u108l2-7", tipo: "terminal", q: "Crea `saluda.sh` con el renglón `echo Hola $1` y ejecútalo con `bash` para que imprima `Hola Luis`.",
          archivos: {},
          meta: { contiene: { "saluda.sh": "$1" }, salida: "Hola Luis", usa: ["bash"] },
          solucion: ["echo 'echo Hola $1' > saluda.sh", "bash saluda.sh Luis"],
          pista: "Guarda el renglón con `echo '…' > saluda.sh`. Usa comillas simples para que `$1` llegue al archivo tal cual.",
          por: "Las comillas simples guardan `$1` tal cual en el archivo; con dobles, bash lo habría sustituido antes de guardarlo y se perdería. Al ejecutar `bash saluda.sh Luis`, el script pone `Luis` en su lugar." },
      ],
    },
    {
      id: "u108l3", titulo: "if y for en bash",
      objetivo: "Vas a poder leer un script de bash que decide con `if` y repite con `for`, compararlo con lo que sabes de Python y escribir tu primer ciclo.",
      chuleta: [
        { t: "`if` ejecuta un bloque solo si se cumple la prueba entre corchetes. `-f` pregunta si existe ese archivo; `-d`, si existe esa carpeta. Se cierra con `fi`.", c: `if [ -f notas.txt ]; then
  echo "si existe"
else
  echo "no existe"
fi` },
        { t: "Los espacios dentro de `[ ]` son obligatorios. Sin ellos, bash busca un comando llamado `[-f` y falla. El mensaje dice en qué renglón del script ocurrió.", m: "revisa.sh: line 2: [-f: command not found" },
        { t: "`for` repite lo que está entre `do` y `done`, una vez por cada elemento de la lista. La lista puede ser de palabras (`1 2 3`) o de archivos (`*.txt`).", c: `for f in *.txt; do
  echo "$f"
done` },
        { t: "En la terminal, un `for` también cabe en un solo renglón, separando sus partes con `;`.", c: `$ for n in 1 2 3; do echo $n; done
1
2
3` },
        { t: "Comparado con Python: el `if` abre con `then` y cierra con `fi`; el `for` abre con `do` y cierra con `done`. No hay dos puntos, y la sangría solo sirve para leer mejor." },
      ],
      preguntas: [
        { id: "u108l3-1", tipo: "opcion", q: "Mira lo que hay en la carpeta. ¿Qué pasa al ejecutar el último comando?",
          archivos: { "notas.txt": "pan\n", "revisa.sh": "#!/bin/bash\nif [ -f lista.txt ]; then\n  echo \"Ya hay lista\"\nelse\n  echo \"No hay lista\"\nfi\n" },
          muestra: `#!/bin/bash
if [ -f lista.txt ]; then
  echo "Ya hay lista"
else
  echo "No hay lista"
fi`, rotulo: "revisa.sh",
          term: `$ ls
notas.txt  revisa.sh
$ bash revisa.sh`,
          ops: ["Imprime `Ya hay lista`", "Imprime `No hay lista`", "Imprime los dos mensajes", "Da error: `lista.txt` no existe"], ok: 1, espera: "No hay lista",
          por: "`[ -f lista.txt ]` pregunta si existe el archivo `lista.txt`. Como no existe, se ejecuta la parte del `else`; preguntar por un archivo que no está no da error, para eso sirve la prueba." },
        { id: "u108l3-2", tipo: "hueco", q: "`fotos` es una carpeta y `notas.txt` es un archivo. Completa para que el script conteste `si`.",
          archivos: { "fotos/": null, "notas.txt": "pan\n", "prueba.sh": "#!/bin/bash\nif [ -d \"$1\" ]; then\n  echo \"si\"\nelse\n  echo \"no\"\nfi\n" },
          muestra: `#!/bin/bash
if [ -d "$1" ]; then
  echo "si"
else
  echo "no"
fi`, rotulo: "prueba.sh",
          term: `$ ls
fotos  notas.txt  prueba.sh
$ bash prueba.sh ___
si`,
          ops: ["notas.txt", "fotos", "prueba.sh", "musica"], ok: 1,
          por: "`-d` solo se cumple si existe una carpeta con ese nombre (la d es de directorio). `notas.txt` existe, pero es un archivo: para archivos la prueba es `-f`." },
        { id: "u108l3-3", tipo: "opcion", q: "Este ciclo de Python imprime 1, 2 y 3. ¿Cuál es su equivalente en bash?",
          muestra: `for n in range(1, 4):
  print(n)`, rotulo: "Python",
          ops: ["for n in 1 2 3: echo $n", "for n in range(1, 4); do print(n); done", "for n in 1 2 3; do echo $n; done", "for n in 1 2 3; then echo $n; fi"], ok: 2, opsCodigo: true, noCorre: true,
          por: "En bash la lista se escribe tal cual, separada por espacios; el bloque abre con `do`, cierra con `done` y se imprime con `echo`. Los dos puntos, `range()` y la sangría obligatoria son de Python." },
        { id: "u108l3-4", tipo: "opcion", q: "¿Qué muestra el último comando?",
          archivos: { "cuenta.sh": "#!/bin/bash\nfor n in 1 2 3; do\n  echo \"Vuelta $n\"\ndone\necho \"Fin\"\n" },
          muestra: `#!/bin/bash
for n in 1 2 3; do
  echo "Vuelta $n"
done
echo "Fin"`, rotulo: "cuenta.sh",
          term: `$ bash cuenta.sh`,
          ops: ["Vuelta 1\nFin\nVuelta 2\nFin\nVuelta 3\nFin", "Vuelta 1\nVuelta 2\nVuelta 3\nFin", "Vuelta 1 2 3\nFin"], ok: 1, salida: true,
          por: "El `for` repite lo que está entre `do` y `done`, una vez por cada valor: `n` vale 1, luego 2, luego 3. `echo \"Fin\"` va después de `done` y corre una sola vez; en Python eso lo marcaría la sangría." },
        { id: "u108l3-5", tipo: "hueco", q: "Completa para que el ciclo recorra solo los archivos `.txt`.",
          archivos: { "foto.jpg": "", "lista.txt": "pan\n", "notas.txt": "hola\n" },
          term: `$ ls
foto.jpg  lista.txt  notas.txt
$ for f in ___; do echo "$f"; done
lista.txt
notas.txt`,
          ops: ["*", "*.txt", "txt", ".txt"], ok: 1,
          por: "bash cambia `*.txt` por la lista de archivos que terminan en `.txt`, y el `for` da una vuelta por cada uno, con su nombre en `$f`. Así repites cualquier comando: con `cp \"$f\" respaldo/` en lugar del `echo`, copiarías cada archivo a la carpeta `respaldo`." },
        { id: "u108l3-6", tipo: "opcion", q: "El script falla. Según el mensaje, ¿qué hay que corregir?",
          archivos: { "notas.txt": "pan\n", "revisa.sh": "#!/bin/bash\nif [-f notas.txt ]; then\n  echo \"si existe\"\nfi\n" },
          muestra: `#!/bin/bash
if [-f notas.txt ]; then
  echo "si existe"
fi`, rotulo: "revisa.sh",
          term: `$ bash revisa.sh
revisa.sh: line 2: [-f: command not found`,
          ops: ["Cambiar `then` por dos puntos, en el renglón 2", "Instalar el comando `[-f` con `apt`", "Cerrar el bloque con `done` en lugar de `fi`", "Poner un espacio después de `[`, en el renglón 2"], ok: 3,
          por: "`line 2` dice en qué renglón del script está el problema. Sin espacio, bash lee `[-f` como el nombre de un comando y no lo encuentra; lo correcto es `[ -f notas.txt ]`." },
        { id: "u108l3-7", tipo: "terminal", q: "Con un `for` de un renglón, haz una copia de cada `.txt` con `.bak` al final, como `lista.txt.bak`.",
          archivos: { "foto.jpg": "", "lista.txt": "pan\n", "notas.txt": "hola\n", "tareas.txt": "lavar\n" },
          meta: { existe: ["lista.txt", "notas.txt", "tareas.txt"], contenido: { "lista.txt.bak": "pan\n", "notas.txt.bak": "hola\n", "tareas.txt.bak": "lavar\n" }, noExiste: ["foto.jpg.bak"], linea: "\\bfor\\b" },
          solucion: ["for f in *.txt; do cp $f $f.bak; done"],
          pista: "La forma es `for f in *.txt; do COMANDO; done`. Dentro, `$f` es el nombre de cada archivo y `$f.bak`, el de su copia.",
          por: "bash cambia `*.txt` por los tres nombres y el `for` ejecuta un `cp` por cada uno, con el nombre en `$f`. Con tres archivos casi da igual hacerlo a mano; con trescientos, el renglón sigue siendo el mismo." },
      ],
    },
    {
      id: "u108l4", titulo: "Python desde la terminal",
      objetivo: "Vas a poder ejecutar tus programas de Python desde la terminal y combinarlos con los comandos que ya conoces.",
      chuleta: [
        { t: "`python3 hola.py` ejecuta el programa guardado en `hola.py`. Es la misma idea que `bash hola.sh`: un programa lee tu archivo y hace lo que dice.", c: `$ cat hola.py
print("Hola desde Python")
$ python3 hola.py
Hola desde Python` },
        { t: "`python3 --version` dice qué versión tienes instalada. En muchos sistemas el comando `python`, a secas, no existe: hay que escribir `python3`.", c: `$ python3 --version
Python 3.12.3` },
        { t: "El flujo de trabajo: escribes con `nano hola.py`, guardas, ejecutas con `python3 hola.py`, lees el resultado o el error, corriges y vuelves a ejecutar." },
        { t: "`python3` sin archivo abre el intérprete interactivo: tras un mensaje de bienvenida aparece `>>>` y cada renglón de Python se ejecuta al momento. Sales con `exit()` o con Ctrl+D.", c: `$ python3
>>> 2 + 3
5
>>> exit()` },
        { t: "Las librerías de Python se instalan con `pip` dentro de un entorno virtual: una carpeta, `.venv`, con las de ese proyecto. El primer renglón lo crea, el segundo lo activa y el tercero instala. Fuera de un entorno, en Ubuntu `pip` se niega (`externally-managed-environment`), también con `sudo`: no lo fuerces. Si falta `venv`: `sudo apt install python3-venv`.", c: `$ python3 -m venv .venv
$ source .venv/bin/activate
$ pip install requests` },
      ],
      preguntas: [
        { id: "u108l4-1", tipo: "pares", q: "Une cada comando con lo que hace.",
          pares: [["python3 hola.py", "ejecuta el programa hola.py"], ["cat hola.py", "muestra el código sin ejecutarlo"], ["python3", "abre el intérprete interactivo"], ["python3 --version", "dice qué versión tienes instalada"]],
          por: "`python3` es el programa que entiende Python: con un archivo, lo ejecuta; sin nada, abre el intérprete interactivo; con `--version`, dice su versión. `cat` no ejecuta nada: solo muestra el código." },
        { id: "u108l4-2", tipo: "hueco", q: "Estás en tu carpeta personal. Completa con la ruta correcta para ejecutar el programa.",
          archivos: { "proyectos/hola.py": "print(\"Hola desde Python\")\n" },
          term: `$ ls
proyectos
$ ls proyectos
hola.py
$ python3 ___
Hola desde Python`,
          ops: ["hola.py", "/proyectos/hola.py", "proyectos/hola.py", "~/hola.py"], ok: 2, soloSim: true,
          por: "`python3` necesita la ruta del archivo, igual que `cat` o `cp`: desde tu carpeta personal es `proyectos/hola.py`. Con solo `hola.py` lo buscaría aquí y contestaría `No such file or directory`." },
        { id: "u108l4-3", tipo: "linea", q: "Ana usa Ubuntu. Toca el comando que le da error.",
          archivos: { "hola.py": "print(\"Hola\")\n" },
          codigo: `python3 --version
cat hola.py
python hola.py
python3 hola.py`,
          ok: 2, falla: true, soloSim: true,
          por: "En Ubuntu el comando se llama `python3`. `python`, a secas, no viene instalado: la terminal avisa que no lo encuentra (`not found`) y sugiere `python3`." },
        { id: "u108l4-4", tipo: "opcion", q: "Escribiste `python3` sin archivo y el prompt cambió a `>>>`. ¿Cómo vuelves a bash?",
          ops: ["Con `cd ..`, como al salir de una carpeta", "Con Ctrl+C, como al detener un comando", "Con `q`, como al salir de `man`", "Con `exit()` o con Ctrl+D, que cierran Python"], ok: 3, noCorre: true,
          por: "`>>>` es el intérprete interactivo de Python: ahí cada renglón es Python, no bash, así que `cd` no funciona. Se sale con `exit()` o Ctrl+D; Ctrl+C solo cancela lo que estabas escribiendo." },
        { id: "u108l4-5", tipo: "opcion", q: "Ejecutaste tu programa y salió esto. ¿Qué sigue?",
          term: `$ python3 hola.py
  File "/home/ana/hola.py", line 1
    print("Hola"
         ^
SyntaxError: '(' was never closed`,
          ops: ["Ejecutarlo de nuevo con `sudo`, porque es un problema de permisos", "Abrir `hola.py` con `nano`, cerrar el paréntesis y ejecutar otra vez", "Reinstalar Python con `apt`, porque la instalación quedó dañada", "Darle permiso de ejecución al archivo con `chmod +x hola.py`"], ok: 1, noCorre: true,
          por: "El mensaje viene de Python y habla de tu código: en el renglón 1 hay un paréntesis sin cerrar. La rutina de siempre es editar, guardar, ejecutar y leer; `sudo` no arregla errores de tu programa." },
        { id: "u108l4-6", tipo: "arma", q: "`reporte.txt` tiene el reporte de ayer. Ejecuta `reporte.py` y reemplaza ese contenido con lo que imprime.",
          archivos: { "reporte.py": "print(\"Reporte de hoy\")\nprint(\"Tareas: 3\")\n", "reporte.txt": "Reporte de ayer\n" },
          fichas: ["python3", "reporte.py", ">", "reporte.txt", ">>", "|"], solucion: "python3 reporte.py > reporte.txt",
          meta: { contenido: { "reporte.txt": "Reporte de hoy\nTareas: 3\n" } }, soloSim: true,
          por: "Un programa de Python es un comando más: `>` manda su salida a un archivo y reemplaza lo que había. `>>` la habría agregado después del reporte de ayer, y `|` conecta con otro comando, no con un archivo." },
        { id: "u108l4-7", tipo: "terminal", q: "`compras.py` imprime tu lista de compras. En un solo renglón, ejecútalo y muestra solo los renglones con `pan`.",
          archivos: { "compras.py": "print(\"pan blanco\")\nprint(\"leche\")\nprint(\"pan dulce\")\n" },
          meta: { salida: "pan blanco\npan dulce", usa: ["python3", "grep"] }, soloSim: true,
          solucion: ["python3 compras.py | grep pan"],
          pista: "Conecta la salida del programa con `grep` usando una tubería `|`.",
          por: "La tubería le pasa a `grep` lo que imprime tu programa, y `grep` deja solo los renglones con `pan`. Tus programas de Python se combinan con todo lo que ya sabes de la terminal." },
        { id: "u108l4-8", tipo: "opcion", q: "En Ubuntu, Ana quiere instalar la librería `requests` y `pip` se niega (mensaje resumido). ¿Qué le conviene hacer?",
          term: `$ pip install requests
error: externally-managed-environment`,
          ops: ["Repetirlo con `sudo` delante para que no se niegue", "Crear un entorno virtual, activarlo e instalar ahí", "Reinstalar Python con `apt`: seguro quedó dañado", "Escribir `pip3` en vez de `pip`, que sí tiene permiso"], ok: 1, noCorre: true,
          por: "Ubuntu protege el Python del sistema; con `sudo` se niega igual. Lo correcto es un entorno virtual: se crea una vez (`python3 -m venv .venv`), se activa en cada terminal nueva (`source .venv/bin/activate`) y ahí sí funciona `pip install requests`." },
      ],
    },
    {
      id: "u108l5", titulo: "Tu caja de herramientas",
      objetivo: "Vas a poder crear atajos con `alias`, recuperar comandos del historial y seguir practicando por tu cuenta.",
      chuleta: [
        { t: "`alias` crea un atajo: un nombre corto para un comando largo. Vale hasta que cierras la terminal.", c: `$ alias ll='ls -l'` },
        { t: "Para que un alias dure siempre, agrégalo al final de `~/.bashrc` con `nano ~/.bashrc`: bash lee ese archivo al abrir cada terminal, así que el alias aparece en la siguiente que abras. No lo escribas ahí con `>`: borrarías todo lo demás. Ubuntu ya trae algunos, como `ll`." },
        { t: "`history` lista los comandos que ya escribiste; Ctrl+R busca entre ellos mientras tecleas. `which` dice dónde vive un programa.", c: `$ which python3
/usr/bin/python3` },
        { t: "Hábitos que te cuidan: lee el comando completo antes de dar Enter, usa Tab para completar nombres, lee los mensajes de error y consulta `man comando` o `comando --help`." },
        { t: "Para seguir practicando en un Linux de verdad: WSL en Windows, una máquina virtual (Linux dentro de una ventana) o una Raspberry Pi. En una Mac, la app Terminal: casi todo funciona igual. Si un mensaje no es idéntico al de aquí, es normal: esta terminal imita a Ubuntu 24.04 y cada versión cambia detalles; los comandos son los mismos." },
      ],
      preguntas: [
        { id: "u108l5-1", tipo: "opcion", q: "Ana escribe `alias ll='ls -l'`. ¿Qué pasa cuando después escribe `ll`?",
          ops: ["Se ejecuta `ls -l`, como si lo hubiera escrito completo", "Se imprime el texto `ls -l`, sin ejecutar nada", "bash contesta `command not found`, porque `ll` no es un programa", "Se crea un archivo llamado `ll` con ese contenido"], ok: 0, noCorre: true,
          por: "Un alias es un atajo: bash cambia `ll` por `ls -l` antes de ejecutar. Conviene para los comandos largos que repites todos los días." },
        { id: "u108l5-2", tipo: "opcion", q: "Ana creó el alias `actualiza`, cerró la terminal y al abrirla de nuevo ya no existe. ¿Cómo logra que dure?",
          ops: ["Creándolo otra vez, ahora con `sudo` delante", "Dándole permiso con `chmod +x actualiza`", "Escribiendo el alias en el archivo `~/.bashrc`", "No se puede: todos los alias son temporales"], ok: 2, noCorre: true,
          por: "Un alias creado en la terminal vive solo en esa sesión. bash lee `~/.bashrc` cada vez que abres una terminal, así que lo que escribas ahí queda disponible siempre." },
        { id: "u108l5-3", tipo: "pares", q: "Une cada herramienta con la situación en que te ayuda.",
          pares: [["Ctrl+R", "recuperar un comando largo de ayer"], ["which python3", "saber dónde está instalado un programa"], ["man grep", "consultar las opciones de un comando"], ["Tab", "completar un nombre de archivo largo"], ["alias", "acortar un comando que usas a diario"]],
          por: "Ctrl+R busca en tu historial mientras tecleas, `which` muestra la ruta del programa que se va a ejecutar y `alias` acorta lo que repites. Tab y `man` te ahorran errores de dedo y dudas." },
        { id: "u108l5-4", tipo: "opcion", q: "Ana quería borrar solo `respaldo/viejo`, pero se le fue un espacio y un `*`. ¿Qué muestra el último `ls`?",
          archivos: { "fotos/": null, "fotos/gato.jpg": "", "notas.txt": "pan\n", "respaldo/": null, "respaldo/viejo/": null, "respaldo/viejo/a.txt": "x\n" },
          term: `$ ls
fotos  notas.txt  respaldo
$ rm -r respaldo/viejo *
$ ls`,
          ops: ["`fotos  notas.txt  respaldo`, igual que antes", "`fotos  notas.txt`, sin la carpeta `respaldo`", "Solo `notas.txt`: `rm -r` borra nada más carpetas", "Nada: la carpeta se quedó completamente vacía"], ok: 3, espera: "",
          por: "El espacio de más convierte al `*` en un argumento aparte: todo lo que hay en la carpeta, y `rm -r` lo borra sin preguntar ni usar papelera. Por eso se lee el comando completo antes de dar Enter." },
        { id: "u108l5-5", tipo: "opcion", q: "Quieres practicar en una terminal de verdad y tu computadora tiene Windows. ¿Qué te conviene?",
          ops: ["Usar el Símbolo del sistema: acepta estos mismos comandos", "Cambiar la extensión de tus archivos a `.sh`", "Nada sirve: Linux exige una computadora dedicada", "Instalar WSL, que pone un Linux real dentro de Windows"], ok: 3, noCorre: true,
          por: "WSL (Subsistema de Windows para Linux) pone un Linux completo, como Ubuntu, dentro de Windows; se instala con `wsl --install` desde PowerShell. En una Mac basta abrir la app Terminal: casi todo funciona igual, aunque ahí no existe `apt`." },
        { id: "u108l5-6", tipo: "terminal", soloSim: true,
          q: "Antes de usar un programa conviene saber cuál se va a ejecutar. Muestra en qué carpeta vive `python3`.",
          archivos: {},
          meta: { salida: "/usr/bin/python3", usa: ["which"] },
          solucion: ["which python3"],
          pista: "Es el comando que dice dónde vive un programa: en inglés pregunta «¿cuál?». Después va el nombre del programa.",
          por: "`which` busca el programa en las carpetas de `$PATH` y muestra la ruta del que se va a ejecutar: `/usr/bin/python3`. Si no responde nada, ese comando no está instalado o es un alias." },
        { id: "u108l5-7", tipo: "terminal", q: "Crea la carpeta `scripts`, mueve ahí `hola.sh` y ejecútalo con `bash`.",
          archivos: { "hola.sh": "#!/bin/bash\necho \"Hola otra vez\"\n" },
          meta: { esArchivo: ["scripts/hola.sh"], noExiste: ["hola.sh"], salida: "Hola otra vez", usa: ["bash"] },
          solucion: ["mkdir scripts", "mv hola.sh scripts/", "bash scripts/hola.sh"],
          pista: "Tres pasos: `mkdir`, `mv` y al final `bash` con la ruta del script dentro de la carpeta.",
          por: "`mkdir` crea la carpeta, `mv` cambia el script de lugar y `bash scripts/hola.sh` lo ejecuta usando su ruta. Tener los scripts juntos en una carpeta es una costumbre que ahorra búsquedas." },
      ],
    },
    {
      id: "u108l6", titulo: "Misión: automatiza tu día", mision: true,
      objetivo: "Vas a poder crear un script desde cero, darle permiso, ejecutarlo con y sin argumentos y cerrar el día con un programa de Python.",
      chuleta: [
        { t: "Ana quiere preparar su carpeta de trabajo cada mañana con un solo comando. Lo va a lograr con un script, `prepara.sh`, y cerrará el día con un programa de Python." },
        { t: "Un script se puede escribir desde la terminal: `>` crea el archivo con el primer renglón y `>>` agrega los siguientes. Usa comillas simples para que bash no toque el texto.", c: `$ echo '#!/bin/bash' > saludo.sh
$ echo 'echo Hola' >> saludo.sh` },
        { t: "El permiso se da una sola vez con `chmod +x prepara.sh`; después se ejecuta con `./prepara.sh`. Lo que escribas a continuación llega al script como `$1`." },
        { t: "Un programa de Python se ejecuta con `python3 archivo.py`. Su salida se puede guardar con `>` o agregar al final de un archivo con `>>`." },
      ],
      preguntas: [
        { id: "u108l6-1", tipo: "terminal", q: "Ana quiere un script que prepare su día. Crea `prepara.sh` con dos renglones: `#!/bin/bash` y `mkdir trabajo`.",
          archivos: {},
          meta: { contenido: { "prepara.sh": "#!/bin/bash\nmkdir trabajo\n" } },
          solucion: ["echo '#!/bin/bash' > prepara.sh", "echo 'mkdir trabajo' >> prepara.sh"],
          pista: "El primer renglón va con `echo '…' > prepara.sh`; el segundo, con `>>` para agregarlo sin borrar el primero. Usa comillas simples. Con menos símbolos: `nano prepara.sh`, escribes los dos renglones, guardas y sales.",
          por: "`>` crea el archivo con el primer renglón y `>>` agrega el segundo. Las comillas simples hacen falta: sin comillas, bash toma el `#` como comentario y no crea nada; con comillas dobles se queja del `!` con `event not found`." },
        { id: "u108l6-2", tipo: "terminal", q: "Ana terminó el script con `nano`. Dale permiso de ejecución para todos, y así podrá llamarlo con `./`.",
          archivos: { "prepara.sh": "#!/bin/bash\n# prepara la carpeta de trabajo\nmkdir trabajo\ntouch trabajo/plan.txt\necho \"Carpeta lista\"\n" },
          muestra: `#!/bin/bash
# prepara la carpeta de trabajo
mkdir trabajo
touch trabajo/plan.txt
echo "Carpeta lista"`, rotulo: "prepara.sh",
          meta: { modo: { "prepara.sh": "755" } },
          solucion: ["chmod +x prepara.sh"],
          pista: "El permiso de ejecución es la `x` y se agrega con `+`. Sin letra delante vale para dueña, grupo y otros.",
          por: "`chmod +x` agrega el permiso de ejecución: el archivo pasa de `-rw-r--r--` a `-rwxr-xr-x` (755). Se hace una sola vez; el permiso se queda." },
        { id: "u108l6-3", tipo: "terminal", q: "Ejecuta `prepara.sh` con `./` y después muestra con `ls` lo que quedó dentro de `trabajo`.",
          archivos: { "prepara.sh": "#!/bin/bash\n# prepara la carpeta de trabajo\nmkdir trabajo\ntouch trabajo/plan.txt\necho \"Carpeta lista\"\n" }, modos: { "prepara.sh": "755" },
          muestra: `#!/bin/bash
# prepara la carpeta de trabajo
mkdir trabajo
touch trabajo/plan.txt
echo "Carpeta lista"`, rotulo: "prepara.sh",
          meta: { esArchivo: ["trabajo/plan.txt"], salidaContiene: "plan.txt", usa: ["ls"], hizo: ["prepara.sh"] },
          solucion: ["./prepara.sh", "ls trabajo"],
          pista: "Primero `./prepara.sh`; después `ls` con el nombre de la carpeta.",
          por: "`./prepara.sh` corrió los comandos del script en orden: creó la carpeta, creó el archivo y avisó. Revisar con `ls` confirma que hizo lo que esperabas." },
        { id: "u108l6-4", tipo: "terminal", q: "Ana mejoró el script: ahora recibe el nombre de la carpeta como argumento. Úsalo para crear `lunes` y `martes`.",
          archivos: { "prepara.sh": "#!/bin/bash\nmkdir \"$1\"\necho \"Plan de $1\" > \"$1/plan.txt\"\necho \"Carpeta $1 lista\"\n", "trabajo/plan.txt": "" }, modos: { "prepara.sh": "755" },
          muestra: `#!/bin/bash
mkdir "$1"
echo "Plan de $1" > "$1/plan.txt"
echo "Carpeta $1 lista"`, rotulo: "prepara.sh",
          meta: { contenido: { "lunes/plan.txt": "Plan de lunes\n", "martes/plan.txt": "Plan de martes\n" } },
          solucion: ["./prepara.sh lunes", "./prepara.sh martes"],
          pista: "El script solo usa `$1`: ejecútalo una vez por cada carpeta, con el nombre después del script. Si te animas, hazlo con un `for`.",
          por: "Cada vez, la palabra que escribes llega como `$1`: por eso un mismo script sirve para cualquier día. Y con un `for` sale en un renglón: `for d in lunes martes; do ./prepara.sh $d; done`." },
        { id: "u108l6-5", tipo: "terminal", q: "Fin del día. Agrega lo que imprime `cierre.py` al final de `lunes/plan.txt`, sin borrar lo que ya tiene.",
          archivos: { "cierre.py": "print(\"Listo por hoy\")\nprint(\"Buen trabajo, Ana\")\n", "lunes/plan.txt": "Plan de lunes\n", "martes/plan.txt": "Plan de martes\n", "prepara.sh": "#!/bin/bash\nmkdir \"$1\"\necho \"Plan de $1\" > \"$1/plan.txt\"\necho \"Carpeta $1 lista\"\n", "trabajo/plan.txt": "" }, modos: { "prepara.sh": "755" },
          meta: { contenido: { "lunes/plan.txt": "Plan de lunes\nListo por hoy\nBuen trabajo, Ana\n" } }, soloSim: true,
          solucion: ["python3 cierre.py >> lunes/plan.txt"],
          pista: "Ejecuta el programa con `python3` y manda su salida al archivo con la redirección que agrega, no con la que reemplaza.",
          por: "`>>` agrega al final lo que imprime `cierre.py`; con un solo `>` se habría borrado el plan. Y con esto terminas el curso: ya sabes moverte por las carpetas, buscar en archivos, conectar comandos, cuidar permisos, instalar programas y escribir scripts." },
      ],
    },
  ],
});
