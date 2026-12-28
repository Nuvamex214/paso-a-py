# Paso a Py

Juego para practicar los fundamentos de Python desde el celular, en español: lecciones cortas con una chuleta y preguntas de predecir la salida, completar código, ordenar renglones, encontrar el error y unir pares. Funciona sin conexión una vez instalado.

## Usarlo sin conexión

1. Abre la página del juego en el celular, con internet.
2. Agrégala a la pantalla de inicio:
   - iPhone (Safari): botón Compartir, luego "Agregar a inicio".
   - Android (Chrome): menú de tres puntos, luego "Instalar app" o "Agregar a la pantalla principal".
3. Ábrela desde el ícono. A partir de ahí funciona aunque no haya red.

El progreso se guarda en el propio dispositivo. Si borras los datos del navegador o desinstalas la app, se pierde.

## Archivos

- `index.html`: página y estilos.
- `app.js`: lógica del juego (ruta, sesiones, repaso espaciado, guardado).
- `contenido-u1.js` a `contenido-u4.js`: las preguntas, una unidad por archivo. Los campos están explicados al inicio de `contenido-u1.js`.
- `sw.js` y `manifest.webmanifest`: lo que permite instalarla y usarla sin conexión.
- `iconos/`: íconos de la app.
- `herramientas/`: utilidades que no forman parte del juego.

## Cambiar o agregar preguntas

1. Edita el archivo `contenido-uN.js` de la unidad. No cambies los `id` existentes: el progreso guardado depende de ellos.
2. Comprueba las respuestas. El verificador ejecuta el código de cada pregunta en Python y lo compara con la respuesta marcada (usa `jsc`, que viene con macOS):

   ```bash
   python3 herramientas/verificar.py
   ```

3. Sube el número de `VERSION` en `sw.js`, para que los teléfonos descarguen la copia nueva.
