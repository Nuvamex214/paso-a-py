// Paso a Py: lógica del juego. Las preguntas viven en contenido-u*.js (window.PASO).
(() => {
  "use strict";

  const UNIDADES = (window.PASO && window.PASO.unidades) || [];
  const LECCIONES = new Map();
  const PREGUNTAS = new Map();
  UNIDADES.forEach((unidad, ui) => unidad.lecciones.forEach((lec, li) => {
    LECCIONES.set(lec.id, { lec, unidad, ui, li });
    lec.preguntas.forEach(p => PREGUNTAS.set(p.id, p));
  }));

  /* ---------- utilidades ---------- */

  const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = s => String(s).replace(/[&<>"']/g, c => ESCAPES[c]);
  // Texto normal con `código` entre acentos graves.
  const fmt = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
  const barajar = lista => {
    const b = lista.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  const rango = n => Array.from({ length: n }, (_, i) => i);
  // Número de día en la hora local, para la racha y el repaso espaciado.
  const hoy = () => {
    const d = new Date();
    return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
  };
  const plural = (n, uno, varios) => n + " " + (n === 1 ? uno : varios);
  const enfocar = el => { if (el) try { el.focus({ preventScroll: true }); } catch (e) { /* sin foco */ } };

  const svg = (cuerpo, extra) => `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra || ""}>${cuerpo}</svg>`;
  const trazo = d => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ESTRELLA = `<path fill="currentColor" stroke-linejoin="round" d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/>`;
  const ICONO = {
    llama: svg(`<path fill="currentColor" d="M12 2c.5 3 3 4.6 4.6 7.2 1 1.6 1.4 3.2 1.4 4.8a6 6 0 0 1-12 0c0-1.9.7-3.5 1.9-4.9.3 1.3 1 2.2 2 2.7C9.5 8.6 10.3 5 12 2z"/>`),
    rayo: svg(`<path fill="currentColor" d="M13.5 2 4.5 13.5h6l-1.2 8.5 9.2-12h-6.2z"/>`),
    palomita: svg(trazo("M5 12.5l4.5 4.5L19 7.5")),
    equis: svg(trazo("M6 6l12 12M18 6L6 18")),
    atras: svg(trazo("M15 5l-7 7 7 7")),
    candado: svg(`<path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><rect x="5.5" y="11" width="13" height="9" rx="2.5" fill="currentColor"/>`),
    ruta: svg(trazo("M7 4h5a4 4 0 0 1 0 8H9a4 4 0 0 0 0 8h8")),
    chuleta: svg(trazo("M6 4h9l3 3v13H6zM9.5 10h5M9.5 14h5")),
  };
  // Cabeza de la víbora: va sobre la lección que toca.
  const CARA = `<svg class="cara" viewBox="0 0 64 84" aria-hidden="true">
    <path d="M32 58v13m0 0l-5 8m5-8l5 8" fill="none" stroke="#D6364F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="22" cy="27" r="5.5" fill="#13233D"/><circle cx="42" cy="27" r="5.5" fill="#13233D"/>
    <circle cx="23.6" cy="25.2" r="1.7" fill="#FFFFFF"/><circle cx="43.6" cy="25.2" r="1.7" fill="#FFFFFF"/>
    <path d="M25 40q7 5 14 0" fill="none" stroke="#13233D" stroke-width="2.6" stroke-linecap="round"/>
  </svg>`;

  /* ---------- resaltado de código ---------- */

  const PALABRAS = new Set(["if", "elif", "else", "while", "for", "in", "import", "and", "or", "not", "pass"]);
  const VALORES = new Set(["True", "False", "None"]);
  const FUNCIONES = new Set(["print", "input", "int", "float", "str", "bool", "range", "random", "randint"]);
  const TROZO = /(#.*$)|(f?'(?:\\.|[^'\\])*'?|f?"(?:\\.|[^"\\])*"?)|(___)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z_0-9]*)/g;

  // Devuelve un renglón de HTML por cada renglón de código.
  function resaltar(codigo) {
    return String(codigo).split("\n").map(renglon => {
      let html = "", i = 0, m;
      TROZO.lastIndex = 0;
      while ((m = TROZO.exec(renglon))) {
        html += esc(renglon.slice(i, m.index));
        const t = m[0];
        if (m[1]) html += `<span class="c-com">${esc(t)}</span>`;
        else if (m[2]) html += `<span class="c-str">${esc(t)}</span>`;
        else if (m[3]) html += `<span class="hueco" data-hueco>&nbsp;</span>`;
        else if (m[4] || VALORES.has(t)) html += `<span class="c-num">${t}</span>`;
        else if (PALABRAS.has(t)) html += `<span class="c-kw">${t}</span>`;
        else if (FUNCIONES.has(t)) html += `<span class="c-fn">${t}</span>`;
        else html += esc(t);
        i = m.index + t.length;
        if (t.length === 0) TROZO.lastIndex++;
      }
      return html + esc(renglon.slice(i));
    });
  }
  const bloque = codigo => `<div class="codigo"><pre>${resaltar(codigo).join("\n")}</pre></div>`;

  /* ---------- progreso: guardado local y en la nube ---------- */

  const CLAVE = "paso-a-py:v1";
  const CLAVE_SESION = "paso-a-py:sesion";
  const INTERVALOS = [0, 1, 2, 4, 7, 14]; // días hasta el siguiente repaso, según la caja
  const MAX_INTERVALO = INTERVALOS[INTERVALOS.length - 1];
  // Los id tienen la forma u1l2 (lección) o u1l2-3 (pregunta). Cualquier otra llave se descarta.
  const ID_VALIDO = /^u\d{1,3}l\d{1,3}(-\d{1,3})?$/;
  const vacio = () => ({ v: 1, xp: 0, racha: 0, ultimo: 0, lec: {}, tar: {}, mod: 0 });

  // Acepta datos guardados (del navegador o de la nube) y devuelve un estado con forma segura.
  function limpiar(d) {
    const o = vacio();
    if (!d || typeof d !== "object") return o;
    o.xp = Math.max(0, d.xp | 0);
    o.racha = Math.max(0, d.racha | 0);
    o.ultimo = Math.max(0, d.ultimo | 0);
    o.mod = Number(d.mod) || 0;
    if (d.lec && typeof d.lec === "object") {
      for (const k of Object.keys(d.lec).slice(0, 500)) {
        const x = d.lec[k];
        if (ID_VALIDO.test(k) && x && typeof x === "object") o.lec[k] = { e: Math.min(3, Math.max(0, x.e | 0)), n: Math.max(0, x.n | 0) };
      }
    }
    if (d.tar && typeof d.tar === "object") {
      for (const k of Object.keys(d.tar).slice(0, 5000)) {
        const x = d.tar[k];
        if (ID_VALIDO.test(k) && x && typeof x === "object") o.tar[k] = { c: Math.min(5, Math.max(0, x.c | 0)), d: Math.max(0, x.d | 0), m: Number(x.m) || 0 };
      }
    }
    return o;
  }

  // Une dos estados sin perder avance: sirve para juntar el teléfono con la computadora,
  // o una pestaña con la app instalada. Da lo mismo en qué orden se unan.
  function fusionar(a, b) {
    const o = vacio();
    o.xp = Math.max(a.xp, b.xp);
    // n: quien jugó más recientemente. v: el otro.
    const n = a.ultimo !== b.ultimo ? (a.ultimo > b.ultimo ? a : b) : (a.racha >= b.racha ? a : b);
    const v = n === a ? b : a;
    // Si el otro jugó justo antes de que empezara esta racha (o durante ella), las dos rachas son una sola.
    o.racha = v.ultimo >= n.ultimo - n.racha ? Math.max(n.racha, n.ultimo - v.ultimo + v.racha) : n.racha;
    o.ultimo = n.ultimo;
    o.mod = Math.max(a.mod, b.mod);
    for (const origen of [a.lec, b.lec]) {
      for (const k of Object.keys(origen)) {
        const x = origen[k], y = Object.prototype.hasOwnProperty.call(o.lec, k) ? o.lec[k] : null;
        o.lec[k] = y ? { e: Math.max(x.e, y.e), n: Math.max(x.n, y.n) } : { e: x.e, n: x.n };
      }
    }
    for (const origen of [a.tar, b.tar]) {
      for (const k of Object.keys(origen)) {
        const x = origen[k], y = Object.prototype.hasOwnProperty.call(o.tar, k) ? o.tar[k] : null;
        if (!y || x.m > y.m || (x.m === y.m && (x.c > y.c || (x.c === y.c && x.d > y.d)))) o.tar[k] = { c: x.c, d: x.d, m: x.m };
      }
    }
    return o;
  }
  const huella = o => [
    o.xp, o.racha, o.ultimo,
    Object.keys(o.lec).sort().map(k => `${k}:${o.lec[k].e}:${o.lec[k].n}`).join(","),
    Object.keys(o.tar).sort().map(k => `${k}:${o.tar[k].c}:${o.tar[k].d}:${o.tar[k].m}`).join(","),
  ].join("|");

  function leerLocal() {
    try { return limpiar(JSON.parse(localStorage.getItem(CLAVE) || "null")); } catch (e) { return vacio(); }
  }
  function guardarLocal() {
    try {
      // Otra copia abierta (una pestaña y la app instalada) pudo guardar avance: se une antes de escribir.
      E = fusionar(E, leerLocal());
      localStorage.setItem(CLAVE, JSON.stringify(E));
    } catch (e) { /* sin almacenamiento: el juego sigue */ }
  }
  function tocar() { E.mod = Date.now(); guardarLocal(); }

  // La sesión a medias se guarda aparte, para retomarla si la página se recarga sin querer.
  function leerSesion() {
    try { return JSON.parse(sessionStorage.getItem(CLAVE_SESION) || "null"); } catch (e) { return null; }
  }
  function guardarSesion() {
    try {
      if (ses) sessionStorage.setItem(CLAVE_SESION, JSON.stringify(ses));
      else sessionStorage.removeItem(CLAVE_SESION);
    } catch (e) { /* sin almacenamiento de sesión */ }
  }

  let E = leerLocal();
  let docNube = null, nubeLista = false, subiendo = false, subidaPendiente = false, subidasAuto = 0;
  let huellaNube = null; // lo último que se sabe que está guardado en la nube

  // Dentro de Claude, el progreso también se guarda en la cuenta de quien juega. Si esa parte
  // no está disponible, todo sigue funcionando con el guardado del dispositivo.
  async function conectarNube() {
    try {
      if (!window.claude || typeof window.claude.use !== "function") return;
      const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
      if (!db || !user) return;
      const id = await user.id();
      if (!id) return;
      docNube = db.doc("data/users/" + id + "/progreso");
      docNube.onSnapshot(snap => {
        try {
          const remoto = snap.exists ? limpiar(snap.data()) : null;
          if (remoto) {
            const antes = huella(E);
            E = fusionar(E, remoto);
            if (huella(E) !== antes) {
              guardarLocal();
              if (vista === "ruta") repintarRuta();
            }
          }
          // Solo se escribe cuando el servidor ya confirmó qué hay guardado.
          if (!snap.metadata || snap.metadata.fromCache !== true) {
            nubeLista = true;
            huellaNube = remoto ? huella(remoto) : "";
            const hayDiferencia = remoto ? huella(E) !== huellaNube : E.mod > 0;
            if (hayDiferencia && subidasAuto < 20) { subidasAuto++; subirNube(); }
          }
        } catch (e) { /* un dato raro no debe tirar el juego */ }
      }, () => { nubeLista = false; docNube = null; });
    } catch (e) { /* sin nube */ }
  }
  function subirNube() {
    if (!nubeLista || !docNube) return;
    const enviada = huella(E);
    if (enviada === huellaNube) return; // nada nuevo que guardar
    if (subiendo) { subidaPendiente = true; return; }
    subiendo = true;
    let promesa;
    try { promesa = docNube.set(JSON.parse(JSON.stringify(E))); } catch (e) { subiendo = false; return; }
    Promise.resolve(promesa).then(() => { huellaNube = enviada; }, () => {}).then(() => {
      subiendo = false;
      if (subidaPendiente) { subidaPendiente = false; subirNube(); }
    });
  }

  /* ---------- reglas del juego ---------- */

  const hecha = id => !!(E.lec[id] && E.lec[id].n > 0);
  const hechasEn = unidad => unidad.lecciones.filter(l => hecha(l.id)).length;
  const rachaViva = () => (E.ultimo >= hoy() - 1 ? E.racha : 0);
  const vistas = () => Object.keys(E.tar).filter(k => PREGUNTAS.has(k));
  // Una fecha de repaso más lejana que el intervalo máximo solo puede venir de un reloj mal puesto: cuenta como vencida.
  const vencida = t => t.d <= hoy() || t.d > hoy() + MAX_INTERVALO;
  const pendientes = () => vistas().filter(k => vencida(E.tar[k]));

  // Repaso espaciado: acertar a la primera manda la pregunta más lejos; fallarla la trae a hoy.
  // Acertar una pregunta que todavía no tocaba repasar no cambia su calendario.
  function calificar(id, bien) {
    const previa = E.tar[id];
    const t = previa ? { c: previa.c, d: previa.d, m: previa.m } : { c: 0, d: 0, m: 0 };
    if (!bien) { t.c = 0; t.d = hoy(); }
    else if (!previa || vencida(previa)) { t.c = Math.min(t.c + 1, 5); t.d = hoy() + INTERVALOS[t.c]; }
    else return;
    t.m = Date.now();
    E.tar[id] = t;
  }

  const idsRepaso = () => barajar(pendientes().sort((a, b) => E.tar[a].c - E.tar[b].c || E.tar[a].d - E.tar[b].d).slice(0, 10));
  const idsMezcla = () => barajar(barajar(vistas()).sort((a, b) => E.tar[a].c - E.tar[b].c).slice(0, 8));

  /* ---------- pantallas ---------- */

  const raiz = document.getElementById("app");
  let vista = "ruta";
  let ctx = {};
  let ses = null;         // sesión de preguntas en curso
  let actual = null;      // pregunta en pantalla
  let avisoReloj = 0;
  let diaPintado = 0;     // día con el que se dibujó la ruta
  let bloqueoHasta = 0;   // para que un doble toque no se salte una pantalla
  let copiaLista = false; // la app ya quedó guardada en el dispositivo (fuera de Claude)

  function ir(v, c) { vista = v; ctx = c || {}; pintar(); enfocar(raiz.querySelector("[data-foco]")); }
  function pintar() { cerrarAviso(); VISTAS[vista](); }
  // Vuelve a dibujar la ruta sin mover a la persona de donde estaba.
  function repintarRuta() {
    const antes = raiz.querySelector(".rollo");
    const y = antes ? antes.scrollTop : 0;
    pintar();
    const despues = raiz.querySelector(".rollo");
    if (despues) despues.scrollTop = y;
  }

  function aviso(texto) {
    cerrarAviso();
    const d = document.createElement("div");
    d.className = "aviso";
    d.setAttribute("role", "status");
    d.textContent = texto;
    raiz.appendChild(d);
    avisoReloj = setTimeout(cerrarAviso, 2600);
  }
  function cerrarAviso() {
    clearTimeout(avisoReloj);
    const d = raiz.querySelector(".aviso");
    if (d) d.remove();
  }

  const pestanas = activa => `<nav class="pestanas" aria-label="Secciones">
    <button class="pestana" data-accion="ruta" ${activa === "ruta" ? 'aria-current="page"' : ""}>${ICONO.ruta}Ruta</button>
    <button class="pestana" data-accion="chuletas" ${activa === "chuletas" ? 'aria-current="page"' : ""}>${ICONO.chuleta}Chuletas</button>
  </nav>`;

  const estrellitas = n => rango(3).map(i => svg(ESTRELLA, `class="estrellita${i < n ? " on" : ""}"`)).join("");

  const ALTO = 104; // alto de cada tramo de la víbora

  function pintarUnidad(unidad, ui) {
    const n = unidad.lecciones.length;
    const hechas = hechasEn(unidad);
    const cabeza = unidad.lecciones.findIndex(l => !hecha(l.id)); // -1: unidad terminada
    const x = i => (i % 2 === 0 ? 26 : 74);
    const y = i => ALTO * i + ALTO / 2;
    const camino = hasta => {
      let d = `M${x(0)} ${y(0)}`;
      for (let i = 1; i <= hasta; i++) {
        const medio = (y(i - 1) + y(i)) / 2;
        d += ` C${x(i - 1)} ${medio} ${x(i)} ${medio} ${x(i)} ${y(i)}`;
      }
      return d;
    };
    const hasta = cabeza === -1 ? n - 1 : cabeza;
    const pasos = unidad.lecciones.map((lec, li) => {
      const esHecha = hecha(lec.id), esActual = li === cabeza, cerrada = !esHecha && !esActual;
      const clase = esHecha ? "hecha" : esActual ? "actual" : "cerrada";
      const estado = esHecha ? estrellitas(E.lec[lec.id].e) : esActual ? (li === 0 ? "Empieza aquí" : "Sigue aquí") : "Termina la anterior";
      const voz = esHecha ? `Completa, ${E.lec[lec.id].e} de 3 estrellas` : esActual ? "Disponible" : "Bloqueada";
      return `<button class="paso ${li % 2 === 0 ? "izq" : "der"} ${clase}" style="top:${ALTO * li + (ALTO - 76) / 2}px"
        data-accion="${cerrada ? "cerrada" : "leccion"}" data-id="${lec.id}" aria-label="Lección ${li + 1}: ${esc(lec.titulo)}. ${voz}.">
        <span class="nodo">${esHecha ? ICONO.palomita : esActual ? CARA : ICONO.candado}</span>
        <span class="rotulo"><span class="rotulo-titulo">${esc(lec.titulo)}</span><span class="rotulo-estado">${estado}</span></span>
      </button>`;
    }).join("");
    return `<section class="unidad" aria-labelledby="t-${unidad.id}">
      <header class="unidad-cab">
        <div><p class="unidad-num">Unidad ${ui + 1}</p><h2 id="t-${unidad.id}">${esc(unidad.titulo)}</h2><p class="unidad-sub">${esc(unidad.sub)}</p></div>
        <p class="unidad-avance">${hechas} de ${n}</p>
      </header>
      <div class="vibora" style="height:${ALTO * n}px">
        <svg class="cuerpo" viewBox="0 0 100 ${ALTO * n}" preserveAspectRatio="none" aria-hidden="true">
          <path class="cola${hechas ? " hecha" : ""}" d="M${x(0)} ${y(0) - 50}L${x(0)} ${y(0) - 24}"/>
          <path class="cuerpo-base" d="${camino(n - 1)}"/>
          ${hasta > 0 ? `<path class="cuerpo-hecho" d="${camino(hasta)}"/><path class="cuerpo-escama" d="${camino(hasta)}"/>` : ""}
        </svg>
        ${pasos}
      </div>
    </section>`;
  }

  function pintarRuta() {
    diaPintado = hoy();
    const pend = pendientes();
    const nuevo = vistas().length === 0;
    const practicoHoy = E.ultimo === diaPintado;
    const racha = rachaViva();
    let tarjeta;
    if (nuevo) {
      tarjeta = `<section class="hoy"><h2>Repasa lo que ya viste en Codédex</h2>
        <p>Cuatro unidades, del ejercicio 1 al 21. Cada lección trae una chuleta y de 6 a 12 preguntas, y se termina en unos 5 minutos. Puedes empezar por la unidad que quieras.</p>
        <button class="boton" data-accion="leccion" data-id="${UNIDADES[0].lecciones[0].id}">Empezar por el principio</button></section>`;
    } else if (pend.length) {
      tarjeta = `<section class="hoy"><h2>Repaso de hoy</h2>
        <p>${pend.length === 1 ? "Tienes 1 pregunta que conviene volver a ver." : `Tienes ${pend.length} preguntas que conviene volver a ver.`}</p>
        <button class="boton" data-accion="repaso">Repasar ahora</button></section>`;
    } else {
      tarjeta = `<section class="hoy"><h2>${practicoHoy ? "Hoy ya practicaste" : "Sin repasos pendientes"}</h2>
        <p>${practicoHoy ? "No te queda nada por repasar hoy. Si quieres seguir, avanza en la ruta o haz una práctica mezclada." : "Avanza en la ruta o calienta con una práctica mezclada de lo que ya contestaste."}</p>
        ${vistas().length >= 4 ? `<button class="boton suave" data-accion="mezcla">Práctica mezclada</button>` : ""}</section>`;
    }
    raiz.innerHTML = `<div class="pantalla">
      <header class="tope">
        <h1 class="marca" tabindex="-1" data-foco>Paso a Py</h1>
        <div class="marcadores">
          <span class="marcador${racha && practicoHoy ? " viva" : ""}" title="Racha de días seguidos">${ICONO.llama}<span>${plural(racha, "día", "días")}</span></span>
          <span class="marcador xp" title="Puntos de experiencia">${ICONO.rayo}<span>${E.xp} XP</span></span>
        </div>
      </header>
      <main class="rollo">
        ${tarjeta}
        ${UNIDADES.map(pintarUnidad).join("")}
        <div class="pie-ruta"><p>Lo que sigue en Codédex es Lists. Cuando la termines, pide que se agregue aquí como Unidad 5.</p><p id="pie-conexion" hidden></p></div>
      </main>
      ${pestanas("ruta")}
    </div>`;
    pintarConexion();
    if (ctx.foco) {
      const paso = raiz.querySelector(`.paso[data-id="${ctx.foco}"]`);
      if (paso) paso.scrollIntoView({ block: "center" });
    }
  }

  // Fuera de Claude, la app se guarda en el dispositivo y funciona sin conexión.
  function pintarConexion() {
    const p = raiz.querySelector("#pie-conexion");
    if (!p || !copiaLista) return;
    const instalada = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
    p.textContent = instalada
      ? "Lista para usarse sin conexión en este dispositivo."
      : "Ya se guardó en este dispositivo y funciona sin conexión. Para abrirla como app, agrégala a tu pantalla de inicio desde el menú del navegador.";
    p.hidden = false;
  }

  const listaChuleta = lec => `<ul class="chuleta">${lec.chuleta.map(c =>
    `<li><p>${fmt(c.t)}</p>${c.c ? bloque(c.c) : ""}${c.m ? `<div class="muestra"><pre>${esc(c.m)}</pre></div>` : ""}</li>`).join("")}</ul>`;

  function pintarIntro() {
    const { lec, ui, li } = LECCIONES.get(ctx.id);
    raiz.innerHTML = `<div class="pantalla intro">
      <div class="barra"><button class="icono" data-accion="ruta" data-id="${lec.id}" aria-label="Volver a la ruta">${ICONO.atras}</button></div>
      <main class="rollo">
        <p class="intro-num">Unidad ${ui + 1}, lección ${li + 1}</p>
        <h1 tabindex="-1" data-foco>${esc(lec.titulo)}</h1>
        <p class="intro-ref">Refuerza de Codédex: ${esc(lec.refuerza)}.</p>
        <h2 class="intro-sub">Chuleta</h2>
        ${listaChuleta(lec)}
      </main>
      <div class="muelle"><button class="boton" data-accion="empezar" data-id="${lec.id}">Empezar las ${lec.preguntas.length} preguntas</button></div>
    </div>`;
  }

  function pintarChuletas() {
    raiz.innerHTML = `<div class="pantalla chuletas">
      <main class="rollo" style="padding-top:calc(18px + env(safe-area-inset-top))">
        <h1 tabindex="-1" data-foco>Chuletas</h1>
        <p class="chuletas-nota">Lo esencial de cada lección, para consultar rápido.</p>
        ${UNIDADES.map((u, ui) => `<section class="chuletas-unidad"><h2>Unidad ${ui + 1}. ${esc(u.titulo)}</h2>
          ${u.lecciones.map(l => `<details class="chuleta-lec"><summary>${esc(l.titulo)}</summary>${listaChuleta(l)}</details>`).join("")}
        </section>`).join("")}
      </main>
      ${pestanas("chuletas")}
    </div>`;
  }

  /* ---------- tipos de pregunta ---------- */
  // Cada tipo arma su zona de respuesta y devuelve { evaluar() } que dice si estuvo bien.

  // Marca un elemento como acierto o error con color, icono y un texto para lectores de pantalla.
  function sellar(el, bien, texto) {
    el.classList.add(bien ? "bien" : "mal");
    el.insertAdjacentHTML("beforeend", `<span class="sello">${bien ? ICONO.palomita : ICONO.equis}<span class="oculto">${esc(texto)}</span></span>`);
  }
  // Para los tipos donde se elige un solo elemento de una lista (opciones, fichas, renglones).
  function eleccionUnica(zona, selector, avisar, alElegir) {
    const botones = [...zona.querySelectorAll(selector)];
    let sel = -1;
    zona.addEventListener("click", e => {
      const b = e.target.closest(selector);
      if (!b || b.disabled) return;
      sel = +b.dataset.i;
      botones.forEach(o => { o.classList.toggle("elegida", o === b); o.setAttribute("aria-pressed", String(o === b)); });
      if (alElegir) alElegir(sel);
      avisar(true);
    });
    return {
      cerrar(correcta) {
        botones.forEach(o => {
          const i = +o.dataset.i;
          o.disabled = true;
          o.classList.remove("elegida");
          if (i === correcta) sellar(o, true, i === sel ? "Tu respuesta, correcta" : "Respuesta correcta");
          else if (i === sel) sellar(o, false, "Tu respuesta, incorrecta");
        });
        return sel === correcta;
      },
    };
  }

  const TIPOS = {
    opcion(q, zona, avisar) {
      const mono = q.salida || q.opsCodigo || q.ops.some(o => o.includes("\n"));
      zona.innerHTML = `<div class="ops" role="group" aria-label="Opciones">${barajar(rango(q.ops.length)).map(i =>
        `<button type="button" class="op" aria-pressed="false" data-i="${i}">${mono ? `<pre>${esc(q.ops[i])}</pre>` : `<span>${fmt(q.ops[i])}</span>`}</button>`).join("")}</div>`;
      const lista = eleccionUnica(zona, ".op", avisar);
      return { evaluar: () => ({ bien: lista.cerrar(q.ok) }) };
    },

    hueco(q, zona, avisar, cuerpo) {
      const hueco = cuerpo.querySelector("[data-hueco]");
      zona.innerHTML = `<div class="fichas" role="group" aria-label="Opciones para el hueco">${barajar(rango(q.ops.length)).map(i =>
        `<button type="button" class="ficha" aria-pressed="false" data-i="${i}"><span>${esc(q.ops[i])}</span></button>`).join("")}</div>`;
      const lista = eleccionUnica(zona, ".ficha", avisar, sel => {
        if (hueco) { hueco.textContent = q.ops[sel]; hueco.classList.add("lleno"); }
      });
      return {
        evaluar() {
          const bien = lista.cerrar(q.ok);
          if (hueco) hueco.classList.add(bien ? "bien" : "mal");
          return { bien };
        },
      };
    },

    orden(q, zona, avisar) {
      const base = q.lineas || q.piezas;
      const enLinea = !q.lineas;
      let banco = barajar(rango(base.length));
      for (let k = 0; k < 8 && banco.every((v, i) => base[v] === base[i]); k++) banco = barajar(banco);
      let puesto = [];
      let cerrado = false;
      zona.innerHTML = `<div class="armado${enLinea ? " en-linea" : ""}" role="group" aria-label="Tu respuesta"></div>
        <p class="ayuda">Toca las piezas en orden. Toca una ya colocada para regresarla.</p>
        <div class="banco${enLinea ? " en-linea" : ""}" role="group" aria-label="Piezas disponibles"></div>`;
      const elArmado = zona.querySelector(".armado"), elBanco = zona.querySelector(".banco");
      const pieza = (i, donde) => `<button type="button" class="pieza" data-i="${i}" data-donde="${donde}"${cerrado ? " disabled" : ""}>${resaltar(base[i]).join("")}</button>`;
      const dibujar = () => {
        elArmado.innerHTML = puesto.length ? puesto.map(i => pieza(i, "a")).join("") : `<span class="armado-vacio">Aquí se arma tu código</span>`;
        elBanco.innerHTML = banco.map(i => pieza(i, "b")).join("");
        avisar(banco.length === 0);
      };
      zona.addEventListener("click", e => {
        const b = e.target.closest(".pieza");
        if (!b || cerrado) return;
        const i = +b.dataset.i;
        if (b.dataset.donde === "b") { banco = banco.filter(v => v !== i); puesto.push(i); }
        else { puesto = puesto.filter(v => v !== i); banco.push(i); }
        dibujar();
      });
      dibujar();
      return {
        evaluar() {
          cerrado = true;
          const bien = puesto.length === base.length && puesto.every((v, k) => base[v] === base[k]);
          dibujar();
          elArmado.classList.add(bien ? "bien" : "mal");
          return { bien };
        },
      };
    },

    linea(q, zona, avisar) {
      zona.innerHTML = `<div class="codigo codigo-toca" role="group" aria-label="Renglones del código">${resaltar(q.codigo).map((html, i) =>
        `<button type="button" class="renglon" aria-pressed="false" data-i="${i}"><span class="renglon-num">${i + 1}</span><span class="renglon-txt">${html || " "}</span></button>`).join("")}</div>`;
      const lista = eleccionUnica(zona, ".renglon", avisar);
      return { evaluar: () => ({ bien: lista.cerrar(q.ok) }) };
    },

    pares(q, zona, avisar, cuerpo, terminar) {
      const n = q.pares.length;
      const sel = { i: -1, d: -1 };
      let errores = 0, unidos = 0;
      const boton = (lado, i) => {
        const mono = lado === "i" || q.monoDer;
        return `<button type="button" class="par${mono ? " mono" : ""}" aria-pressed="false" data-lado="${lado}" data-i="${i}"><span>${esc(q.pares[i][lado === "i" ? 0 : 1])}</span></button>`;
      };
      zona.innerHTML = `<p class="ayuda">Toca uno de cada lado para unirlos.</p><div class="pares">
        <div class="pares-col" role="group" aria-label="Columna izquierda">${barajar(rango(n)).map(i => boton("i", i)).join("")}</div>
        <div class="pares-col" role="group" aria-label="Columna derecha">${barajar(rango(n)).map(i => boton("d", i)).join("")}</div></div>`;
      const busca = (lado, i) => zona.querySelector(`.par[data-lado="${lado}"][data-i="${i}"]`);
      const soltar = b => { b.classList.remove("elegida"); b.setAttribute("aria-pressed", "false"); };
      zona.addEventListener("click", e => {
        const b = e.target.closest(".par");
        if (!b || b.disabled) return;
        const lado = b.dataset.lado, i = +b.dataset.i;
        if (sel[lado] >= 0) soltar(busca(lado, sel[lado]));
        sel[lado] = sel[lado] === i ? -1 : i;
        if (sel[lado] >= 0) { b.classList.add("elegida"); b.setAttribute("aria-pressed", "true"); }
        if (sel.i < 0 || sel.d < 0) return;
        const a = busca("i", sel.i), c = busca("d", sel.d);
        soltar(a); soltar(c);
        if (sel.i === sel.d) {
          a.disabled = c.disabled = true;
          sellar(a, true, "Unido"); sellar(c, true, "Unido");
          unidos++;
        } else {
          errores++;
          a.classList.add("mal"); c.classList.add("mal");
          setTimeout(() => { a.classList.remove("mal"); c.classList.remove("mal"); }, 450);
        }
        sel.i = sel.d = -1;
        if (unidos === n) terminar({ bien: errores === 0 });
      });
      return { evaluar: () => ({ bien: false }) };
    },

    escribe(q, zona, avisar) {
      // Siempre teclado de texto: el numérico de iPhone no tiene tecla para enviar, punto ni signo menos.
      zona.innerHTML = `<label class="escribe"><span class="escribe-rotulo">Tu respuesta</span>
        <input id="respuesta" class="escribe-campo" type="text" inputmode="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></label>`;
      const campo = zona.querySelector("input");
      campo.addEventListener("input", () => avisar(campo.value.trim() !== ""));
      campo.addEventListener("keydown", e => { if (e.key === "Enter" && campo.value.trim() !== "") { e.preventDefault(); comprobar(); } });
      return {
        evaluar() {
          const valor = campo.value.trim();
          const bien = valor === q.resp;
          campo.disabled = true;
          campo.classList.add(bien ? "bien" : "mal");
          return { bien, casi: !bien && valor.toLowerCase() === q.resp.toLowerCase() };
        },
      };
    },
  };

  // Lo que se muestra como respuesta correcta cuando no quedó marcada en la propia pregunta.
  function respuestaCorrecta(q) {
    if (q.tipo === "orden") return bloque(q.lineas ? q.lineas.join("\n") : q.junta);
    if (q.tipo === "escribe") return `<pre class="resp-mono">${esc(q.resp)}</pre>`;
    return "";
  }

  const tablaTraza = t => `<div class="traza-caja"><table class="traza"><caption>Paso a paso</caption>
    <thead><tr>${t.cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead>
    <tbody>${t.filas.map(f => `<tr>${f.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

  const ELOGIOS = ["Correcto", "Bien hecho", "Eso es", "Exacto"];

  /* ---------- sesión de preguntas ---------- */

  function empezar(tipo, ids, lecId) {
    if (!ids.length) return;
    ses = { tipo, lecId: lecId || null, cola: ids.slice(), i: 0, total: ids.length, resueltas: 0, primera: {}, xp: 0, espera: false };
    guardarSesion();
    ir("juego");
  }

  function pintarJuego() {
    const id = ses.cola[ses.i];
    const q = PREGUNTAS.get(id);
    const repetida = id in ses.primera;
    raiz.innerHTML = `<div class="pantalla juego">
      <div class="barra">
        <button class="icono" data-accion="pedir-salir" aria-label="Salir de la sesión">${ICONO.equis}</button>
        <div class="avance" role="progressbar" aria-label="Avance de la sesión" aria-valuemin="0" aria-valuemax="${ses.total}" aria-valuenow="${ses.resueltas}"><span style="width:${Math.min(100, (ses.resueltas / ses.total) * 100)}%"></span></div>
        <span class="avance-num">${ses.resueltas}/${ses.total}</span>
      </div>
      <main class="rollo"><div class="pregunta">
        ${repetida ? `<p class="repetida">Va de nuevo, para que quede.</p>` : ""}
        <h1 class="enunciado" tabindex="-1" data-foco>${fmt(q.q)}</h1>
        ${q.muestra ? `<div class="muestra"><p class="muestra-rotulo">${esc(q.rotulo || "Salida")}</p><pre>${esc(q.muestra)}</pre></div>` : ""}
        ${q.codigo && q.tipo !== "linea" ? bloque(q.codigo) : ""}
        <div class="zona"></div>
      </div></main>
      <div class="muelle" id="muelle">
        <div class="veredicto" id="veredicto" hidden></div>
        <button class="boton" id="accion" data-accion="comprobar" disabled>Comprobar</button>
      </div>
    </div>`;
    const boton = raiz.querySelector("#accion");
    const avisar = lista => { if (actual && !actual.resuelta) boton.disabled = !lista; };
    actual = { q, id, resuelta: false, ctrl: null };
    actual.ctrl = TIPOS[q.tipo](q, raiz.querySelector(".zona"), avisar, raiz.querySelector(".pregunta"), resolver);
    if (q.tipo === "pares") raiz.querySelector("#muelle").hidden = true; // se califica solo al unir el último par
  }

  function comprobar() {
    if (!actual || actual.resuelta) return;
    resolver(actual.ctrl.evaluar());
  }

  function resolver(resultado) {
    if (!ses || !actual || actual.resuelta) return;
    actual.resuelta = true;
    bloqueoHasta = performance.now() + 450;
    const { q, id } = actual;
    const bien = !!resultado.bien;
    const primeraVez = !(id in ses.primera);
    if (primeraVez) { ses.primera[id] = bien; calificar(id, bien); }
    if (bien) {
      const puntos = primeraVez ? 10 : 4;
      ses.xp += puntos;
      E.xp += puntos;
      ses.resueltas++;
    } else {
      ses.cola.push(id);
    }
    ses.espera = true;
    tocar();
    guardarSesion();

    const muelle = raiz.querySelector("#muelle"), veredicto = raiz.querySelector("#veredicto"), boton = raiz.querySelector("#accion");
    const correcta = bien ? "" : respuestaCorrecta(q);
    muelle.hidden = false;
    muelle.classList.add(bien ? "bien" : "mal");
    veredicto.innerHTML = `<p class="veredicto-titulo" tabindex="-1">${bien ? ICONO.palomita : ICONO.equis}${bien ? ELOGIOS[Math.floor(Math.random() * ELOGIOS.length)] : "Todavía no"}</p>
      ${correcta ? `<div class="veredicto-resp"><span class="veredicto-rotulo">Respuesta correcta</span>${correcta}</div>` : ""}
      <p class="veredicto-por">${fmt(q.por)}</p>
      ${q.tabla ? tablaTraza(q.tabla) : ""}
      ${resultado.casi ? `<p class="veredicto-por">Casi: solo cambian las mayúsculas, y para Python eso es otra respuesta.</p>` : ""}
      ${bien ? "" : `<p class="veredicto-nota">Te la vuelvo a poner al final.</p>`}`;
    veredicto.hidden = false;
    veredicto.scrollTop = 0;
    boton.hidden = false;
    boton.disabled = false;
    boton.textContent = "Continuar";
    boton.dataset.accion = "continuar";
    const barra = raiz.querySelector(".avance");
    barra.setAttribute("aria-valuenow", ses.resueltas);
    barra.firstElementChild.style.width = Math.min(100, (ses.resueltas / ses.total) * 100) + "%";
    raiz.querySelector(".avance-num").textContent = `${ses.resueltas}/${ses.total}`;
    // Mover el foco al veredicto cierra el teclado en el celular y hace que un lector de pantalla lo lea.
    enfocar(veredicto.querySelector(".veredicto-titulo"));
  }

  function continuar() {
    if (!ses) return ir("ruta");
    ses.espera = false;
    ses.i++;
    guardarSesion();
    if (ses.i >= ses.cola.length) terminar();
    else { pintarJuego(); enfocar(raiz.querySelector("[data-foco]")); }
  }

  function terminar() {
    const ids = Object.keys(ses.primera);
    const aLaPrimera = ids.filter(k => ses.primera[k]).length;
    const fallos = ids.length - aLaPrimera;
    const d = hoy();
    // Si la fecha guardada es de un día futuro (reloj corregido), la racha se respeta y no se toca.
    if (E.ultimo < d) { E.racha = E.ultimo === d - 1 ? E.racha + 1 : 1; E.ultimo = d; }
    let estrellas = 0, siguiente = null;
    if (ses.tipo === "leccion") {
      estrellas = fallos === 0 ? 3 : fallos <= 2 ? 2 : 1;
      const antes = E.lec[ses.lecId] || { e: 0, n: 0 };
      E.lec[ses.lecId] = { e: Math.max(antes.e, estrellas), n: antes.n + 1 };
      const { unidad, ui, li } = LECCIONES.get(ses.lecId);
      const sig = unidad.lecciones[li + 1] || (UNIDADES[ui + 1] && UNIDADES[ui + 1].lecciones[0]);
      if (sig) siguiente = sig.id;
    }
    const resumen = { tipo: ses.tipo, lecId: ses.lecId, estrellas, aLaPrimera, total: ids.length, xp: ses.xp, fallos, siguiente, racha: 0 };
    ses = null;
    actual = null;
    tocar();
    guardarSesion();
    subirNube();
    // Fuera de Claude: pedir al navegador que no borre el progreso si le falta espacio.
    try { if (!window.claude && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* opcional */ }
    resumen.racha = rachaViva();
    ir("fin", resumen);
  }

  function pintarFin() {
    const r = ctx;
    const titulo = r.tipo === "leccion" ? "Lección completa" : r.tipo === "repaso" ? "Repaso terminado" : "Práctica terminada";
    const sub = r.tipo === "leccion" ? esc(LECCIONES.get(r.lecId).lec.titulo) : "";
    const nota = r.fallos === 0
      ? "Sin fallas. Estas preguntas vuelven en unos días, para que no se te olviden."
      : r.fallos === 1 ? "La pregunta que fallaste quedó en tu repaso de hoy." : `Las ${r.fallos} preguntas que fallaste quedaron en tu repaso de hoy.`;
    const botones = [];
    if (r.siguiente) botones.push(`<button class="boton" data-accion="leccion" data-id="${r.siguiente}">Siguiente lección</button>`);
    if (r.fallos > 0) botones.push(`<button class="boton${r.siguiente ? " suave" : ""}" data-accion="repaso">Repasar las que fallé</button>`);
    botones.push(`<button class="boton${botones.length ? " suave" : ""}" data-accion="ruta" data-id="${r.lecId || ""}">Volver a la ruta</button>`);
    raiz.innerHTML = `<div class="pantalla fin">
      <main class="rollo"><div class="fin-caja">
        ${r.tipo === "leccion" ? `<div class="estrellas" role="img" aria-label="${r.estrellas} de 3 estrellas">${rango(3).map(i => svg(ESTRELLA, `class="estrella${i < r.estrellas ? " on" : ""}"`)).join("")}</div>` : ""}
        <div><h1 tabindex="-1" data-foco>${titulo}</h1>${sub ? `<p class="fin-sub">${sub}</p>` : ""}</div>
        <ul class="resumen">
          <li><span>Aciertos a la primera</span><strong>${r.aLaPrimera} de ${r.total}</strong></li>
          <li><span>Experiencia ganada</span><strong>+${r.xp} XP</strong></li>
          <li><span>Racha</span><strong>${plural(r.racha, "día", "días")}</strong></li>
        </ul>
        <p class="fin-nota">${nota}</p>
      </div></main>
      <div class="muelle">${botones.join("")}</div>
    </div>`;
  }

  function pedirSalir() {
    if (raiz.querySelector(".velo")) return;
    const velo = document.createElement("div");
    velo.className = "velo";
    velo.dataset.accion = "cerrar-velo";
    velo.volverA = document.activeElement;
    velo.innerHTML = `<div class="hoja-modal" role="dialog" aria-modal="true" aria-labelledby="salir-titulo">
      <h2 id="salir-titulo">¿Salir de la sesión?</h2>
      <p>Lo que ya contestaste queda guardado, pero la lección solo cuenta como completa si llegas al final.</p>
      <button class="boton" data-accion="cerrar-velo">Seguir aquí</button>
      <button class="boton suave" data-accion="salir">Salir</button>
    </div>`;
    // El foco se queda dentro de la hoja mientras está abierta.
    velo.addEventListener("keydown", e => {
      if (e.key !== "Tab") return;
      const botones = [...velo.querySelectorAll("button")];
      const i = botones.indexOf(document.activeElement);
      e.preventDefault();
      botones[(i + (e.shiftKey ? botones.length - 1 : 1) + botones.length) % botones.length].focus();
    });
    raiz.appendChild(velo);
    enfocar(velo.querySelector(".boton"));
  }
  function cerrarVelo() {
    const velo = raiz.querySelector(".velo");
    if (!velo) return;
    const volverA = velo.volverA;
    velo.remove();
    if (volverA && volverA.isConnected) enfocar(volverA);
  }

  const VISTAS = { ruta: pintarRuta, chuletas: pintarChuletas, intro: pintarIntro, juego: pintarJuego, fin: pintarFin };

  /* ---------- eventos ---------- */

  raiz.addEventListener("click", e => {
    const el = e.target.closest("[data-accion]");
    if (!el || el.disabled) return;
    const accion = el.dataset.accion, id = el.dataset.id;
    // Un doble toque no debe saltarse la explicación ni la pantalla de resultados: justo después
    // de comprobar o de continuar se ignoran los toques de la persona en los botones de navegación.
    if (e.isTrusted && accion !== "comprobar" && performance.now() < bloqueoHasta) return;
    switch (accion) {
      case "ruta": ir("ruta", id ? { foco: id } : {}); break;
      case "chuletas": ir("chuletas"); break;
      case "leccion": if (LECCIONES.has(id)) ir("intro", { id }); break;
      case "cerrada": aviso("Termina la lección anterior para abrir esta."); break;
      case "empezar": empezar("leccion", LECCIONES.get(id).lec.preguntas.map(p => p.id), id); break;
      case "repaso": empezar("repaso", idsRepaso()); break;
      case "mezcla": empezar("mezcla", idsMezcla()); break;
      case "comprobar": comprobar(); break;
      case "continuar": bloqueoHasta = performance.now() + 450; continuar(); break;
      case "pedir-salir": pedirSalir(); break;
      case "cerrar-velo": if (e.target === el || el.tagName === "BUTTON") cerrarVelo(); break;
      case "salir": {
        const foco = ses && ses.lecId;
        ses = null;
        actual = null;
        guardarSesion();
        subirNube();
        ir("ruta", foco ? { foco } : {});
        break;
      }
    }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") cerrarVelo(); });

  // Si la app se quedó abierta y ya es otro día, la ruta se actualiza al volver a ella.
  const alVolver = () => { if (!document.hidden && vista === "ruta" && hoy() !== diaPintado) repintarRuta(); };
  document.addEventListener("visibilitychange", alVolver);
  window.addEventListener("pageshow", alVolver);
  window.addEventListener("focus", alVolver);
  // Otra copia abierta guardó avance.
  window.addEventListener("storage", e => {
    if (e.key !== CLAVE) return;
    const antes = huella(E);
    E = fusionar(E, leerLocal());
    if (huella(E) !== antes && vista === "ruta") repintarRuta();
  });

  /* ---------- arranque ---------- */

  // Retoma el progreso y la sesión a medias tras una recarga (por una actualización o por accidente).
  function retomar(dato) {
    if (!dato || typeof dato !== "object") return;
    if (dato.e) {
      const antes = huella(E);
      E = fusionar(E, limpiar(dato.e));
      if (huella(E) !== antes) { guardarLocal(); if (vista === "ruta") repintarRuta(); }
    }
    const s = dato.ses;
    if (!s || typeof s !== "object" || !Array.isArray(s.cola) || !s.cola.length || !s.cola.every(id => PREGUNTAS.has(id))) return;
    if (s.lecId && !LECCIONES.has(s.lecId)) return;
    const tipo = s.tipo === "repaso" || s.tipo === "mezcla" ? s.tipo : "leccion";
    if (tipo === "leccion" && !s.lecId) return;
    const primera = {};
    if (s.primera && typeof s.primera === "object") for (const k of Object.keys(s.primera)) if (PREGUNTAS.has(k)) primera[k] = !!s.primera[k];
    ses = {
      tipo, lecId: s.lecId || null, cola: s.cola.slice(), i: Math.max(0, s.i | 0),
      total: Math.max(1, s.total | 0), resueltas: Math.max(0, s.resueltas | 0), primera, xp: Math.max(0, s.xp | 0), espera: false,
    };
    if (s.espera) ses.i++;
    guardarSesion();
    if (ses.i >= ses.cola.length) terminar(); else ir("juego");
  }

  if (!UNIDADES.length) {
    raiz.innerHTML = `<p style="padding:24px">No se pudo cargar el contenido del juego. Recarga la página.</p>`;
    return;
  }
  pintar();
  const sesionGuardada = leerSesion();
  const hot = window.claude && window.claude.hot;
  try {
    if (hot && typeof hot.snapshot === "function") hot.snapshot(() => ({ ses: vista === "juego" ? ses : null, e: E }));
    if (hot && typeof hot.ready === "function") hot.ready(retomar);
    else if (hot && hot.data) retomar(hot.data);
  } catch (e) { /* sin recarga en caliente */ }
  if (!ses && sesionGuardada) retomar({ ses: sesionGuardada });
  conectarNube();
  try {
    if (!window.claude && "serviceWorker" in navigator) {
      navigator.serviceWorker.ready.then(registro => {
        copiaLista = true;
        pintarConexion();
        try { if (registro.active) registro.active.postMessage("guardar-fuentes"); } catch (e) { /* las fuentes son opcionales */ }
      }).catch(() => {});
    }
  } catch (e) { /* sin copia local */ }
})();
