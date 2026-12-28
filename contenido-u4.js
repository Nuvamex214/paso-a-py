// Unidad 4: Ciclos. Refuerza el capítulo "Loops" de Codédex (ejercicios 17 a 21 y su artículo bonus).
window.PASO = window.PASO || { unidades: [] };
window.PASO.unidades.push({
  id: "u4",
  titulo: "Ciclos",
  sub: "while, for, range() y textos con variables",
  lecciones: [
    {
      id: "u4l1",
      titulo: "while: repite mientras se cumpla",
      refuerza: "Ejercicios 17 y 18, Enter PIN y Guess Number",
      chuleta: [
        { t: "`while condición:` repite su bloque una y otra vez mientras la condición sea `True`.", c: `intentos = 0
while intentos < 3:
  print('Vuelta')
  intentos += 1` },
        { t: "La condición se revisa antes de cada vuelta. Cuando da `False`, el ciclo termina y el programa sigue con lo de abajo." },
        { t: "Algo dentro del ciclo tiene que cambiar la condición. Si no, nunca termina: es un ciclo infinito." },
      ],
      preguntas: [
        {
          id: "u4l1-1", tipo: "escribe", q: "¿Cuántas veces se imprime Hola?",
          codigo: `n = 0
while n < 3:
  print('Hola')
  n += 1`,
          resp: "3", chk: "lineas",
          por: "`n` empieza en 0 y sube de uno en uno. Cuando llega a 3, la condición `n < 3` ya es `False` y el ciclo termina.",
          tabla: { cols: ["Vuelta", "n al entrar", "¿n < 3?", "n al salir"], filas: [["1", "0", "Sí", "1"], ["2", "1", "Sí", "2"], ["3", "2", "Sí", "3"], ["", "3", "No: termina", ""]] },
        },
        {
          id: "u4l1-2", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `n = 1
while n <= 3:
  print(n)
  n += 1`,
          ops: ["1\n2\n3", "1\n2", "0\n1\n2\n3", "1\n2\n3\n4"], ok: 0, salida: true,
          por: "Empieza en 1 y repite mientras `n` sea menor o igual que 3. Cuando `n` llega a 4, se detiene sin imprimirlo.",
        },
        {
          id: "u4l1-3", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `n = 10
while n < 5:
  print(n)
  n += 1
print('Listo')`,
          ops: ["Listo", "10\nListo", "No imprime nada", "10\n11\n12\nListo"], ok: 0, salida: true,
          por: "10 no es menor que 5, así que la condición es `False` desde el principio y el bloque no corre ni una vez.",
        },
        {
          id: "u4l1-4", tipo: "opcion", q: "¿Qué pasa al ejecutar esto?",
          codigo: `n = 0
while n < 3:
  print('Hola')`,
          noCorre: true,
          ops: ["Imprime Hola sin parar", "Imprime Hola 3 veces", "Imprime Hola 1 vez", "Da error"], ok: 0,
          por: "Nada dentro del ciclo cambia a `n`, así que `n < 3` siempre es `True`. Faltó `n += 1`.",
        },
        {
          id: "u4l1-5", tipo: "hueco", q: "El cajero debe seguir preguntando mientras el PIN sea distinto de 1234.",
          codigo: `pin = 0
while pin ___ 1234:
  pin = int(input('PIN: '))
print('PIN aceptado')`,
          teclado: ["1111", "1234"],
          ops: ["!=", "==", "=", ">"], ok: 0, espera: "PIN aceptado",
          por: "`!=` significa distinto de. Mientras el PIN no sea 1234, el ciclo vuelve a preguntar.",
        },
        {
          id: "u4l1-6", tipo: "escribe", q: "Sigue el valor de `x`. ¿Qué imprime al final?",
          codigo: `x = 10
while x > 0:
  x -= 4
print(x)`,
          resp: "-2",
          por: "La condición se revisa antes de cada vuelta. Con `x` en 2 todavía entra, resta 4 y queda en -2.",
          tabla: { cols: ["Revisión", "x", "¿x > 0?"], filas: [["1", "10", "Sí: x pasa a 6"], ["2", "6", "Sí: x pasa a 2"], ["3", "2", "Sí: x pasa a -2"], ["4", "-2", "No: termina"]] },
        },
        {
          id: "u4l1-7", tipo: "orden", q: "Ordena la cuenta regresiva para que la salida sea esta.",
          muestra: "3\n2\n1\n¡Despegue!",
          lineas: ["cuenta = 3", "while cuenta > 0:", "  print(cuenta)", "  cuenta -= 1", "print('¡Despegue!')"], espera: "3\n2\n1\n¡Despegue!",
          por: "Dentro del ciclo, primero se imprime y luego se resta. El último `print()` no lleva sangría porque va después del ciclo.",
        },
        {
          id: "u4l1-8", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `intentos = 0
while intentos < 5:
  intentos += 2
print(intentos)`,
          ops: ["6", "5", "4", "8"], ok: 0, salida: true,
          por: "Sube de 2 en 2. Con 4 todavía entra al ciclo y pasa a 6. Ahí la condición ya es `False`.",
          tabla: { cols: ["Revisión", "intentos", "¿intentos < 5?"], filas: [["1", "0", "Sí: pasa a 2"], ["2", "2", "Sí: pasa a 4"], ["3", "4", "Sí: pasa a 6"], ["4", "6", "No: termina"]] },
        },
        {
          id: "u4l1-9", tipo: "opcion", q: "En el juego de adivinar el número, ¿cuándo se detiene este ciclo?",
          codigo: `while guess != 6 and tries < 5:`,
          noCorre: true,
          ops: ["Cuando adivina el 6 o se acaban los 5 intentos", "Solo cuando adivina el 6, sin importar los intentos", "Solo cuando se acaban los 5 intentos, aunque adivine", "Nunca, porque las dos condiciones no fallan a la vez"], ok: 0,
          por: "Con `and`, el ciclo sigue solo si las dos condiciones son `True`. En cuanto una falla, se detiene.",
        },
      ],
    },
    {
      id: "u4l6",
      titulo: "while con input() y contadores",
      refuerza: "Ejercicios 17 y 18, Enter PIN y Guess Number",
      chuleta: [
        { t: "Para repetir una pregunta hasta que llegue la respuesta esperada, pide el dato antes del ciclo y vuelve a pedirlo adentro.", c: `pin = int(input('PIN: '))
while pin != 1234:
  pin = int(input('PIN: '))` },
        { t: "Un contador limita los intentos: súmale 1 en cada vuelta y ponlo en la condición con `and`.", c: `while guess != 6 and tries < 5:` },
        { t: "`while` se parece a `if`, pero `if` revisa su condición una sola vez y `while` la vuelve a revisar después de cada vuelta. A cada vuelta se le llama iteración." },
      ],
      preguntas: [
        {
          id: "u4l6-1", tipo: "opcion", q: "La persona escribe 1111 y después 1234. ¿Qué imprime?",
          codigo: `pin = int(input('PIN: '))
while pin != 1234:
  print('PIN incorrecto')
  pin = int(input('PIN: '))
print('Bienvenido')`,
          teclado: ["1111", "1234"],
          ops: ["PIN incorrecto\nBienvenido", "PIN incorrecto\nPIN incorrecto\nBienvenido", "Bienvenido", "PIN incorrecto"], ok: 0, salida: true,
          por: "Con 1111 la condición `pin != 1234` es `True`: entra, avisa y vuelve a preguntar. Con 1234 la condición ya es `False`, el ciclo termina y corre el renglón sin sangría.",
        },
        {
          id: "u4l6-2", tipo: "opcion", q: "Aquí dice `if`, no `while`. ¿Qué imprime?",
          codigo: `n = 0
if n < 3:
  print(n)
  n += 1`,
          ops: ["0", "0\n1\n2", "1", "No imprime nada"], ok: 0, salida: true,
          por: "Un `if` revisa su condición una sola vez: entra, imprime 0 y sigue de largo. Con `while` habría vuelto a revisar y habría impreso 0, 1 y 2.",
        },
        {
          id: "u4l6-3", tipo: "hueco", q: "A este ciclo le falta un renglón y por eso nunca termina. Complétalo para que imprima 0, 1 y 2.",
          codigo: `n = 0
while n < 3:
  print(n)
  ___`,
          ops: ["n += 1", "n -= 1", "n = 0", "n < 3"], ok: 0, espera: "0\n1\n2",
          por: "Algo dentro del ciclo tiene que acercar a `n` al 3. Con `n += 1` sube en cada vuelta hasta que `n < 3` da `False`. Las otras opciones dejan a `n` igual o la alejan, y el ciclo no acaba.",
        },
        {
          id: "u4l6-4", tipo: "escribe", q: "El número secreto es 6 y hay 3 intentos. La persona escribe 2, luego 9 y luego 4. ¿Qué imprime?",
          codigo: `guess = 0
tries = 0
while guess != 6 and tries < 3:
  guess = int(input('Adivina: '))
  tries += 1
print(tries)`,
          teclado: ["2", "9", "4"],
          resp: "3",
          por: "Nunca adivina, así que `guess != 6` sigue siendo `True`. Lo que detiene el ciclo es el contador: cuando `tries` llega a 3, `tries < 3` da `False`, y con `and` basta una condición falsa para terminar.",
          tabla: { cols: ["Revisión", "guess", "tries", "¿Sigue?"], filas: [["1", "0", "0", "Sí"], ["2", "2", "1", "Sí"], ["3", "9", "2", "Sí"], ["4", "4", "3", "No: tries < 3 es False"]] },
        },
        {
          id: "u4l6-5", tipo: "escribe", q: "La persona escribe 4, luego 5 y luego 0. ¿Qué imprime?",
          codigo: `total = 0
n = int(input('Número: '))
while n != 0:
  total += n
  n = int(input('Número: '))
print(total)`,
          teclado: ["4", "5", "0"],
          resp: "9",
          por: "El ciclo suma cada número a `total` y vuelve a preguntar. Cuando llega el 0, la condición `n != 0` da `False` y ya no se suma nada más.",
          tabla: { cols: ["Revisión", "n", "total", "¿n != 0?"], filas: [["1", "4", "0", "Sí: total pasa a 4"], ["2", "5", "4", "Sí: total pasa a 9"], ["3", "0", "9", "No: termina"]] },
        },
        {
          id: "u4l6-6", tipo: "opcion", q: "En programación, ¿qué significa iterar?",
          ops: ["Repetir un bloque de código", "Guardar un valor en una variable", "Elegir entre dos caminos", "Detener el programa"], ok: 0,
          por: "Iterar es repetir. A cada vuelta de un ciclo se le llama una iteración.",
        },
      ],
    },
    {
      id: "u4l2",
      titulo: "for y range()",
      refuerza: "Ejercicio 19, Detention",
      chuleta: [
        { t: "`for i in range(5):` repite su bloque 5 veces. En cada vuelta, `i` vale 0, 1, 2, 3 y 4.", c: `for i in range(5):
  print(i)` },
        { t: "`range(n)` empieza en 0 y termina uno antes de `n`. El `n` nunca sale." },
        { t: "Usa `for` cuando sabes cuántas vueltas quieres. Usa `while` cuando depende de una condición." },
      ],
      preguntas: [
        {
          id: "u4l2-1", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `for i in range(3):
  print(i)`,
          ops: ["0\n1\n2", "1\n2\n3", "0\n1\n2\n3", "3"], ok: 0, salida: true,
          por: "`range(3)` da 0, 1 y 2. Empieza en 0 y el 3 no se incluye.",
        },
        {
          id: "u4l2-2", tipo: "escribe", q: "¿Cuántas veces se imprime la frase?",
          codigo: `for i in range(100):
  print('No usaré el celular en clase')`,
          resp: "100", chk: "lineas",
          por: "`range(100)` da 100 números, del 0 al 99. Una vuelta por cada uno.",
        },
        {
          id: "u4l2-3", tipo: "escribe", q: "¿Cuál es el último número que imprime?",
          codigo: `for i in range(6):
  print(i)`,
          resp: "5", renglon: -1,
          por: "`range(6)` va del 0 al 5. El 6 no sale porque `range()` termina uno antes.",
        },
        {
          id: "u4l2-4", tipo: "orden", q: "Arma el inicio de un ciclo que da 4 vueltas.",
          piezas: ["for", "i", "in", "range(4)", ":"], junta: "for i in range(4):", post: "\n  pass",
          por: "Se lee así: para cada `i` dentro de `range(4)`. Y como todo bloque, el renglón termina con dos puntos.",
        },
        {
          id: "u4l2-5", tipo: "opcion", q: "Sigue el valor de `total`. ¿Qué imprime?",
          codigo: `total = 0
for i in range(4):
  total += i
print(total)`,
          ops: ["6", "10", "4", "3"], ok: 0, salida: true,
          por: "`i` vale 0, 1, 2 y 3. Sumados dan 6. El 4 no entra.",
          tabla: { cols: ["i", "total"], filas: [["0", "0"], ["1", "1"], ["2", "3"], ["3", "6"]] },
        },
        {
          id: "u4l2-6", tipo: "linea", q: "Toca el renglón que tiene el error.",
          codigo: `for i in range(3)
  print(i)`,
          ok: 0, error: "SyntaxError",
          por: "Al renglón del `for` le faltan los dos puntos `:` al final.",
        },
        {
          id: "u4l2-7", tipo: "opcion", q: "Fíjate en la sangría. ¿Qué imprime?",
          codigo: `for i in range(3):
  print('Py')
print('Fin')`,
          ops: ["Py\nPy\nPy\nFin", "Py\nFin\nPy\nFin\nPy\nFin", "Py\nFin", "Fin"], ok: 0, salida: true,
          por: "Solo `print('Py')` está dentro del ciclo. `print('Fin')` no tiene sangría y corre una vez, al terminar.",
        },
        {
          id: "u4l2-8", tipo: "opcion", q: "¿Cuándo conviene más un `for` que un `while`?",
          ops: ["Cuando sabes cuántas veces quieres repetir", "Cuando no sabes cuándo va a terminar", "Cuando quieres repetir para siempre", "Cuando no quieres repetir nada"], ok: 0,
          por: "Con `for` y `range()` dices de entrada cuántas vueltas son. El `while` es para repetir hasta que algo cambie.",
        },
        {
          id: "u4l2-9", tipo: "orden", q: "Ordena para que imprima Vuelta tres veces y al final Terminé.",
          lineas: ["for i in range(3):", "  print('Vuelta')", "print('Terminé')"], espera: "Vuelta\nVuelta\nVuelta\nTerminé",
          por: "El renglón con sangría es el que se repite. El que no tiene sangría va después del ciclo.",
        },
      ],
    },
    {
      id: "u4l3",
      titulo: "range() con inicio, fin y paso",
      refuerza: "Ejercicio 19, Detention",
      chuleta: [
        { t: "`range(inicio, fin)` empieza en inicio y termina uno antes de fin.", c: `for i in range(2, 6):
  print(i)   # 2, 3, 4, 5` },
        { t: "`range(inicio, fin, paso)` avanza de paso en paso: `range(0, 20, 5)` da 0, 5, 10, 15." },
        { t: "Con paso negativo cuenta hacia atrás: `range(5, 0, -1)` da 5, 4, 3, 2, 1. El fin nunca se incluye." },
      ],
      preguntas: [
        {
          id: "u4l3-1", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `for i in range(2, 5):
  print(i)`,
          ops: ["2\n3\n4", "2\n3\n4\n5", "3\n4\n5", "2\n5"], ok: 0, salida: true,
          por: "Empieza en 2 y termina uno antes de 5.",
        },
        {
          id: "u4l3-2", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `for i in range(0, 10, 3):
  print(i)`,
          ops: ["0\n3\n6\n9", "0\n3\n6", "3\n6\n9", "0\n3\n6\n9\n12"], ok: 0, salida: true,
          por: "Avanza de 3 en 3 desde 0. El 9 sí sale porque es menor que 10; el 12 ya se pasa.",
        },
        {
          id: "u4l3-3", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `for i in range(3, 0, -1):
  print(i)
print('¡Despegue!')`,
          ops: ["3\n2\n1\n¡Despegue!", "3\n2\n1\n0\n¡Despegue!", "1\n2\n3\n¡Despegue!", "¡Despegue!"], ok: 0, salida: true,
          por: "Con paso -1 cuenta hacia atrás desde 3. Se detiene antes de llegar al 0, porque el fin no se incluye.",
        },
        {
          id: "u4l3-4", tipo: "pares", q: "Une cada `range()` con los números que da.",
          pares: [["range(4)", "0, 1, 2, 3"], ["range(1, 4)", "1, 2, 3"], ["range(0, 8, 2)", "0, 2, 4, 6"], ["range(4, 0, -1)", "4, 3, 2, 1"]],
          por: "Un número: es el fin. Dos: inicio y fin. Tres: inicio, fin y paso. El fin nunca sale.",
        },
        {
          id: "u4l3-5", tipo: "hueco", q: "Quieres los números del 1 al 10. Completa.",
          codigo: `for n in range(1, ___):
  print(n)`,
          ops: ["11", "10", "9", "12"], ok: 0, espera: "1\n2\n3\n4\n5\n6\n7\n8\n9\n10",
          por: "Como el fin no se incluye, para llegar al 10 hay que escribir 11.",
        },
        {
          id: "u4l3-6", tipo: "hueco", q: "Para contar de 99 hacia abajo hasta 1, ¿qué paso va?",
          codigo: `for x in range(99, 0, ___):
  print(x)`,
          ops: ["-1", "1", "0", "-99"], ok: 0,
          por: "Un paso de -1 resta uno en cada vuelta: 99, 98, 97… hasta 1.",
        },
        {
          id: "u4l3-7", tipo: "escribe", q: "¿Cuántos números imprime?",
          codigo: `for i in range(5, 20, 5):
  print(i)`,
          resp: "3", chk: "lineas",
          por: "Imprime 5, 10 y 15. El 20 no sale porque es el fin.",
        },
        {
          id: "u4l3-8", tipo: "opcion", q: "¿Cuál `range()` da 10, 8, 6, 4, 2?",
          ops: ["range(10, 0, -2)", "range(10, 2, -2)", "range(2, 10, 2)", "range(10, 1, -1)"], ok: 0, opsCodigo: true,
          soloImprime: "[10, 8, 6, 4, 2]", prefijo: "print(list(", sufijo: "))",
          por: "Empieza en 10 y baja de 2 en 2. El fin tiene que ser menor que 2 para que el 2 sí salga.",
        },
        {
          id: "u4l3-9", tipo: "escribe", q: "Sigue el valor de `suma`. ¿Qué imprime?",
          codigo: `suma = 0
for n in range(1, 4):
  suma += n
print(suma)`,
          resp: "6",
          por: "`n` vale 1, 2 y 3. Sumados dan 6.",
          tabla: { cols: ["n", "suma"], filas: [["1", "1"], ["2", "3"], ["3", "6"]] },
        },
      ],
    },
    {
      id: "u4l4",
      titulo: "Unir texto: + y f-strings",
      refuerza: "Ejercicio 20, 99 Bottles",
      chuleta: [
        { t: "Concatenar es unir textos con `+`. Los números se convierten antes con `str()`.", c: `print('Nivel ' + str(3))` },
        { t: "f-string: pon una `f` antes de las comillas y mete los valores entre llaves.", c: `nivel = 3
print(f'Nivel {nivel}')` },
        { t: "Dentro de las llaves también puedes hacer cuentas: `{i * i}`." },
      ],
      preguntas: [
        {
          id: "u4l4-1", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `nombre = 'Luna'
print('Hola ' + nombre)`,
          ops: ["Hola Luna", "Hola nombre", "HolaLuna", "Error"], ok: 0, salida: true,
          por: "El `+` pega los dos textos. El espacio sale porque está dentro de las comillas de 'Hola '.",
        },
        {
          id: "u4l4-2", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `nivel = 3
print(f'Nivel {nivel}')`,
          ops: ["Nivel 3", "Nivel {nivel}", "Nivel nivel", "Error"], ok: 0, salida: true,
          por: "La `f` activa las llaves: Python cambia `{nivel}` por el valor de la variable.",
        },
        {
          id: "u4l4-3", tipo: "opcion", q: "Fíjate: no hay `f` antes de las comillas. ¿Qué imprime?",
          codigo: `nivel = 3
print('Nivel {nivel}')`,
          ops: ["Nivel {nivel}", "Nivel 3", "Nivel", "Error"], ok: 0, salida: true,
          por: "Sin la `f` al inicio es un texto normal y las llaves se imprimen tal cual.",
        },
        {
          id: "u4l4-4", tipo: "hueco", q: "Completa para unir el número con el texto.",
          codigo: `dias = 5
print('Faltan ' + ___(dias) + ' días')`,
          ops: ["str", "int", "float", "f"], ok: 0, espera: "Faltan 5 días",
          por: "Con `+` solo se unen textos. `str(dias)` convierte el 5 en '5'.",
        },
        {
          id: "u4l4-5", tipo: "hueco", q: "¿Qué letra va antes de las comillas para que funcionen las llaves?",
          codigo: `i = 4
print(___'El cuadrado de {i} es {i * i}')`,
          ops: ["f", "s", "t", "x"], ok: 0, espera: "El cuadrado de 4 es 16",
          por: "La `f` convierte el texto en un f-string. Dentro de las llaves puede ir una variable o una cuenta.",
        },
        {
          id: "u4l4-6", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `for i in range(1, 4):
  print(f'{i} x 2 = {i * 2}')`,
          ops: ["1 x 2 = 2\n2 x 2 = 4\n3 x 2 = 6", "0 x 2 = 0\n1 x 2 = 2\n2 x 2 = 4", "{i} x 2 = {i * 2}", "1 x 2 = 2"], ok: 0, salida: true,
          por: "`i` vale 1, 2 y 3. En cada vuelta el f-string se llena con el valor de ese momento.",
        },
        {
          id: "u4l4-7", tipo: "opcion", q: "¿Qué error da este código?",
          codigo: `print('Puntos: ' + 50)`,
          error: "TypeError",
          ops: ["TypeError", "SyntaxError", "NameError", "Ninguno: imprime Puntos: 50"], ok: 0,
          por: "Python no puede unir un texto con un número usando `+`. Se arregla con `str(50)` o con un f-string.",
        },
        {
          id: "u4l4-8", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `for b in range(3, 0, -1):
  print(f'Quedan {b}')`,
          ops: ["Quedan 3\nQuedan 2\nQuedan 1", "Quedan 3\nQuedan 2\nQuedan 1\nQuedan 0", "Quedan 1\nQuedan 2\nQuedan 3", "Quedan {b}\nQuedan {b}\nQuedan {b}"], ok: 0, salida: true,
          por: "El ciclo cuenta hacia atrás desde 3 y se detiene antes del 0. En cada vuelta, `{b}` toma el valor del momento.",
        },
        {
          id: "u4l4-9", tipo: "opcion", q: "Si `total = 8`, ¿cuál imprime Total: 8?",
          ops: ["print(f'Total: {total}')", "print('Total: {total}')", "print(f'Total: total')", "print('Total: ' + total)"], ok: 0, opsCodigo: true,
          pre: "total = 8", soloImprime: "Total: 8",
          por: "Hace falta la `f` y también las llaves. `print('Total: ' + total)` da TypeError, porque intenta unir texto con número.",
        },
      ],
    },
    {
      id: "u4l5",
      titulo: "FizzBuzz y ciclos anidados",
      refuerza: "Ejercicio 21, Fizz Buzz, y artículo bonus Nested Loops",
      chuleta: [
        { t: "`n % 3 == 0` pregunta si `n` es múltiplo de 3: al dividirlo entre 3 no sobra nada.", c: `if n % 3 == 0:
  print('Fizz')` },
        { t: "En FizzBuzz revisa primero el caso más específico (múltiplo de 3 y de 5). Si lo dejas al final, nunca llega a él." },
        { t: "Ciclo anidado: un ciclo dentro de otro. Por cada vuelta del de afuera, el de adentro da todas sus vueltas.", c: `for serie in range(3):
  for rep in range(4):
    print('Rep')` },
      ],
      preguntas: [
        {
          id: "u4l5-1", tipo: "opcion", q: "¿Cuál condición es `True` cuando `n` es múltiplo de 5?",
          ops: ["n % 5 == 0", "n / 5 == 0", "n % 5 == 5", "n * 5 == 0"], ok: 0, opsCodigo: true,
          pre: "n = 20", soloImprime: "True", prefijo: "print(", sufijo: ")",
          por: "Si al dividir entre 5 el residuo es 0, el número es múltiplo de 5.",
        },
        {
          id: "u4l5-2", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `for n in range(1, 7):
  if n % 2 == 0:
    print(n)`,
          ops: ["2\n4\n6", "1\n3\n5", "2\n4", "1\n2\n3\n4\n5\n6"], ok: 0, salida: true,
          por: "El ciclo recorre del 1 al 6, pero el `if` solo deja pasar los que tienen residuo 0 al dividir entre 2: los pares.",
        },
        {
          id: "u4l5-3", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `n = 15
if n % 3 == 0 and n % 5 == 0:
  print('FizzBuzz')
elif n % 3 == 0:
  print('Fizz')
elif n % 5 == 0:
  print('Buzz')
else:
  print(n)`,
          ops: ["FizzBuzz", "Fizz", "Buzz", "Fizz\nBuzz\nFizzBuzz"], ok: 0, salida: true,
          por: "15 es múltiplo de 3 y de 5. La primera condición se cumple y las demás ya no se revisan.",
        },
        {
          id: "u4l5-4", tipo: "opcion", q: "Fíjate en el orden de las condiciones. ¿Qué imprime?",
          codigo: `n = 15
if n % 3 == 0:
  print('Fizz')
elif n % 5 == 0:
  print('Buzz')
elif n % 3 == 0 and n % 5 == 0:
  print('FizzBuzz')`,
          ops: ["Fizz", "FizzBuzz", "Fizz\nBuzz", "Buzz"], ok: 0, salida: true,
          por: "15 cumple la primera condición, imprime Fizz y se sale. Nunca llega a FizzBuzz. Este es el error clásico del ejercicio.",
        },
        {
          id: "u4l5-5", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `for n in range(1, 6):
  if n % 3 == 0:
    print('Fizz')
  else:
    print(n)`,
          ops: ["1\n2\nFizz\n4\n5", "1\n2\n3\n4\n5", "Fizz\nFizz\nFizz\nFizz\nFizz", "1\n2\nFizz\n4\nFizz"], ok: 0, salida: true,
          por: "Del 1 al 5, el único múltiplo de 3 es el 3. En su lugar sale Fizz.",
        },
        {
          id: "u4l5-6", tipo: "escribe", q: "¿Cuántas veces se imprime Rep?",
          codigo: `for serie in range(3):
  for rep in range(4):
    print('Rep')`,
          resp: "12", chk: "lineas",
          por: "Son 3 series, y en cada una el ciclo de adentro da sus 4 vueltas: 3 × 4 = 12.",
        },
        {
          id: "u4l5-7", tipo: "opcion", q: "Haz tu tabla de `i` y `j`. ¿Qué imprime?",
          codigo: `for i in range(1, 3):
  for j in range(1, 3):
    print(i * j)`,
          ops: ["1\n2\n2\n4", "1\n2\n3\n4", "1\n4", "1\n2\n4"], ok: 0, salida: true,
          por: "Con `i` en 1, `j` recorre 1 y 2. Después `i` pasa a 2 y `j` vuelve a empezar.",
          tabla: { cols: ["i", "j", "i * j"], filas: [["1", "1", "1"], ["1", "2", "2"], ["2", "1", "2"], ["2", "2", "4"]] },
        },
        {
          id: "u4l5-8", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `for s in range(1, 3):
  print(f'Serie {s}')
  for r in range(1, 3):
    print(f'Rep {r}')`,
          ops: ["Serie 1\nRep 1\nRep 2\nSerie 2\nRep 1\nRep 2", "Serie 1\nSerie 2\nRep 1\nRep 2", "Serie 1\nRep 1\nSerie 2\nRep 2", "Serie 1\nRep 1\nRep 2"], ok: 0, salida: true,
          por: "En cada serie se imprime su título y luego el ciclo de adentro da todas sus vueltas, antes de pasar a la siguiente serie.",
        },
        {
          id: "u4l5-9", tipo: "orden", q: "Ordena el programa. Para cada número del 1 al 15: si es múltiplo de 3 y de 5, FizzBuzz; si solo es múltiplo de 3, Fizz; si no, el número.",
          lineas: ["for n in range(1, 16):", "  if n % 3 == 0 and n % 5 == 0:", "    print('FizzBuzz')", "  elif n % 3 == 0:", "    print('Fizz')", "  else:", "    print(n)"],
          espera: "1\n2\nFizz\n4\n5\nFizz\n7\n8\nFizz\n10\n11\nFizz\n13\n14\nFizzBuzz",
          por: "El `for` va primero y todo lo demás lleva sangría porque se repite. Adentro, el caso más específico (múltiplo de 3 y de 5) va en el `if`: si `n % 3 == 0` se revisara antes, el 15 se quedaría en Fizz.",
        },
      ],
    },
  ],
});
