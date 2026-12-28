// Unidad 2: Variables. Refuerza el capítulo "Variables" de Codédex (ejercicios 6 a 10 y sus artículos bonus).
window.PASO = window.PASO || { unidades: [] };
window.PASO.unidades.push({
  id: "u2",
  titulo: "Variables",
  sub: "Datos, operaciones, input() y errores",
  lecciones: [
    {
      id: "u2l1",
      titulo: "Variables: cajas con etiqueta",
      refuerza: "Ejercicio 6, Data Types",
      chuleta: [
        { t: "Una variable guarda un valor y le pone nombre. El `=` significa asignar: guarda lo de la derecha en el nombre de la izquierda.", c: `puntos = 60
print(puntos)` },
        { t: "Puedes cambiarle el valor cuando quieras. La variable se queda con el último." },
        { t: "Los nombres llevan letras, números y `_`. Sin espacios y sin empezar con número. `nivel` y `Nivel` son dos variables distintas." },
      ],
      preguntas: [
        {
          id: "u2l1-1", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `xp = 70
xp = 80
print(xp)`,
          ops: ["80", "70", "150", "xp"], ok: 0, salida: true,
          por: "La segunda asignación reemplaza a la primera. Una variable solo recuerda su último valor.",
        },
        {
          id: "u2l1-2", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `nombre = 'Ana'
print(nombre)`,
          ops: ["Ana", "nombre", "'Ana'", "Error"], ok: 0, salida: true,
          por: "Sin comillas, Python busca la variable `nombre` e imprime el valor que guarda.",
        },
        {
          id: "u2l1-3", tipo: "opcion", q: "Fíjate en las comillas. ¿Qué imprime?",
          codigo: `nombre = 'Ana'
print('nombre')`,
          ops: ["nombre", "Ana", "'nombre'", "Error"], ok: 0, salida: true,
          por: "Con comillas es el texto nombre, tal cual. Sin comillas, Python usaría el valor de la variable.",
        },
        {
          id: "u2l1-4", tipo: "opcion", q: "¿Cuál es un nombre de variable válido?",
          ops: ["mi_edad", "mi edad", "2edad", "mi-edad"], ok: 0, opsCodigo: true, soloCorre: true, sufijo: " = 1",
          por: "Los nombres no llevan espacios ni guiones medios, y no pueden empezar con un número. El guion bajo `_` sí se vale.",
        },
        {
          id: "u2l1-5", tipo: "hueco", q: "Guarda el número 24 en la variable.",
          codigo: `edad ___ 24
print(edad)`,
          ops: ["=", "==", ":", "->"], ok: 0, espera: "24",
          por: "Un solo `=` guarda el valor. El doble `==` sirve para comparar, y aparece en las decisiones.",
        },
        {
          id: "u2l1-6", tipo: "linea", q: "Toca el renglón que provoca el error.",
          codigo: `nivel = 5
print(Nivel)`,
          ok: 1, error: "NameError",
          por: "`nivel` y `Nivel` son nombres distintos. Como `Nivel` con mayúscula nunca se creó, Python marca NameError.",
        },
        {
          id: "u2l1-7", tipo: "orden", q: "Ordena para que el programa imprima 10.",
          lineas: ["vidas = 3", "vidas = vidas + 7", "print(vidas)"], espera: "10",
          por: "La variable tiene que existir antes de sumarle, y el `print()` va al final: 3 + 7 = 10.",
        },
        {
          id: "u2l1-8", tipo: "escribe", q: "Sigue el código paso a paso. ¿Qué imprime?",
          codigo: `a = 5
b = a
a = 9
print(b)`,
          resp: "5",
          por: "`b = a` copia el valor que `a` tenía en ese momento. Cambiar `a` después no mueve a `b`.",
          tabla: { cols: ["Después de", "a", "b"], filas: [["a = 5", "5", "sin crear"], ["b = a", "5", "5"], ["a = 9", "9", "5"]] },
        },
        {
          id: "u2l1-9", tipo: "linea", q: "Toca el renglón que tiene el error.",
          codigo: `jugador1 = 'Ana'
2jugador = 'Luis'
print(jugador1)`,
          ok: 1, error: "SyntaxError",
          por: "Un nombre de variable puede llevar números, pero no empezar con uno. `jugador1` se vale y `2jugador` no.",
        },
      ],
    },
    {
      id: "u2l2",
      titulo: "Tipos de datos",
      refuerza: "Ejercicio 6, Data Types",
      chuleta: [
        { t: "`int`: número entero, como 24 o -3. `float`: número con punto decimal, como 3.14.", c: `edad = 24
precio = 12.99` },
        { t: "`str`: texto entre comillas. `bool`: solo puede ser `True` o `False`, con mayúscula inicial.", c: `usuario = '@luna'
activo = True` },
        { t: "Ojo: `'24'` con comillas es texto, no un número." },
      ],
      preguntas: [
        {
          id: "u2l2-1", tipo: "pares", q: "Une cada valor con su tipo.",
          pares: [["42", "int"], ["3.5", "float"], ["'hola'", "str"], ["True", "bool"]],
          por: "Sin punto decimal es `int`, con punto es `float`, entre comillas es `str`, y `True` o `False` son `bool`.",
        },
        {
          id: "u2l2-2", tipo: "opcion", q: "¿De qué tipo es el valor `'2027'`?",
          ops: ["str", "int", "float", "bool"], ok: 0,
          por: "Las comillas lo convierten en texto, aunque adentro solo haya dígitos.",
        },
        {
          id: "u2l2-3", tipo: "opcion", q: "Vas a guardar el precio 12.99. ¿Qué tipo de dato es?",
          ops: ["float", "int", "str", "bool"], ok: 0,
          por: "Tiene punto decimal, así que es un `float`.",
        },
        {
          id: "u2l2-4", tipo: "opcion", q: "¿Cuál es un bool válido en Python?",
          ops: ["True", "true", "'True'", "TRUE"], ok: 0, opsCodigo: true,
          por: "Los bool se escriben `True` y `False`: mayúscula inicial y sin comillas.",
        },
        {
          id: "u2l2-5", tipo: "hueco", q: "Completa con un bool.",
          codigo: `cansado = ___
print(cansado)`,
          ops: ["False", "false", "falso", "no"], ok: 0, espera: "False",
          por: "Python solo reconoce `False` con F mayúscula. Lo demás lo toma como una variable que no existe.",
        },
        {
          id: "u2l2-6", tipo: "opcion", q: "Vas a contar los pasajeros de un autobús. ¿Qué tipo conviene?",
          ops: ["int", "float", "str", "bool"], ok: 0,
          por: "Las personas se cuentan en enteros: no hay 12.5 pasajeros.",
        },
        {
          id: "u2l2-7", tipo: "linea", q: "Toca el renglón que provoca el error.",
          codigo: `activo = true
print(activo)`,
          ok: 0, error: "NameError",
          por: "`true` en minúsculas no existe en Python; lo toma como una variable que nadie creó. El bool correcto es `True`.",
        },
        {
          id: "u2l2-8", tipo: "pares", q: "Une cada tipo con lo que guarda.",
          pares: [["int", "Número entero"], ["float", "Número con decimales"], ["str", "Texto"], ["bool", "Verdadero o falso"]],
          por: "Son los cuatro tipos básicos del capítulo de variables.",
        },
      ],
    },
    {
      id: "u2l3",
      titulo: "Operadores y orden de las cuentas",
      refuerza: "Ejercicio 7, Temperature",
      chuleta: [
        { t: "`+` suma, `-` resta, `*` multiplica, `/` divide.", c: `total = 4 * 3
print(total)` },
        { t: "La división `/` siempre da un `float`: `6 / 2` es `3.0`." },
        { t: "Primero van los paréntesis, luego `*` y `/`, y al final `+` y `-`.", c: `propina = (2.99 + 0.99) * 0.2` },
      ],
      preguntas: [
        {
          id: "u2l3-1", tipo: "escribe", q: "¿Qué imprime?",
          codigo: `print(4 + 3 * 2)`,
          resp: "10",
          por: "Primero la multiplicación: 3 * 2 = 6. Después la suma: 4 + 6 = 10.",
        },
        {
          id: "u2l3-2", tipo: "escribe", q: "Fíjate en los paréntesis. ¿Qué imprime?",
          codigo: `print((4 + 3) * 2)`,
          resp: "14",
          por: "Los paréntesis van primero: 4 + 3 = 7. Luego 7 * 2 = 14.",
        },
        {
          id: "u2l3-3", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print(6 / 2)`,
          ops: ["3.0", "3", "3,0", "2"], ok: 0, salida: true,
          por: "La división con `/` siempre devuelve un `float`, aunque el resultado sea exacto.",
        },
        {
          id: "u2l3-4", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `pizza = 3
refresco = 1
total = pizza + refresco
print(total * 2)`,
          ops: ["8", "4", "7", "total * 2"], ok: 0, salida: true,
          por: "`total` vale 3 + 1 = 4. Al imprimir se multiplica por 2 y da 8.",
        },
        {
          id: "u2l3-5", tipo: "hueco", q: "Para pasar de Fahrenheit a Celsius se restan 32 y el resultado se divide entre 1.8. Completa.",
          codigo: `f = 50
celsius = (f ___ 32) / 1.8
print(celsius)`,
          ops: ["-", "+", "*", "/"], ok: 0, espera: "10.0",
          por: "Primero se resta 32 dentro del paréntesis y luego se divide entre 1.8: 18 / 1.8 = 10.0.",
        },
        {
          id: "u2l3-6", tipo: "opcion", q: "¿Cuál calcula bien el promedio de `a` y `b`?",
          ops: ["(a + b) / 2", "a + b / 2", "a + (b / 2)", "(a + b) * 2"], ok: 0, opsCodigo: true,
          por: "Sin paréntesis, Python divide primero `b / 2` y después le suma `a`.",
        },
        {
          id: "u2l3-7", tipo: "escribe", q: "Sigue el valor de `score`. ¿Qué imprime?",
          codigo: `score = 10
score = score - 4
score = score * 2
print(score)`,
          resp: "12",
          por: "Cada renglón usa el valor que dejó el anterior.",
          tabla: { cols: ["Renglón", "score"], filas: [["score = 10", "10"], ["score = score - 4", "6"], ["score = score * 2", "12"]] },
        },
        {
          id: "u2l3-8", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print(2 + 2 * 2)`,
          ops: ["6", "8", "4", "222"], ok: 0, salida: true,
          por: "La multiplicación va antes que la suma: 2 * 2 = 4, y 2 + 4 = 6.",
        },
        {
          id: "u2l3-9", tipo: "opcion", q: "Cuida dos cosas: el orden de las cuentas y el tipo del resultado. ¿Qué imprime?",
          codigo: `print(10 - 4 / 2)`,
          ops: ["8.0", "3.0", "8", "3"], ok: 0, salida: true,
          por: "Primero la división: 4 / 2 = 2.0. Después la resta: 10 - 2.0 = 8.0. Como hubo una división con `/`, el resultado es `float`.",
        },
      ],
    },
    {
      id: "u2l4",
      titulo: "Residuo y potencias",
      refuerza: "Ejercicio 8, BMI",
      chuleta: [
        { t: "`%` da el residuo: lo que sobra de una división. `7 % 3` es `1`, porque 3 cabe 2 veces en 7 y sobra 1. En Codédex se llama operador módulo.", c: `print(7 % 3)` },
        { t: "Si el residuo es 0, la división es exacta: `10 % 5` es `0`." },
        { t: "`**` eleva a una potencia: `2 ** 3` es `8`. Y `** 0.5` saca la raíz cuadrada.", c: `print(2 ** 3)
print(9 ** 0.5)` },
      ],
      preguntas: [
        {
          id: "u2l4-1", tipo: "escribe", q: "¿Qué imprime?",
          codigo: `print(7 % 3)`,
          resp: "1",
          por: "3 cabe 2 veces en 7 (son 6) y sobra 1.",
        },
        {
          id: "u2l4-2", tipo: "escribe", q: "¿Qué imprime?",
          codigo: `print(10 % 5)`,
          resp: "0",
          por: "5 cabe exactamente 2 veces en 10. No sobra nada.",
        },
        {
          id: "u2l4-3", tipo: "escribe", q: "¿Qué imprime?",
          codigo: `print(2 ** 4)`,
          resp: "16",
          por: "`2 ** 4` es 2 × 2 × 2 × 2 = 16. No es 2 × 4.",
        },
        {
          id: "u2l4-4", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print(9 ** 0.5)`,
          ops: ["3.0", "4.5", "81", "3"], ok: 0, salida: true,
          por: "Elevar a 0.5 es sacar raíz cuadrada. La raíz de 9 es 3, y sale como `float`: 3.0.",
        },
        {
          id: "u2l4-5", tipo: "opcion", q: "`5 % 2` da 1. ¿Qué significa ese 1?",
          ops: ["Que al dividir 5 entre 2 sobra 1", "Que 5 entre 2 es 1", "Que 5 menos 2 es 1", "Que 2 cabe una vez en 5"], ok: 0,
          por: "El operador `%` no da el resultado de la división, da el residuo: 2 cabe 2 veces en 5 y sobra 1.",
        },
        {
          id: "u2l4-6", tipo: "hueco", q: "El área de un cuadrado es lado al cuadrado. Completa.",
          codigo: `lado = 4
area = lado ___ 2
print(area)`,
          ops: ["**", "*", "^", "%"], ok: 0, espera: "16",
          por: "`**` es la potencia. `lado * 2` sería el doble (8), no el cuadrado (16). Y `^` no es potencia en Python.",
        },
        {
          id: "u2l4-7", tipo: "opcion", q: "¿Cuál de estas operaciones da 0?",
          ops: ["8 % 4", "8 % 3", "9 % 2", "7 % 5"], ok: 0, opsCodigo: true, soloImprime: "0", prefijo: "print(", sufijo: ")",
          por: "4 cabe exacto en 8, así que no sobra nada. En las otras siempre queda residuo.",
        },
        {
          id: "u2l4-8", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print(3 % 5)`,
          ops: ["3", "0", "2", "1.6"], ok: 0, salida: true,
          por: "5 no cabe ni una vez en 3, así que sobran los 3 completos.",
        },
        {
          id: "u2l4-9", tipo: "escribe", q: "El teorema de Pitágoras. Escribe exactamente lo que imprime.",
          codigo: `a = 3
b = 4
c = (a ** 2 + b ** 2) ** 0.5
print(c)`,
          resp: "5.0",
          por: "Dentro del paréntesis: 3 ** 2 = 9 y 4 ** 2 = 16, que suman 25. Después `** 0.5` saca la raíz cuadrada de 25. La raíz con `** 0.5` siempre sale como `float`: 5.0, no 5.",
        },
      ],
    },
    {
      id: "u2l5",
      titulo: "input() y conversiones",
      refuerza: "Ejercicios 9 y 10, Pythagorean y Currency",
      chuleta: [
        { t: "`input()` muestra una pregunta, espera a que la persona escriba y te devuelve lo que escribió.", c: `nombre = input('¿Cómo te llamas? ')` },
        { t: "`input()` siempre devuelve texto (`str`), aunque escriban un número." },
        { t: "Para hacer cuentas, conviértelo: `int()` a entero o `float()` a decimal. `str()` hace lo contrario: número a texto.", c: `edad = int(input('¿Tu edad? '))` },
      ],
      preguntas: [
        {
          id: "u2l5-1", tipo: "opcion", q: "La persona escribe 24. ¿De qué tipo es lo que queda guardado en `edad`?",
          codigo: `edad = input('Edad: ')`,
          teclado: ["24"],
          ops: ["str", "int", "float", "bool"], ok: 0,
          por: "`input()` siempre entrega texto. Para tener un número hay que convertirlo con `int()`.",
        },
        {
          id: "u2l5-2", tipo: "opcion", q: "La persona escribe 5. ¿Qué imprime?",
          codigo: `n = input('Número: ')
print(n + n)`,
          teclado: ["5"],
          ops: ["55", "10", "5 + 5", "Error"], ok: 0, salida: true,
          por: "`n` es el texto '5'. Sumar dos textos los pega: '5' + '5' es '55'.",
        },
        {
          id: "u2l5-3", tipo: "opcion", q: "Fíjate en el `int()`. La persona escribe 5. ¿Qué imprime?",
          codigo: `n = int(input('Número: '))
print(n + n)`,
          teclado: ["5"],
          ops: ["10", "55", "5", "Error"], ok: 0, salida: true,
          por: "`int()` convierte el texto '5' en el número 5, y ahora sí se suma: 5 + 5 = 10.",
        },
        {
          id: "u2l5-4", tipo: "orden", q: "Arma el renglón que pide la edad y la guarda como número entero.",
          piezas: ["edad", "=", "int(", "input('Edad: ')", ")"], junta: "edad = int(input('Edad: '))", teclado: ["30"],
          por: "De adentro hacia afuera: `input()` pide el dato, `int()` lo convierte y el `=` lo guarda en `edad`.",
        },
        {
          id: "u2l5-5", tipo: "hueco", q: "El pH lleva decimales, como 8.3, y vas a hacer cuentas con él. ¿Con qué lo conviertes?",
          codigo: `ph = ___(input('pH: '))
print(ph * 2)`,
          teclado: ["8.3"],
          ops: ["float", "int", "str", "bool"], ok: 0, espera: "16.6",
          por: "`float()` acepta decimales. `int('8.3')` da error, porque 8.3 no es un entero.",
        },
        {
          id: "u2l5-6", tipo: "orden", q: "Ordena: primero pide `a`, luego `b` y al final imprime `a - b`.",
          lineas: ["a = int(input('a: '))", "b = int(input('b: '))", "print(a - b)"], teclado: ["5", "2"], espera: "3",
          por: "Las variables tienen que existir antes de usarlas, así que el `print()` va al final.",
        },
        {
          id: "u2l5-7", tipo: "opcion", q: "¿Qué hace `input()`?",
          ops: ["Espera a que la persona escriba algo y lo devuelve", "Muestra un mensaje en la terminal y sigue de largo", "Convierte un texto en número para hacer cuentas", "Repite una parte del código varias veces"], ok: 0,
          por: "`input()` es la entrada del programa: se detiene hasta que la persona escribe y presiona Enter.",
        },
        {
          id: "u2l5-8", tipo: "opcion", q: "¿Qué pasa al ejecutar este renglón?",
          codigo: `numero = int('hola')`,
          error: "ValueError",
          ops: ["Da error: 'hola' no se puede convertir en número", "Guarda 0, porque 'hola' no tiene dígitos", "Guarda el texto 'hola' sin cambiarlo", "Guarda 4, que es la cantidad de letras"], ok: 0,
          por: "`int()` solo convierte textos que parecen números enteros, como '24'. Con cualquier otra cosa el programa se detiene con un error.",
        },
        {
          id: "u2l5-9", tipo: "opcion", q: "La persona escribe 10. ¿Qué imprime?",
          codigo: `precio = float(input('Precio: '))
print(precio * 2)`,
          teclado: ["10"],
          ops: ["20.0", "20", "1010", "Error"], ok: 0, salida: true,
          por: "`float()` convierte el texto '10' en el número 10.0, y 10.0 * 2 es 20.0. Un `float` se imprime con su punto decimal aunque no tenga decimales.",
        },
      ],
    },
    {
      id: "u2l6",
      titulo: "Atajos y errores comunes",
      refuerza: "Artículos bonus, Shorthand Operators y Errors in Python",
      chuleta: [
        { t: "`puntos += 1` es la forma corta de `puntos = puntos + 1`. También existen `-=`, `*=`, `/=` y `**=`.", c: `vidas = 3
vidas -= 1` },
        { t: "Con textos, `+=` pega al final y `*=` repite.", c: `risa = 'ja'
risa *= 3` },
        { t: "En Python no existe `puntos++`. Usa `puntos += 1`." },
        { t: "SyntaxError: el código está mal escrito (falta una comilla, un paréntesis o los dos puntos). NameError: usas un nombre que no existe o está mal escrito. TypeError: mezclas tipos que no combinan, como texto + número." },
      ],
      preguntas: [
        {
          id: "u2l6-1", tipo: "escribe", q: "¿Qué imprime?",
          codigo: `vidas = 3
vidas -= 1
print(vidas)`,
          resp: "2",
          por: "`vidas -= 1` es lo mismo que `vidas = vidas - 1`.",
        },
        {
          id: "u2l6-2", tipo: "escribe", q: "Sigue el valor de `total`. ¿Qué imprime?",
          codigo: `total = 0
total += 5
total += 5
total *= 2
print(total)`,
          resp: "20",
          por: "Cada atajo trabaja sobre el valor que dejó el renglón anterior.",
          tabla: { cols: ["Renglón", "total"], filas: [["total = 0", "0"], ["total += 5", "5"], ["total += 5", "10"], ["total *= 2", "20"]] },
        },
        {
          id: "u2l6-3", tipo: "opcion", q: "¿Cuál hace lo mismo que `x = x + 2`?",
          ops: ["x += 2", "x =+ 2", "x ++ 2", "x + 2"], ok: 0, opsCodigo: true,
          por: "`x += 2` le suma 2 a lo que ya tenía. Cuidado: `x =+ 2` guarda un 2 positivo y borra el valor anterior.",
        },
        {
          id: "u2l6-4", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `rebanadas = 9
rebanadas /= 2
print(rebanadas)`,
          ops: ["4.5", "4", "5", "4.0"], ok: 0, salida: true,
          por: "`/=` divide y guarda el resultado. Igual que `/`, siempre da un `float`.",
        },
        {
          id: "u2l6-5", tipo: "pares", q: "Une cada error con el código que lo provoca.",
          pares: [["SyntaxError", "print('Hola'"], ["NameError", "print(saludo) sin crear saludo"], ["TypeError", "'Edad: ' + 28"]],
          monoDer: true,
          por: "Falta un paréntesis (SyntaxError), el nombre no existe (NameError) y se mezcla texto con número (TypeError).",
        },
        {
          id: "u2l6-6", tipo: "opcion", q: "¿Qué error da este código?",
          codigo: `mensaje = 'Tengo '
print(mensaje + 30)`,
          error: "TypeError",
          ops: ["TypeError", "NameError", "SyntaxError", "Ninguno: imprime Tengo 30"], ok: 0,
          por: "No se puede sumar un texto con un número. Convierte el número con `str(30)` o ponlo entre comillas.",
        },
        {
          id: "u2l6-7", tipo: "hueco", q: "Arregla el código para que imprima Tengo 30.",
          codigo: `print('Tengo ' + ___(30))`,
          ops: ["str", "int", "float", "txt"], ok: 0, espera: "Tengo 30",
          por: "`str()` convierte el número 30 en el texto '30', y dos textos sí se pueden unir con `+`.",
        },
        {
          id: "u2l6-8", tipo: "opcion", q: "¿Qué error da este código?",
          codigo: `saludo = 'Hola'
print(saludos)`,
          error: "NameError",
          ops: ["NameError", "TypeError", "SyntaxError", "Ninguno: imprime Hola"], ok: 0,
          por: "La variable se llama `saludo`, sin s al final. `saludos` no existe, y eso es un NameError.",
        },
        {
          id: "u2l6-9", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `texto = 'Py'
texto += 'thon'
print(texto)`,
          ops: ["Python", "Py thon", "thon", "Error"], ok: 0, salida: true,
          por: "Con textos, `+=` pega lo nuevo al final, sin agregar espacios.",
        },
        {
          id: "u2l6-10", tipo: "escribe", q: "Ojo: `risa` guarda un texto, no un número. Escribe exactamente lo que imprime.",
          codigo: `risa = 'ja'
risa *= 3
print(risa)`,
          resp: "jajaja",
          por: "`risa *= 3` es lo mismo que `risa = risa * 3`. Multiplicar un texto por 3 lo repite tres veces, sin espacios.",
        },
        {
          id: "u2l6-11", tipo: "pares", q: "Antes de cada atajo, `x` vale 6. Une cada atajo con el valor que deja en `x`.",
          pares: [["x -= 2", "4"], ["x *= 2", "12"], ["x /= 2", "3.0"], ["x **= 2", "36"], ["x //= 4", "1"]],
          monoDer: true,
          por: "6 - 2 = 4, 6 * 2 = 12 y 6 ** 2 = 36. La división 6 / 2 da 3.0 porque `/=` siempre deja un `float`. Y `//=` divide y redondea hacia abajo: 6 entre 4 es 1.5, que baja a 1.",
        },
      ],
    },    {
      id: "u2l7",
      titulo: "Cómo leer un mensaje de error",
      refuerza: "Artículo bonus, Errors in Python",
      chuleta: [
        { t: "Cuando algo falla, Python se detiene y deja un mensaje. Léelo de abajo hacia arriba: el último renglón dice el tipo de error y la causa.", m: `  File "main.py", line 3, in <module>
    print(nombr)
NameError: name 'nombr' is not defined` },
        { t: "`line 3` es el renglón donde Python se atoró. Empieza a buscar ahí." },
        { t: "En un SyntaxError, la flechita `^` señala hasta dónde entendió Python. A veces el descuido está un poco antes." },
      ],
      preguntas: [
        {
          id: "u2l7-1", tipo: "opcion", q: "Corres tu programa y aparece este mensaje. ¿Qué te está diciendo?",
          muestra: `Traceback (most recent call last):
  File "main.py", line 3, in <module>
    print(nombr)
NameError: name 'nombr' is not defined`, rotulo: "Mensaje de error",
          ops: ["En el renglón 3 se usa el nombre `nombr`, que no existe", "En el renglón 3 falta cerrar una comilla del texto", "El programa tiene 3 errores distintos por corregir", "El archivo main.py no existe en la computadora"], ok: 0,
          por: "El mensaje se lee por partes: `File` dice el archivo, `line 3` el renglón, y el último renglón dice el tipo de error y la causa. NameError con 'nombr' is not defined: ese nombre no existe, casi siempre por un error de dedo.",
        },
        {
          id: "u2l7-2", tipo: "opcion", q: "La flechita `^` del mensaje señala dónde se atoró Python. ¿Cómo queda bien ese renglón?",
          muestra: `  File "main.py", line 2
    if edad = 18:
            ^
SyntaxError: invalid syntax`, rotulo: "Mensaje de error",
          ops: ["if edad == 18:", "if edad = 18", "if edad => 18:", "If edad = 18:"], ok: 0, opsCodigo: true,
          soloCorre: true, pre: "edad = 18", sufijo: "\n  pass",
          por: "`line 2` dice el renglón y la flechita apunta al `=`. Ahí Python esperaba una comparación, y para comparar se usa `==`.",
        },
        {
          id: "u2l7-3", tipo: "linea", q: "Esto lo escribió alguien que viene de otro lenguaje. Toca el renglón que Python no acepta.",
          codigo: `puntos = 0
puntos++
print(puntos)`,
          ok: 1, error: "SyntaxError",
          por: "En Python no existe `++`. Para sumar uno se escribe `puntos += 1`.",
        },
        {
          id: "u2l7-4", tipo: "escribe", q: "¿En qué renglón de tu programa hay que empezar a buscar? Escribe solo el número.",
          muestra: `Traceback (most recent call last):
  File "main.py", line 4, in <module>
    print('Total: ' + total)
TypeError: can only concatenate str (not "int") to str`, rotulo: "Mensaje de error",
          resp: "4",
          por: "`line 4` es el renglón 4 de tu archivo. Debajo, el mensaje copia el renglón para que lo reconozcas.",
        },
        {
          id: "u2l7-5", tipo: "opcion", q: "Lee el último renglón del mensaje. ¿Cómo se arregla el renglón 2?",
          muestra: `Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print('Tienes ' + edad + ' años')
TypeError: can only concatenate str (not "int") to str`, rotulo: "Mensaje de error",
          ops: ["print('Tienes ' + str(edad) + ' años')", "print('Tienes ' + int(edad) + ' años')", "print('Tienes ' + edad + ' años'))", "print(Tienes + edad + años)"], ok: 0, opsCodigo: true,
          pre: "edad = 30", soloImprime: "Tienes 30 años",
          por: "El mensaje dice que solo se puede unir texto con texto, y `edad` guarda un número. `str(edad)` lo convierte en texto.",
        },
        {
          id: "u2l7-6", tipo: "pares", q: "Une cada tipo de error con lo que significa.",
          pares: [["SyntaxError", "El código está mal escrito"], ["NameError", "Se usa un nombre que no existe"], ["TypeError", "Se mezclan tipos que no combinan"]],
          por: "Syntax es la forma de escribir, Name es el nombre y Type es el tipo de dato. El nombre del error ya te dice por dónde buscar.",
        },
        {
          id: "u2l7-7", tipo: "opcion", q: "En un mensaje de error, ¿qué parte dice el tipo de error y la causa?",
          ops: ["El último renglón del mensaje", "El primer renglón del mensaje", "El nombre del archivo", "La flechita `^`"], ok: 0,
          por: "El último renglón resume todo: primero el tipo, como NameError, y después la causa. Los renglones de arriba dicen dónde ocurrió.",
        },
      ],
    },

  ],
});
