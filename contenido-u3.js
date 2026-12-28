// Unidad 3: Decisiones. Refuerza el capítulo "Control Flow" de Codédex (ejercicios 11 a 16 y su artículo bonus).
window.PASO = window.PASO || { unidades: [] };
window.PASO.unidades.push({
  id: "u3",
  titulo: "Decisiones",
  sub: "if, elif, else, comparadores y lógica",
  lecciones: [
    {
      id: "u3l1",
      titulo: "if y else",
      refuerza: "Ejercicio 12, Grades",
      chuleta: [
        { t: "`if condición:` ejecuta el código de adentro solo si la condición es `True`.", c: `if nota >= 55:
  print('Aprobaste')` },
        { t: "`else:` es el plan B: corre cuando la condición es `False`.", c: `if nota >= 55:
  print('Aprobaste')
else:
  print('Reprobaste')` },
        { t: "Dos cosas obligatorias: los dos puntos `:` al final del renglón y la sangría (espacios al inicio) en el código de adentro." },
      ],
      preguntas: [
        {
          id: "u3l1-1", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `nota = 58
if nota >= 55:
  print('Aprobaste')
else:
  print('Reprobaste')`,
          ops: ["Aprobaste", "Reprobaste", "Aprobaste\nReprobaste", "No imprime nada"], ok: 0, salida: true,
          por: "58 es mayor o igual que 55, así que la condición es `True` y corre el bloque del `if`. El `else` se salta.",
        },
        {
          id: "u3l1-2", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `temp = 12
if temp > 25:
  print('Calor')
else:
  print('Fresco')`,
          ops: ["Fresco", "Calor", "Calor\nFresco", "No imprime nada"], ok: 0, salida: true,
          por: "12 no es mayor que 25. La condición es `False` y corre el `else`.",
        },
        {
          id: "u3l1-3", tipo: "opcion", q: "Fíjate en la sangría. ¿Qué imprime?",
          codigo: `edad = 15
if edad >= 18:
  print('Adulto')
print('Fin')`,
          ops: ["Fin", "Adulto\nFin", "Adulto", "No imprime nada"], ok: 0, salida: true,
          por: "`print('Fin')` no tiene sangría, así que está fuera del `if` y corre siempre.",
        },
        {
          id: "u3l1-4", tipo: "linea", q: "Toca el renglón que tiene el error.",
          codigo: `puntos = 10
if puntos > 5
  print('Ganaste')`,
          ok: 1, error: "SyntaxError",
          por: "Al renglón del `if` le faltan los dos puntos `:` al final.",
        },
        {
          id: "u3l1-5", tipo: "linea", q: "Toca el renglón que tiene el error.",
          codigo: `clave = 7
if clave == 7:
print('Correcto')`,
          ok: 2, error: "IndentationError",
          por: "El código de adentro del `if` necesita sangría. Sin esos espacios, Python no sabe que pertenece al `if`.",
        },
        {
          id: "u3l1-6", tipo: "orden", q: "Ordena el programa: con 30 o más imprime Te alcanza; si no, No te alcanza.",
          lineas: ["dinero = 50", "if dinero >= 30:", "  print('Te alcanza')", "else:", "  print('No te alcanza')"], espera: "Te alcanza",
          por: "Primero se crea la variable, luego va el `if` con su bloque y al final el `else` con el suyo.",
        },
        {
          id: "u3l1-7", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `llueve = True
if llueve:
  print('Paraguas')
  print('Botas')
print('Salir')`,
          ops: ["Paraguas\nBotas\nSalir", "Salir", "Paraguas\nSalir", "Paraguas\nBotas"], ok: 0, salida: true,
          por: "Los dos renglones con sangría están dentro del `if`. `print('Salir')` está afuera y corre siempre.",
        },
        {
          id: "u3l1-8", tipo: "hueco", q: "¿Qué le falta al renglón del `if`?",
          codigo: `hambre = 8
if hambre > 5___
  print('A comer')`,
          ops: [":", ";", ".", "then"], ok: 0, espera: "A comer",
          por: "Todo `if`, `elif` y `else` termina con dos puntos.",
        },
      ],
    },
    {
      id: "u3l2",
      titulo: "Comparadores",
      refuerza: "Ejercicio 13, pH Levels",
      chuleta: [
        { t: "`==` igual a, `!=` distinto de, `>` mayor que, `<` menor que, `>=` mayor o igual, `<=` menor o igual." },
        { t: "Una comparación siempre da `True` o `False`.", c: `print(5 > 3)
print(5 == 3)` },
        { t: "Ojo: `=` guarda un valor. `==` pregunta si dos valores son iguales." },
      ],
      preguntas: [
        {
          id: "u3l2-1", tipo: "pares", q: "Une cada comparador con su significado.",
          pares: [["==", "Igual a"], ["!=", "Distinto de"], [">=", "Mayor o igual que"], ["<", "Menor que"]],
          por: "Son los comparadores (Codédex los llama operadores relacionales): comparan dos valores y responden `True` o `False`.",
        },
        {
          id: "u3l2-2", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print(5 == 5)`,
          ops: ["True", "False", "5", "Error"], ok: 0, salida: true,
          por: "`==` pregunta si son iguales. 5 es igual a 5, así que responde `True`.",
        },
        {
          id: "u3l2-3", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print(7 != 7)`,
          ops: ["False", "True", "7", "Error"], ok: 0, salida: true,
          por: "`!=` pregunta si son distintos. 7 y 7 son iguales, así que responde `False`.",
        },
        {
          id: "u3l2-4", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print(10 >= 10)`,
          ops: ["True", "False", "10", "Error"], ok: 0, salida: true,
          por: "`>=` es mayor o igual. Como son iguales, la respuesta es `True`.",
        },
        {
          id: "u3l2-5", tipo: "hueco", q: "Completa para revisar si el PIN es 1234.",
          codigo: `pin = 1234
if pin ___ 1234:
  print('PIN aceptado')`,
          ops: ["==", "=", "=>", "><"], ok: 0, espera: "PIN aceptado",
          por: "Para comparar se usa el doble igual `==`. Un solo `=` es para guardar valores.",
        },
        {
          id: "u3l2-6", tipo: "linea", q: "Toca el renglón que tiene el error.",
          codigo: `respuesta = 2
if respuesta = 1:
  print('Amanecer')`,
          ok: 1, error: "SyntaxError",
          por: "Dentro del `if` hay que comparar con `==`. Con un solo `=` Python marca SyntaxError.",
        },
        {
          id: "u3l2-7", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print('hola' == 'Hola')`,
          ops: ["False", "True", "hola", "Error"], ok: 0, salida: true,
          por: "Para Python, mayúsculas y minúsculas son letras distintas.",
        },
        {
          id: "u3l2-8", tipo: "opcion", q: "Si `edad = 18`, ¿cuál comparación da `True`?",
          ops: ["edad >= 18", "edad > 18", "edad != 18", "edad < 18"], ok: 0, opsCodigo: true,
          pre: "edad = 18", soloImprime: "True", prefijo: "print(", sufijo: ")",
          por: "18 no es mayor que 18, pero sí es mayor o igual.",
        },
      ],
    },
    {
      id: "u3l3",
      titulo: "elif: más de dos caminos",
      refuerza: "Ejercicio 13, pH Levels",
      chuleta: [
        { t: "`elif` (else if) agrega más condiciones entre el `if` y el `else`.", c: `if nota >= 90:
  print('A')
elif nota >= 80:
  print('B')
else:
  print('C')` },
        { t: "Python revisa de arriba hacia abajo y ejecuta solo el primer bloque cuya condición sea `True`. Los demás se los salta." },
        { t: "Por eso importa el orden en que pones las condiciones." },
      ],
      preguntas: [
        {
          id: "u3l3-1", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `nota = 85
if nota >= 90:
  print('A')
elif nota >= 80:
  print('B')
elif nota >= 70:
  print('C')
else:
  print('F')`,
          ops: ["B", "B\nC", "C", "A"], ok: 0, salida: true,
          por: "85 no llega a 90, pero sí a 80. Corre ese bloque y Python ya no revisa los que siguen, aunque 85 también sea mayor que 70.",
        },
        {
          id: "u3l3-2", tipo: "opcion", q: "Fíjate en el orden de las condiciones. ¿Qué imprime?",
          codigo: `nota = 95
if nota >= 70:
  print('C')
elif nota >= 80:
  print('B')
elif nota >= 90:
  print('A')`,
          ops: ["C", "A", "C\nB\nA", "B"], ok: 0, salida: true,
          por: "95 cumple la primera condición, así que imprime C y se salta lo demás. Por eso se pone primero la condición más exigente.",
        },
        {
          id: "u3l3-3", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `ph = 7
if ph > 7:
  print('Básico')
elif ph < 7:
  print('Ácido')
else:
  print('Neutro')`,
          ops: ["Neutro", "Básico", "Ácido", "No imprime nada"], ok: 0, salida: true,
          por: "7 no es mayor ni menor que 7. Ninguna condición se cumple y corre el `else`.",
        },
        {
          id: "u3l3-4", tipo: "orden", q: "La variable `color` ya existe. Ordena el semáforo: verde avanza, amarillo precaución, cualquier otro color alto.",
          lineas: ["if color == 'verde':", "  print('Avanza')", "elif color == 'amarillo':", "  print('Precaución')", "else:", "  print('Alto')"],
          pre: "color = 'verde'", espera: "Avanza",
          casos: [{ pre: "color = 'verde'", espera: "Avanza" }, { pre: "color = 'amarillo'", espera: "Precaución" }, { pre: "color = 'rojo'", espera: "Alto" }],
          por: "El orden siempre es `if`, luego los `elif` y al final el `else`, cada uno seguido de su bloque con sangría.",
        },
        {
          id: "u3l3-5", tipo: "opcion", q: "En una cadena `if` / `elif` / `else`, ¿cuántos bloques se ejecutan?",
          ops: ["Solo uno", "Todos los que sean True", "Ninguno", "Siempre el del else"], ok: 0,
          por: "Python ejecuta el primer bloque que cumple su condición y se sale de la cadena.",
        },
        {
          id: "u3l3-6", tipo: "hueco", q: "Completa la segunda condición.",
          codigo: `hora = 15
if hora < 12:
  print('Buenos días')
___ hora < 19:
  print('Buenas tardes')
else:
  print('Buenas noches')`,
          ops: ["elif", "else if", "elseif", "if else"], ok: 0, espera: "Buenas tardes",
          por: "En Python, else if se escribe junto y abreviado: `elif`.",
        },
        {
          id: "u3l3-7", tipo: "opcion", q: "Aquí hay dos `if` separados, sin `elif`. ¿Qué imprime?",
          codigo: `n = 10
if n > 5:
  print('Mayor que 5')
if n > 8:
  print('Mayor que 8')`,
          ops: ["Mayor que 5\nMayor que 8", "Mayor que 5", "Mayor que 8", "No imprime nada"], ok: 0, salida: true,
          por: "Dos `if` separados son dos preguntas independientes y Python revisa las dos. Con `elif` solo habría corrido la primera.",
        },
        {
          id: "u3l3-8", tipo: "linea", q: "Toca el renglón donde Python marca el error.",
          codigo: `x = 3
if x > 5:
  print('Grande')
else:
  print('Chico')
elif x > 2:
  print('Mediano')`,
          ok: 5, error: "SyntaxError",
          por: "Un `elif` no puede ir después del `else`. El `else` siempre es el último.",
        },
      ],
    },
    {
      id: "u3l4",
      titulo: "Azar, and, or y not",
      refuerza: "Ejercicios 14 y 15, Magic 8 Ball y The Cyclone",
      chuleta: [
        { t: "`import random` trae el módulo de azar. `random.randint(1, 6)` da un entero al azar del 1 al 6, incluyendo los dos.", c: `import random
dado = random.randint(1, 6)` },
        { t: "`and` da `True` solo si las dos condiciones son `True`. `or` da `True` si al menos una lo es." },
        { t: "`not` voltea el valor: `not True` es `False`." },
      ],
      preguntas: [
        {
          id: "u3l4-1", tipo: "opcion", q: "¿Qué números puede dar `random.randint(1, 3)`?",
          ops: ["1, 2 o 3", "1 o 2", "Solo 2", "0, 1, 2 o 3"], ok: 0,
          por: "`randint` incluye los dos extremos: puede salir el 1, el 3 o cualquiera de en medio.",
        },
        {
          id: "u3l4-2", tipo: "hueco", q: "Completa para poder usar el módulo de azar.",
          codigo: `___ random
dado = random.randint(1, 6)
print('Listo')`,
          ops: ["import", "include", "use", "get"], ok: 0, espera: "Listo",
          por: "Los módulos se traen con `import`, normalmente en el primer renglón del programa.",
        },
        {
          id: "u3l4-3", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print(True and False)`,
          ops: ["False", "True", "True and False", "Error"], ok: 0, salida: true,
          por: "`and` necesita que los dos lados sean `True`. Con uno falso, todo es `False`.",
        },
        {
          id: "u3l4-4", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `print(True or False)`,
          ops: ["True", "False", "True or False", "Error"], ok: 0, salida: true,
          por: "A `or` le basta con que uno de los dos lados sea `True`.",
        },
        {
          id: "u3l4-5", tipo: "opcion", q: "La montaña rusa pide 137 cm y 10 créditos. ¿Qué imprime?",
          codigo: `altura = 140
creditos = 5
if altura >= 137 and creditos >= 10:
  print('¡Disfruta el viaje!')
else:
  print('No puedes subir')`,
          ops: ["No puedes subir", "¡Disfruta el viaje!", "¡Disfruta el viaje!\nNo puedes subir", "No imprime nada"], ok: 0, salida: true,
          por: "La altura sí alcanza, pero faltan créditos. Con `and` se necesitan las dos condiciones.",
        },
        {
          id: "u3l4-6", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `cafe = 0
te = 2
if cafe > 0 or te > 0:
  print('Con energía')
else:
  print('Con sueño')`,
          ops: ["Con energía", "Con sueño", "Con energía\nCon sueño", "No imprime nada"], ok: 0, salida: true,
          por: "No hay café, pero sí hay té. Con `or` basta una condición verdadera.",
        },
        {
          id: "u3l4-7", tipo: "opcion", q: "¿Cuál da `True`?",
          ops: ["True and True", "True and False", "False or False", "not True"], ok: 0, opsCodigo: true,
          soloImprime: "True", prefijo: "print(", sufijo: ")",
          por: "`and` solo da `True` cuando los dos lados lo son. `or` con dos falsos da `False`, y `not True` es `False`.",
        },
        {
          id: "u3l4-8", tipo: "hueco", q: "Solo entra quien tiene boleto y además es mayor de edad.",
          codigo: `boleto = True
edad = 20
if boleto ___ edad >= 18:
  print('Pasa')`,
          ops: ["and", "or", "not", "y"], ok: 0, espera: "Pasa",
          por: "Se piden las dos cosas a la vez, y eso es `and`. Con `or` entraría alguien con boleto aunque fuera menor.",
        },
        {
          id: "u3l4-9", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `cansado = False
if not cansado:
  print('A programar')`,
          ops: ["A programar", "No imprime nada", "False", "Error"], ok: 0, salida: true,
          por: "`cansado` es `False`, y `not` lo voltea a `True`. Por eso entra al `if`.",
        },
        {
          id: "u3l4-10", tipo: "opcion", q: "Este programa da NameError. ¿Qué le falta?",
          codigo: `num = random.randint(1, 9)
print(num)`,
          error: "NameError",
          ops: ["`import random` al inicio", "Comillas alrededor de random", "Un `else` al final", "Dos puntos al final del primer renglón"], ok: 0,
          por: "Sin `import random`, Python no sabe qué es `random` y lo trata como un nombre que no existe.",
        },
      ],
    },
    {
      id: "u3l5",
      titulo: "Un if dentro de otro",
      refuerza: "Artículo bonus, Nested If Statements",
      chuleta: [
        { t: "Un `if` puede ir dentro de otro. El de adentro solo se revisa cuando el de afuera fue `True`.", c: `if edad >= 18:
  if ingreso >= 20000:
    print('Aprobado')` },
        { t: "La sangría dice quién está dentro de quién: más espacios, más adentro." },
        { t: "Cada `else` hace pareja con el `if` que está a su misma altura." },
      ],
      preguntas: [
        {
          id: "u3l5-1", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `edad = 20
ingreso = 15000
if edad >= 18:
  if ingreso >= 20000:
    print('Préstamo aprobado')
  else:
    print('Ingreso insuficiente')
else:
  print('Eres menor de edad')`,
          ops: ["Ingreso insuficiente", "Préstamo aprobado", "Eres menor de edad", "Ingreso insuficiente\nEres menor de edad"], ok: 0, salida: true,
          por: "La edad pasa el primer `if`. Adentro, el ingreso no llega a 20000, así que corre el `else` de adentro.",
        },
        {
          id: "u3l5-2", tipo: "opcion", q: "Fíjate en los datos. ¿Qué imprime?",
          codigo: `edad = 16
ingreso = 50000
if edad >= 18:
  if ingreso >= 20000:
    print('Préstamo aprobado')
  else:
    print('Ingreso insuficiente')
else:
  print('Eres menor de edad')`,
          ops: ["Eres menor de edad", "Préstamo aprobado", "Ingreso insuficiente", "No imprime nada"], ok: 0, salida: true,
          por: "Como `edad >= 18` es `False`, Python se salta todo el bloque de adentro y va directo al `else` de afuera. El ingreso ni se revisa.",
        },
        {
          id: "u3l5-3", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `clima = 'soleado'
humedad = 80
if clima == 'soleado':
  if humedad < 60:
    print('Vamos a la playa')
  else:
    print('Mucha humedad')
else:
  print('Otro día')`,
          ops: ["Mucha humedad", "Vamos a la playa", "Otro día", "Mucha humedad\nOtro día"], ok: 0, salida: true,
          por: "Está soleado, así que entra al primer `if`. La humedad es 80, que no es menor que 60, y corre el `else` de adentro.",
        },
        {
          id: "u3l5-4", tipo: "linea", q: "Toca el `if` que hace pareja con el último `else`.",
          codigo: `clima = 'soleado'
humedad = 80
if clima == 'soleado':
  if humedad < 60:
    print('Vamos a la playa')
  else:
    print('Mucha humedad')
else:
  print('Otro día')`,
          ok: 2, libre: true,
          por: "El último `else` no tiene sangría, igual que `if clima == 'soleado':`. Están a la misma altura, así que son pareja.",
        },
        {
          id: "u3l5-5", tipo: "orden", q: "Las variables `tiene_boleto` y `edad` ya existen. Ordena: con boleto y 18 años o más, Pasa. Con boleto pero menor, Solo con un adulto. Sin boleto, Compra tu boleto.",
          lineas: ["if tiene_boleto:", "  if edad >= 18:", "    print('Pasa')", "  else:", "    print('Solo con un adulto')", "else:", "  print('Compra tu boleto')"],
          pre: "tiene_boleto = True\nedad = 20", espera: "Pasa",
          por: "La sangría te guía: lo que tiene más espacios va dentro del bloque que tiene menos.",
        },
        {
          id: "u3l5-6", tipo: "opcion", q: "¿Cómo sabe Python qué código está dentro de un `if`?",
          ops: ["Por la sangría", "Por unas llaves { }", "Por los paréntesis", "Por el orden alfabético"], ok: 0,
          por: "En Python la sangría no es decoración: es lo que define qué renglones pertenecen a cada bloque.",
        },
        {
          id: "u3l5-7", tipo: "opcion", q: "¿Qué imprime?",
          codigo: `x = 3
if x > 5:
  print('A')
  if x > 1:
    print('B')
print('C')`,
          ops: ["C", "B\nC", "A\nB\nC", "No imprime nada"], ok: 0, salida: true,
          por: "Como `x > 5` es `False`, se salta todo lo que tiene sangría debajo, incluido el segundo `if`. `print('C')` está afuera y corre siempre.",
        },
        {
          id: "u3l5-8", tipo: "opcion", q: "Las variables `a` y `b` ya existen. ¿Qué renglón hace lo mismo que estos dos `if`?",
          codigo: `if a > 0:
  if b > 0:
    print('Los dos son positivos')`,
          pre: "a = 1\nb = 2",
          ops: ["if a > 0 and b > 0:", "if a > 0 or b > 0:", "if a > b:", "if not a > 0:"], ok: 0, opsCodigo: true,
          por: "Un `if` dentro de otro exige que se cumplan las dos condiciones, igual que `and`.",
        },
      ],
    },    {
      id: "u3l6",
      titulo: "Decisiones con input(), azar y puntos",
      refuerza: "Ejercicios 14 y 16, Magic 8 Ball y Sorting Hat",
      chuleta: [
        { t: "Lo que llega de `input()` es texto. Conviértelo con `int()` antes de compararlo con un número.", c: `r = int(input('Elige 1 o 2: '))
if r == 1:
  print('Elegiste 1')` },
        { t: "Para llevar puntos, crea el contador en 0 y súmale con `+=` dentro del `if`.", c: `puntos = 0
if r == 1:
  puntos += 2` },
        { t: "Con `random.randint()` y una cadena `if` / `elif` / `else`, el programa responde algo distinto cada vez que corre." },
      ],
      preguntas: [
        {
          id: "u3l6-1", tipo: "opcion", q: "La persona escribe 20. ¿Qué pasa?",
          codigo: `edad = input('Edad: ')
if edad >= 18:
  print('Adulto')`,
          teclado: ["20"], error: "TypeError",
          ops: ["Da TypeError: compara un texto con un número", "Imprime Adulto, porque 20 es mayor que 18", "No imprime nada, porque la condición es False", "Da NameError: la variable edad no existe"], ok: 0,
          por: "`input()` devuelve el texto '20', y Python no puede comparar un texto con el número 18 usando `>=`. Falta convertir: `edad = int(input('Edad: '))`.",
        },
        {
          id: "u3l6-2", tipo: "opcion", q: "La persona escribe 5, que es la respuesta correcta. ¿Qué imprime?",
          codigo: `respuesta = input('¿Cuánto es 2 + 3? ')
if respuesta == 5:
  print('Correcto')
else:
  print('Incorrecto')`,
          teclado: ["5"],
          ops: ["Incorrecto", "Correcto", "Correcto\nIncorrecto", "Error"], ok: 0, salida: true,
          por: "`input()` devuelve el texto '5', y para Python el texto '5' y el número 5 no son iguales. Con `==` no hay error que te avise: solo da `False`. Se arregla con `int(input(...))`.",
        },
        {
          id: "u3l6-3", tipo: "hueco", q: "La persona escribe 1 y debe salir Amanecer. ¿Qué falta para que la comparación funcione?",
          codigo: `respuesta = ___(input('Elige 1 o 2: '))
if respuesta == 1:
  print('Amanecer')
else:
  print('Atardecer')`,
          teclado: ["1"],
          ops: ["int", "str", "print", "input"], ok: 0, espera: "Amanecer",
          por: "`int()` convierte el texto '1' en el número 1, y entonces `respuesta == 1` sí da `True`. Sin convertir, siempre saldría Atardecer.",
        },
        {
          id: "u3l6-4", tipo: "opcion", q: "La persona escribe 3. ¿Qué imprime?",
          codigo: `respuesta = int(input('1) Perro  2) Gato: '))
if respuesta == 1:
  print('Equipo perro')
elif respuesta == 2:
  print('Equipo gato')
else:
  print('Opción no válida')`,
          teclado: ["3"],
          ops: ["Opción no válida", "Equipo perro", "Equipo gato", "No imprime nada"], ok: 0, salida: true,
          por: "3 no es 1 ni 2, así que ninguna condición se cumple y corre el `else`. Así se atrapan las respuestas que no esperabas.",
        },
        {
          id: "u3l6-5", tipo: "opcion", q: "Un test de dos preguntas. Cada respuesta le suma puntos a un equipo. ¿Qué imprime?",
          codigo: `rojo = 0
azul = 0
p1 = 2
p2 = 1
if p1 == 1:
  rojo += 1
elif p1 == 2:
  azul += 1
if p2 == 1:
  rojo += 2
elif p2 == 2:
  azul += 2
print(rojo)
print(azul)`,
          ops: ["2\n1", "3\n3", "1\n2", "0\n1"], ok: 0, salida: true,
          por: "Son dos cadenas separadas, y de cada una corre un solo bloque. En la primera, `p1` es 2 y suma 1 a `azul`. En la segunda, `p2` es 1 y suma 2 a `rojo`.",
          tabla: { cols: ["Después de", "rojo", "azul"], filas: [["Las asignaciones", "0", "0"], ["Primer if / elif", "0", "1"], ["Segundo if / elif", "2", "1"]] },
        },
        {
          id: "u3l6-6", tipo: "opcion", q: "Corres este programa muchas veces. ¿Qué mensaje no va a salir nunca?",
          codigo: `import random
n = random.randint(1, 2)
if n == 1:
  print('Sí')
elif n == 2:
  print('No')
else:
  print('Tal vez')`,
          ops: ["Tal vez", "Sí", "No", "Los tres pueden salir"], ok: 0,
          por: "`random.randint(1, 2)` solo puede dar 1 o 2. Como esos dos casos ya los atrapan el `if` y el `elif`, el `else` nunca corre. Para que saliera Tal vez haría falta `random.randint(1, 3)`.",
        },
        {
          id: "u3l6-7", tipo: "orden", q: "El módulo `random` ya está importado. Arma el renglón que guarda en `dado` un número al azar del 1 al 6.",
          piezas: ["dado", "=", "random", ".", "randint", "(1, 6)"], junta: "dado = random.randint(1, 6)", pre: "import random",
          por: "Primero el módulo, luego un punto y después la función: `random.randint`. Entre paréntesis van el menor y el mayor, y los dos pueden salir.",
        },
      ],
    },

  ],
});
