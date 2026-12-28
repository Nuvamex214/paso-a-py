// Unidad 1: Hola, mundo. Refuerza el capítulo "Hello World" de Codédex (ejercicios 1 a 5).
//
// Campos de una pregunta:
//   tipo: "opcion" | "hueco" | "orden" | "linea" | "pares" | "escribe"
//   q: enunciado. por: explicación que se muestra al contestar.
//   codigo: código que se muestra. muestra: salida, dibujo o mensaje que se muestra
//   (rotulo cambia su etiqueta). En una chuleta, c es código y m es un mensaje tal cual.
//   ops + ok: opciones y posición de la correcta.
//   salida: las opciones son salidas del programa. opsCodigo: las opciones son código.
//   El resto (error, espera, casos, teclado, pre, post, soloCorre, soloImprime, prefijo,
//   sufijo, chk, renglon, noCorre, libre) lo usa herramientas/verificar.py para comprobar las
//   respuestas ejecutando el código en Python de verdad.
// Los id no se cambian nunca: el progreso guardado depende de ellos.
window.PASO = window.PASO || { unidades: [] };
window.PASO.unidades.push({
  id: "u1",
  titulo: "Hola, mundo",
  sub: "print(), comillas y comentarios",
  lecciones: [
    {
      id: "u1l1",
      titulo: "print() y las comillas",
      refuerza: "Ejercicio 2, Hello World",
      chuleta: [
        { t: "`print()` hace que el programa hable: muestra un mensaje en la terminal.", c: `print('Hola')` },
        { t: "El texto va entre comillas, simples `'` o dobles `\"`. La que abre y la que cierra tienen que ser iguales." },
        { t: "Lo que aparece en pantalla se llama salida (output). Las comillas no se imprimen." },
      ],
      preguntas: [
        {
          id: "u1l1-1", tipo: "opcion", q: "¿Qué imprime este código?",
          codigo: `print('Hola, mundo')`,
          ops: ["Hola, mundo", "'Hola, mundo'", "print(Hola, mundo)", "No imprime nada"], ok: 0, salida: true,
          por: "Las comillas solo marcan dónde empieza y dónde termina el texto. No forman parte de la salida.",
        },
        {
          id: "u1l1-2", tipo: "hueco", q: "Completa el renglón para que muestre el saludo.",
          codigo: `___('Buenos días')`,
          ops: ["print", "imprimir", "say", "echo"], ok: 0, espera: "Buenos días",
          por: "La función para mostrar mensajes se llama `print`, siempre en minúsculas.",
        },
        {
          id: "u1l1-3", tipo: "opcion", q: "¿Cuál de estos renglones corre sin error?",
          ops: ["print('Hola')", "print(\"Hola')", "print(Hola)", "Print('Hola')"], ok: 0, opsCodigo: true, soloCorre: true,
          por: "Las comillas deben ser del mismo tipo, el texto necesita comillas y `print` va en minúsculas: Python distingue mayúsculas de minúsculas.",
        },
        {
          id: "u1l1-4", tipo: "linea", q: "Toca el renglón que tiene el error.",
          codigo: `print('Uno')
print("Dos')
print('Tres')`,
          ok: 1, error: "SyntaxError",
          por: "El renglón 2 abre con comillas dobles y cierra con una simple. Python no encuentra el final del texto y marca SyntaxError.",
        },
        {
          id: "u1l1-5", tipo: "opcion", q: "¿Cómo se llama lo que un programa muestra en la terminal?",
          ops: ["Salida (output)", "Entrada (input)", "Comentario", "Variable"], ok: 0,
          por: "Lo que el programa muestra es su salida. La entrada es lo que la persona le escribe al programa.",
        },
        {
          id: "u1l1-6", tipo: "escribe", q: "Escribe exactamente lo que imprime.",
          codigo: `print("Python")`,
          resp: "Python",
          por: "Se imprime el texto sin las comillas. Da igual si usaste simples o dobles.",
        },
        {
          id: "u1l1-7", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print('3 + 4')`,
          ops: ["3 + 4", "7", "'3 + 4'", "Error"], ok: 0, salida: true,
          por: "Todo lo que va entre comillas es texto, así que Python no hace la suma. Sin comillas, `print(3 + 4)` sí imprime 7.",
        },
        {
          id: "u1l1-8", tipo: "orden", q: "Arma el renglón que imprime Listo.",
          piezas: ["print", "(", "'Listo'", ")"], junta: "print('Listo')", espera: "Listo",
          por: "Primero el nombre de la función, luego el paréntesis que abre, el texto entre comillas y el paréntesis que cierra.",
        },
      ],
    },
    {
      id: "u1l2",
      titulo: "Renglón por renglón",
      refuerza: "Ejercicio 3, Pattern",
      chuleta: [
        { t: "Python ejecuta el código de arriba hacia abajo, un renglón a la vez." },
        { t: "Cada `print()` escribe en un renglón nuevo.", c: `print('Uno')
print('Dos')` },
        { t: "Para dibujar con texto, usa un `print()` por cada renglón del dibujo." },
      ],
      preguntas: [
        {
          id: "u1l2-1", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print('A')
print('B')
print('C')`,
          ops: ["A\nB\nC", "C\nB\nA", "A B C", "ABC"], ok: 0, salida: true,
          por: "Python lee de arriba hacia abajo y cada `print()` empieza un renglón nuevo.",
        },
        {
          id: "u1l2-2", tipo: "orden", q: "Ordena los renglones para que la salida sea esta.",
          muestra: "1\n2\n3",
          lineas: ["print('1')", "print('2')", "print('3')"], espera: "1\n2\n3",
          por: "El orden de la salida es el orden en que están escritos los `print()`.",
        },
        {
          id: "u1l2-3", tipo: "opcion", q: "¿Cuántos renglones imprime este programa?",
          codigo: `print('Hola')
print('¿Cómo estás?')
print('Adiós')`,
          ops: ["3", "1", "2", "4"], ok: 0, espera: "Hola\n¿Cómo estás?\nAdiós",
          por: "Hay tres `print()` y cada uno escribe su propio renglón.",
        },
        {
          id: "u1l2-4", tipo: "opcion", q: "¿Qué dibujo imprime?",
          codigo: `print('  *')
print(' ***')
print('*****')`,
          ops: ["  *\n ***\n*****", "*****\n ***\n  *", "*\n***\n*****", "  * *** *****"], ok: 0, salida: true,
          por: "Los espacios dentro de las comillas también se imprimen. Por eso cada renglón queda recorrido y se forma el triángulo.",
        },
        {
          id: "u1l2-5", tipo: "opcion", q: "Tienes dos `print()` con textos distintos y los cambias de lugar. ¿Qué pasa con la salida?",
          ops: ["Los renglones salen en el nuevo orden", "Sale igual que antes", "Da error", "Solo se imprime el primero"], ok: 0,
          por: "Python siempre va de arriba hacia abajo. Si cambias el orden del código, cambia el orden de la salida.",
        },
        {
          id: "u1l2-6", tipo: "escribe", q: "¿Qué aparece en el segundo renglón de la salida?",
          codigo: `print('Hola')
print('Py')`,
          resp: "Py", renglon: 2,
          por: "El primer `print()` escribe Hola y el segundo escribe Py debajo.",
        },
        {
          id: "u1l2-7", tipo: "opcion", q: "¿Qué pasa si escribes dos instrucciones pegadas en el mismo renglón?",
          codigo: `print('Hola') print('Adiós')`,
          ops: ["Da SyntaxError", "Imprime Hola y Adiós en un renglón", "Imprime Hola y Adiós en dos renglones", "Solo imprime Hola"], ok: 0, error: "SyntaxError",
          por: "Cada instrucción va en su propio renglón. Si las pegas, Python no sabe dónde termina una y empieza la otra.",
        },
        {
          id: "u1l2-8", tipo: "opcion", q: "Quieres imprimir este dibujo. ¿Cuántos `print()` es lo más sencillo usar?",
          muestra: "      1\n    2 3\n  4 5 6\n7 8 9 10", rotulo: "Dibujo",
          ops: ["4", "1", "10", "2"], ok: 0,
          por: "Un `print()` por renglón. El dibujo tiene 4 renglones, así que van 4.",
        },
      ],
    },
    {
      id: "u1l3",
      titulo: "Comentarios y comillas dentro del texto",
      refuerza: "Ejercicios 4 y 5, Initials y Snail Mail",
      chuleta: [
        { t: "`#` crea un comentario. Python ignora todo lo que está a la derecha del `#` en ese renglón, salvo que el `#` esté dentro de comillas.", c: `# Esto es una nota
print('Hola')  # esto también` },
        { t: "Sirven para explicar tu código, o para apagar un renglón sin borrarlo." },
        { t: "Para poner una comilla simple dentro de un texto con comillas simples, escríbela con diagonal invertida: `\\'`. También puedes usar comillas dobles por fuera.", c: `print('It\\'s ok')
print("It's ok")` },
      ],
      preguntas: [
        {
          id: "u1l3-1", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `# Saludo
print('Hola')`,
          ops: ["Hola", "# Saludo\nHola", "Saludo\nHola", "Error"], ok: 0, salida: true,
          por: "El renglón que empieza con `#` es un comentario. Python lo salta completo.",
        },
        {
          id: "u1l3-2", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print('Uno')
# print('Dos')
print('Tres')`,
          ops: ["Uno\nTres", "Uno\nDos\nTres", "Uno", "Error"], ok: 0, salida: true,
          por: "El `#` al inicio apaga ese `print()`. Es un truco útil para probar tu programa sin borrar código.",
        },
        {
          id: "u1l3-3", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print('Hola')  # saluda`,
          ops: ["Hola", "Hola  # saluda", "No imprime nada", "Error"], ok: 0, salida: true,
          por: "Lo que está antes del `#` sí se ejecuta. Solo se ignora lo que queda a su derecha.",
        },
        {
          id: "u1l3-4", tipo: "hueco", q: "Convierte el primer renglón en un comentario.",
          codigo: `___ Este programa saluda
print('Listo')`,
          ops: ["#", "//", "--", "**"], ok: 0, espera: "Listo",
          por: "En Python los comentarios empiezan con `#`. Las dos diagonales `//` son de otros lenguajes.",
        },
        {
          id: "u1l3-5", tipo: "opcion", q: "¿Cuál renglón imprime It's time sin error?",
          ops: ["print('It\\'s time')", "print('It's time')", "print(It's time)", "print('It/'s time')"], ok: 0, opsCodigo: true, soloCorre: true, espera: "It's time",
          por: "La diagonal invertida `\\` le avisa a Python que esa comilla es parte del texto y no el final. También funciona `print(\"It's time\")`.",
        },
        {
          id: "u1l3-6", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print("Dijo 'hola'")`,
          ops: ["Dijo 'hola'", "Dijo hola", "\"Dijo 'hola'\"", "Error"], ok: 0, salida: true,
          por: "Dentro de comillas dobles, las comillas simples son texto normal y se imprimen.",
        },
        {
          id: "u1l3-7", tipo: "linea", q: "Toca el renglón que tiene el error.",
          codigo: `# Mi programa
print('Inicio')
Esto es una nota
print('Fin')`,
          ok: 2, error: "SyntaxError",
          por: "Al renglón 3 le falta el `#`. Sin él, Python intenta ejecutar la nota como si fuera código.",
        },
        {
          id: "u1l3-8", tipo: "opcion", q: "¿Para qué sirve un comentario?",
          ops: ["Para explicar el código a quien lo lee", "Para mostrar texto en la terminal", "Para guardar un dato", "Para repetir código"], ok: 0,
          por: "Los comentarios son notas para las personas. Python no los ejecuta ni los imprime.",
        },
        {
          id: "u1l3-9", tipo: "opcion", q: "Fíjate en la diagonal invertida. ¿Qué imprime?",
          codigo: `print('I\\'m here')`,
          ops: ["I'm here", "I\\'m here", "Im here", "Error"], ok: 0, salida: true,
          por: "La diagonal invertida no se imprime. Solo le avisa a Python que la comilla que sigue es parte del texto y no el final.",
        },
        {
          id: "u1l3-10", tipo: "opcion", q: "En este renglón hay dos `#`. ¿Qué imprime?",
          codigo: `print('Depto #5')  # dirección`,
          ops: ["Depto #5", "Depto", "Depto #5  # dirección", "Error"], ok: 0, salida: true,
          por: "El `#` que está dentro de las comillas es texto normal y se imprime. Solo el `#` que queda fuera de las comillas empieza un comentario.",
        },
      ],
    },
  ],
});
