// Paso a Py: los sonidos del juego. No hay archivos de audio: cada sonido se fabrica al momento con Web Audio,
// así que también suenan sin conexión. Si este archivo falta o el navegador no puede sonar, el juego sigue
// igual, en silencio (app.js solo los usa si encuentra window.PASO_SONIDO).
(() => {
  "use strict";
  const AC = window.AudioContext || window.webkitAudioContext;
  const CLAVE = "paso-a-py:sonido";
  const VOLUMEN = 0.6;
  let ctx = null, salida = null, encendido = true;
  try { encendido = localStorage.getItem(CLAVE) !== "no"; } catch (e) { /* sin memoria: queda encendido */ }

  // Frecuencias (Hz) de las notas que se usan.
  const N = { C5: 523.25, E5: 659.26, C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760, C7: 2093, D7: 2349.32, E7: 2637.02, G7: 3135.96 };

  // Una voz: un tono que entra casi de golpe (sin chasquido) y se apaga solo. caida es qué tan larga es la cola.
  function voz(c, destino, frec, t, vol, caida) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(frec, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.setTargetAtTime(0, t + 0.006, caida);
    o.connect(g);
    g.connect(destino);
    o.start(t);
    o.stop(t + 0.006 + caida * 8);   // para entonces ya no se oye: cortar ahí no hace ruido
  }
  // Campanita, como de caja de música: la nota y dos parciales más agudos que se apagan antes. De ahí sale el brillo.
  function campanita(c, destino, frec, t, vol, cola) {
    cola = cola || 0.16;
    voz(c, destino, frec, t, vol, cola);
    voz(c, destino, frec * 2.76, t, vol * 0.3, cola * 0.45);
    if (frec < 2000) voz(c, destino, frec * 5.4, t, vol * 0.1, cola * 0.22);
  }
  // Madera, como de marimba: redonda y corta. Es un sonido suave, para avisar sin regañar.
  function madera(c, destino, frec, t, vol) {
    voz(c, destino, frec, t, vol, 0.09);
    voz(c, destino, frec * 4, t, vol * 0.1, 0.03);
  }

  // Cada sonido se escribe sobre el contexto que le den: así el juego y las pruebas usan las mismas partituras.
  const PARTITURAS = {
    // Acierto: tres campanitas que suben (do, mi, sol) y un destello más arriba, como una estrella.
    acierto(c, d) {
      const t = c.currentTime + 0.01;
      campanita(c, d, N.C6, t, 0.2);
      campanita(c, d, N.E6, t + 0.075, 0.2);
      campanita(c, d, N.G6, t + 0.15, 0.24, 0.24);
      campanita(c, d, N.C7, t + 0.25, 0.11, 0.3);
      campanita(c, d, N.E7, t + 0.31, 0.05, 0.22);
      campanita(c, d, N.G7, t + 0.37, 0.04, 0.26);
    },
    // Error: dos notas de madera que bajan.
    error(c, d) {
      const t = c.currentTime + 0.01;
      madera(c, d, N.E5, t, 0.26);
      madera(c, d, N.C5, t + 0.15, 0.26);
    },
    // Al unir un par: una campanita. Cada par suena un poco más agudo que el anterior.
    par(c, d, n) {
      const escala = [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];
      campanita(c, d, escala[Math.max(0, (n | 0) - 1) % escala.length], c.currentTime + 0.01, 0.16, 0.13);
    },
    // Al equivocarse de par: un toque de madera.
    tropiezo(c, d) { madera(c, d, N.C5, c.currentTime + 0.01, 0.2); },
    // Fin de la sesión: una campanita por cada estrella ganada, al ritmo en que aparecen, y un remate con destellos.
    fin(c, d, estrellas) {
      const t = c.currentTime + 0.05, n = Math.max(0, Math.min(3, estrellas | 0));
      [N.C6, N.E6, N.G6].slice(0, n).forEach((f, i) => campanita(c, d, f, t + 0.1 + i * 0.14, 0.2, 0.2));
      const r = t + 0.22 + n * 0.14;
      [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => campanita(c, d, f, r + i * 0.035, 0.13, 0.42));
      [N.G7, N.E7, N.D7, N.G7, N.C7].forEach((f, i) => campanita(c, d, f, r + 0.2 + i * 0.07, 0.045, 0.2));
    },
    // Al encender el sonido: una sola campanita, para confirmar.
    prueba(c, d) { campanita(c, d, N.G6, c.currentTime + 0.01, 0.2, 0.2); },
  };

  // Los navegadores solo dejan sonar después de un toque o una tecla de la persona: ahí se prepara (o se despierta) el audio.
  function despertar() {
    if (!AC || !encendido) return;
    try {
      if (!ctx) {
        // En iPhone: que los sonidos se mezclen con la música que ya esté sonando y respeten el interruptor de silencio.
        try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (e) { /* opcional */ }
        ctx = new AC();
        salida = ctx.createGain();
        salida.gain.value = VOLUMEN;
        salida.connect(ctx.destination);
      }
      if (ctx.state !== "running" && ctx.resume) { const r = ctx.resume(); if (r && r.catch) r.catch(() => {}); }
    } catch (e) { ctx = null; }
  }

  function tocar(nombre, dato) {
    if (!encendido || !ctx || !PARTITURAS[nombre]) return;
    const ya = () => { try { PARTITURAS[nombre](ctx, salida, dato); } catch (e) { /* sin sonido */ } };
    if (ctx.state === "running") { ya(); return; }
    // El audio estaba dormido: se despierta y, si tarda, el sonido se omite (uno atrasado confunde más de lo que ayuda).
    const t0 = Date.now();
    try { const r = ctx.resume(); if (r && r.then) r.then(() => { if (Date.now() - t0 < 500) ya(); }, () => {}); } catch (e) { /* sin sonido */ }
  }

  // Enciende o apaga el sonido y lo recuerda en este dispositivo. Devuelve cómo quedó.
  function alternar() {
    encendido = !encendido;
    try { localStorage.setItem(CLAVE, encendido ? "si" : "no"); } catch (e) { /* sin memoria */ }
    if (encendido) { despertar(); tocar("prueba"); }
    else if (ctx && ctx.suspend) { try { const r = ctx.suspend(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* da igual */ } }
    return encendido;
  }

  ["pointerup", "touchend", "mousedown", "keydown", "click"].forEach(ev =>
    document.addEventListener(ev, e => { if (e.isTrusted) despertar(); }, { capture: true, passive: true }));
  // Con la app en segundo plano no hace falta tener el audio encendido.
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    try {
      const r = document.hidden ? (ctx.suspend && ctx.suspend()) : (encendido && ctx.resume && ctx.resume());
      if (r && r.catch) r.catch(() => {});
    } catch (e) { /* da igual */ }
  });

  window.PASO_SONIDO = {
    disponible: !!AC,
    encendido: () => encendido,
    alternar,
    tocar,
    // Para pruebas: escribe un sonido en el contexto que se le dé (por ejemplo, uno que no suena y solo graba).
    trazar: (nombre, c, destino, dato) => PARTITURAS[nombre](c, destino, dato),
    nombres: Object.keys(PARTITURAS),
    estado: () => (ctx ? ctx.state : "sin iniciar"),
  };
})();
