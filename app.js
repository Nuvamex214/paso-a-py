// Paso a Py: lógica del juego. Las preguntas viven en contenido-u*.js (window.PASO).
(() => {
  "use strict";

  // Las unidades de Linux llegan en su propia lista (window.PASO.linux): una copia vieja de app.js, que no
  // sabría mostrarlas, no las ve si el teléfono quedó a medio actualizar.
  const UNIDADES = window.PASO ? (window.PASO.unidades || []).concat(window.PASO.linux || []) : [];
  // Dos cursos comparten la app: el de Python (las unidades sin marca) y el de Linux (curso: "linux").
  const CURSOS = [
    { id: "py", nombre: "Python", lang: "py", unidades: UNIDADES.filter(u => u.curso !== "linux") },
    { id: "linux", nombre: "Linux", lang: "sh", unidades: UNIDADES.filter(u => u.curso === "linux") },
  ].filter(c => c.unidades.length);
  const LECCIONES = new Map();
  const PREGUNTAS = new Map();
  const CURSO_DE = new Map(); // id de pregunta → curso
  CURSOS.forEach(curso => curso.unidades.forEach((unidad, ui) => unidad.lecciones.forEach((lec, li) => {
    LECCIONES.set(lec.id, { lec, unidad, ui, li, curso });
    lec.preguntas.forEach(p => { PREGUNTAS.set(p.id, p); CURSO_DE.set(p.id, curso); });
  })));
  const TERMINAL = window.PASO_TERMINAL || null;
  // Los sonidos son opcionales: si sonido.js no cargó o el navegador no puede sonar, el juego sigue en silencio.
  const SONIDO = window.PASO_SONIDO && window.PASO_SONIDO.disponible ? window.PASO_SONIDO : null;
  const suena = (nombre, dato) => { if (SONIDO) try { SONIDO.tocar(nombre, dato); } catch (e) { /* sin sonido */ } };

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
  // Con ratón y teclado (una computadora) cambian algunas palabras y se ofrecen atajos de teclado.
  const conRaton = !!(window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches);
  const TOCA = conRaton ? "Haz clic en" : "Toca";
  // La misma medida con la que la hoja de estilos pasa al acomodo de computadora (barra lateral y dos columnas).
  const esAncha = () => !!(window.matchMedia && matchMedia("(min-width: 900px) and (min-height: 520px)").matches);
  const seVe = el => !!(el && el.getClientRects().length);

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
    terminal: svg(trazo("M5 7l5 5-5 5M12.5 17H19")),
    reinicio: svg(trazo("M5 12a7 7 0 1 0 2.2-5.1M5 5v4.5h4.5")),
    sonido: svg(trazo("M4 9.5h3.5L12 6v12l-4.5-3.5H4zM15.5 9.2a4 4 0 0 1 0 5.6M18.3 6.6a7.6 7.6 0 0 1 0 10.8")),
    silencio: svg(trazo("M4 9.5h3.5L12 6v12l-4.5-3.5H4zM16 9.5l5 5M21 9.5l-5 5")),
  };
  // Cara del pingüino: va sobre la lección que toca en el curso de Linux.
  const CARA_LINUX = `<svg class="cara" viewBox="0 0 64 84" aria-hidden="true">
    <path d="M21 62q4.5-6 10 0zM33 62q4.5-6 10 0z" fill="#F59E0B" stroke="#B45309" stroke-width="1.2" stroke-linejoin="round"/>
    <ellipse cx="32" cy="38" rx="18" ry="20" fill="#FFFFFF"/>
    <circle cx="24.5" cy="27" r="4.6" fill="#13233D"/><circle cx="39.5" cy="27" r="4.6" fill="#13233D"/>
    <circle cx="25.8" cy="25.5" r="1.5" fill="#FFFFFF"/><circle cx="40.8" cy="25.5" r="1.5" fill="#FFFFFF"/>
    <path d="M26 35.5h12l-6 7.5z" fill="#F59E0B" stroke="#B45309" stroke-width="1.2" stroke-linejoin="round"/>
  </svg>`;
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
  // Comandos de terminal: el comando, sus opciones, textos, variables y operadores, cada uno con su color.
  const CLAVES_SH = new Set(["if", "then", "else", "elif", "fi", "for", "in", "do", "done", "while", "until"]);
  const ABREN_SH = new Set(["if", "then", "else", "elif", "do", "while", "until"]);
  const TROZO_SH = /(\s+)|(#.*$)|('[^']*'?|"(?:\\.|[^"\\])*"?)|(___)|(\$\([^)]*\)?|\$\{[^}]*\}?|\$[A-Za-z_][A-Za-z_0-9]*|\$[?#@*0-9$])|(2>&1|&&|\|\||>>|2>>|2>|&>|[|;<>&])|([^\s'"$|;<>&]+)/g;
  const HUECO = `<span class="hueco" data-hueco>&nbsp;</span>`;
  const conHueco = html => html.replace("___", HUECO);
  function resaltarSh(renglon) {
    let html = "", inicio = true, m, hasta = 0;
    TROZO_SH.lastIndex = 0;
    while ((m = TROZO_SH.exec(renglon))) {
      const t = m[0];
      if (t === "") { TROZO_SH.lastIndex++; continue; }
      html += esc(renglon.slice(hasta, m.index));   // lo que no es ninguna pieza conocida (un $ suelto) se deja tal cual
      hasta = m.index + t.length;
      if (m[1]) html += t;
      else if (m[2]) html += `<span class="c-com">${esc(t)}</span>`;
      else if (m[3]) { html += `<span class="c-str">${conHueco(esc(t))}</span>`; inicio = false; }
      else if (m[4]) { html += HUECO; inicio = false; }
      else if (m[5]) { html += `<span class="c-num">${esc(t)}</span>`; inicio = false; }
      else if (m[6]) { html += `<span class="c-op">${esc(t)}</span>`; if (t === "|" || t === ";" || t === "&&" || t === "||") inicio = true; }
      else if (CLAVES_SH.has(t)) { html += `<span class="c-kw">${t}</span>`; inicio = ABREN_SH.has(t); }
      else if (inicio && !/^[A-Za-z_][A-Za-z_0-9]*=/.test(t)) { html += `<span class="c-fn">${esc(t)}</span>`; inicio = t === "sudo"; }
      else if (/^--?[A-Za-z0-9]/.test(t)) html += `<span class="c-kw">${esc(t)}</span>`;
      else html += conHueco(esc(t));
    }
    return html + esc(renglon.slice(hasta));
  }
  // Una sesión de terminal: los renglones que empiezan con "$ " (o "~/carpeta$ ") son comandos; el resto, respuestas.
  const RE_PROMPT = /^((?:~|\/)\S*)?\$ (.*)$/;
  const resaltarTerm = texto => String(texto).split("\n").map(r => {
    const m = RE_PROMPT.exec(r);
    return m ? `<span class="t-p">${esc(m[1] || "")}$ </span>${resaltarSh(m[2])}` : `<span class="t-s">${esc(r)}</span>`;
  });
  const renglonesDe = (codigo, lang) => (lang === "sh" ? String(codigo).split("\n").map(resaltarSh) : resaltar(codigo));
  // Cada renglón va en su propio bloque: si no cabe en la pantalla del celular, se dobla con sangría en vez de esconderse.
  const bloqueTerm = texto => `<div class="codigo sesion"><pre>${resaltarTerm(texto).map(h => `<span class="rl">${h || " "}</span>`).join("")}</pre></div>`;
  const bloque = (codigo, lang) => (lang === "sh" && String(codigo).split("\n").some(r => RE_PROMPT.test(r))
    ? bloqueTerm(codigo)
    : `<div class="codigo"><pre>${renglonesDe(codigo, lang).join("\n")}</pre></div>`);
  // Lo que respondió la terminal simulada, con sus colores (carpetas, ejecutables y notas del simulador).
  function salidaHtml(texto) {
    let html = "";
    String(texto).split("\n").forEach((r, i, todos) => {
      if (i === todos.length - 1 && r === "") return;
      const h = esc(r).replace(/\u0001([dx])/g, (_, c) => `<span class="t-${c}">`).replace(/\u0002/g, "</span>");
      // Cada renglón en su bloque: si no cabe (pasa con ls -l en un teléfono), continúa con sangría y se nota que es el mismo renglón.
      html += `<span class="rl">${(r.indexOf("simulador: ") === 0 ? `<span class="t-nota">${h}</span>` : h) || " "}</span>`;
    });
    return html;
  }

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
    // Copia aparte: si el teléfono cierra la app a media lección, sessionStorage se pierde y esta no.
    try {
      if (ses) localStorage.setItem(CLAVE_PENDIENTE, JSON.stringify({ t: Date.now(), ses }));
      else localStorage.removeItem(CLAVE_PENDIENTE);
    } catch (e) { /* sin almacenamiento */ }
  }
  // La sesión que quedó a medias en una visita anterior (se ofrece retomarla en la ruta). Caduca en una semana.
  const CLAVE_PENDIENTE = "paso-a-py:pendiente";
  function leerPendiente() {
    try {
      const d = JSON.parse(localStorage.getItem(CLAVE_PENDIENTE) || "null");
      return d && typeof d === "object" && Date.now() - d.t < 7 * 86400000 ? d.ses : null;
    } catch (e) { return null; }
  }
  function olvidarPendiente() {
    pendiente = null;
    try { localStorage.removeItem(CLAVE_PENDIENTE); } catch (e) { /* sin almacenamiento */ }
  }

  let E = leerLocal();
  // El curso que se está viendo se recuerda en este dispositivo (no forma parte del progreso).
  const CLAVE_CURSO = "paso-a-py:curso";
  let cursoId = null;
  try { cursoId = localStorage.getItem(CLAVE_CURSO); } catch (e) { /* sin almacenamiento */ }
  if (!CURSOS.some(c => c.id === cursoId)) cursoId = CURSOS.length ? CURSOS[0].id : "py";
  const cursoActual = () => CURSOS.find(c => c.id === cursoId) || CURSOS[0];
  function elegirCurso(id) {
    if (!CURSOS.some(c => c.id === id)) return;
    cursoId = id;
    document.documentElement.dataset.curso = id;
    try { localStorage.setItem(CLAVE_CURSO, id); } catch (e) { /* sin almacenamiento */ }
  }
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
  // Sin curso: todas las preguntas contestadas. Con curso: solo las de ese curso.
  const vistas = curso => Object.keys(E.tar).filter(k => PREGUNTAS.has(k) && (!curso || CURSO_DE.get(k) === curso));
  // Una fecha de repaso más lejana que el intervalo máximo solo puede venir de un reloj mal puesto: cuenta como vencida.
  const vencida = t => t.d <= hoy() || t.d > hoy() + MAX_INTERVALO;
  const pendientes = curso => vistas(curso).filter(k => vencida(E.tar[k]));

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

  const idsRepaso = curso => barajar(pendientes(curso).sort((a, b) => E.tar[a].c - E.tar[b].c || E.tar[a].d - E.tar[b].d).slice(0, 10));
  const idsMezcla = curso => barajar(barajar(vistas(curso)).sort((a, b) => E.tar[a].c - E.tar[b].c).slice(0, 8));

  /* ---------- pantallas ---------- */

  const raiz = document.getElementById("app");
  let vista = "ruta";
  let ctx = {};
  let ses = null;         // sesión de preguntas en curso
  let pendiente = null;   // sesión que quedó a medias en una visita anterior
  let actual = null;      // pregunta en pantalla
  let avisoReloj = 0;
  let diaPintado = 0;     // día con el que se dibujó la ruta
  let bloqueoHasta = 0;   // para que un doble toque no se salte una pantalla
  let copiaLista = false; // la app ya quedó guardada en el dispositivo (fuera de Claude)

  function ir(v, c) {
    guardarLibre(); vista = v; ctx = c || {}; pintar(); enfocar(raiz.querySelector("[data-foco]"));
    vigilarAtras();
    aplicarVersion();
  }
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

  const botonesNav = activa => `
    <button class="pestana" data-accion="ruta" ${activa === "ruta" ? 'aria-current="page"' : ""}>${ICONO.ruta}Ruta</button>
    <button class="pestana" data-accion="chuletas" ${activa === "chuletas" ? 'aria-current="page"' : ""}>${ICONO.chuleta}Chuletas</button>
    ${cursoId === "linux" && TERMINAL ? `<button class="pestana" data-accion="terminal" ${activa === "terminal" ? 'aria-current="page"' : ""}>${ICONO.terminal}Terminal</button>` : ""}`;
  const pestanas = activa => `<nav class="pestanas" aria-label="Secciones">${botonesNav(activa)}</nav>`;
  const marcadores = () => {
    const racha = rachaViva();
    return `<div class="marcadores">
      <span class="marcador${racha && E.ultimo === hoy() ? " viva" : ""}" title="Racha de días seguidos">${ICONO.llama}<span>${plural(racha, "día", "días")}</span></span>
      <span class="marcador xp" title="Puntos de experiencia">${ICONO.rayo}<span>${E.xp} XP</span></span>
    </div>`;
  };
  // El botón de sonido: un icono en la barra de la lección y, con texto, en la ruta. Sin sonido disponible no se dibuja.
  const dentroSonido = conTexto => {
    const on = SONIDO.encendido();
    return (on ? ICONO.sonido : ICONO.silencio) + (conTexto ? `<span>Sonido: ${on ? "activado" : "apagado"}</span>` : "");
  };
  const botonSonido = conTexto => (!SONIDO ? "" : `<button type="button" class="${conTexto ? "sonido-texto" : "icono"} sonido" data-accion="sonido"${conTexto ? ' data-texto="1"' : ""} aria-pressed="${SONIDO.encendido()}" aria-label="Sonido"${conRaton ? ' title="Sonido"' : ""}>${dentroSonido(conTexto)}</button>`);
  // En una pantalla ancha (computadora) la navegación va en una barra lateral; en el teléfono esa barra no se
  // muestra y quedan el encabezado y las pestañas de abajo. Las dos formas están siempre en la página y la hoja
  // de estilos elige cuál se ve: así, al cambiar el tamaño de la ventana no se pierde nada de lo que hay en pantalla.
  // Nace oculta (style) y es la hoja de estilos nueva la que la muestra: si un teléfono quedara a medio actualizar,
  // con este archivo pero con la página anterior, la barra no aparece suelta arriba de todo.
  const riel = activa => `<div class="riel" style="display:none">
    <p class="marca" aria-hidden="true">Paso a Py</p>
    ${selectorCurso()}
    <nav class="riel-nav" aria-label="Secciones">${botonesNav(activa)}</nav>
    <div class="riel-pie">${marcadores()}${botonSonido(true)}</div>
  </div>`;
  // Para cambiar de curso. El otro curso avisa con un número si tiene repasos pendientes.
  const selectorCurso = () => (CURSOS.length < 2 ? "" : `<div class="cursos" role="group" aria-label="Curso">${CURSOS.map(c => {
    const n = c.id === cursoId ? 0 : pendientes(c).length;
    return `<button class="curso" data-accion="curso" data-id="${c.id}" aria-pressed="${c.id === cursoId}">${c.nombre}${n ? `<span class="curso-aviso" aria-label="${plural(n, "repaso pendiente", "repasos pendientes")}">${n}</span>` : ""}</button>`;
  }).join("")}</div>`);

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
        <span class="nodo">${esHecha ? ICONO.palomita : esActual ? (unidad.curso === "linux" ? CARA_LINUX : CARA) : ICONO.candado}</span>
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
    if (ctx.foco && LECCIONES.has(ctx.foco)) elegirCurso(LECCIONES.get(ctx.foco).curso.id);
    const curso = cursoActual(), esLinux = curso.id === "linux";
    const pend = pendientes(curso);
    const nuevo = vistas(curso).length === 0;
    const practicoHoy = E.ultimo === diaPintado;
    let tarjeta;
    if (nuevo) {
      tarjeta = esLinux
        ? `<section class="hoy"><h2>Aprende a usar Linux desde cero</h2>
        <p>${plural(curso.unidades.length, "unidad", "unidades")}, de tu primer comando a tus propios scripts. Cada lección trae una chuleta, preguntas y tareas que se resuelven escribiendo en una terminal de práctica.</p>
        <button class="boton" data-accion="leccion" data-id="${curso.unidades[0].lecciones[0].id}">Empezar por el principio</button></section>`
        : `<section class="hoy"><h2>Repasa lo que ya viste en Codédex</h2>
        <p>Cuatro unidades, del ejercicio 1 al 21. Cada lección trae una chuleta y de 6 a 12 preguntas, y se termina en unos 5 minutos. Puedes empezar por la unidad que quieras.</p>
        <button class="boton" data-accion="leccion" data-id="${curso.unidades[0].lecciones[0].id}">Empezar por el principio</button></section>`;
    } else if (pend.length) {
      tarjeta = `<section class="hoy"><h2>Repaso de hoy</h2>
        <p>${pend.length === 1 ? "Tienes 1 pregunta que conviene volver a ver." : `Tienes ${pend.length} preguntas que conviene volver a ver.`}</p>
        <button class="boton" data-accion="repaso">Repasar ahora</button></section>`;
    } else {
      // La práctica mezclada solo se ofrece cuando ya hay al menos 4 preguntas contestadas con las que armarla.
      const hayMezcla = vistas(curso).length >= 4;
      const texto = practicoHoy
        ? "No te queda nada por repasar hoy. Si quieres seguir, avanza en la ruta" + (hayMezcla ? " o haz una práctica mezclada." : ".")
        : hayMezcla ? "Avanza en la ruta o calienta con una práctica mezclada de lo que ya contestaste." : "Sigue con la siguiente lección de la ruta.";
      tarjeta = `<section class="hoy"><h2>${practicoHoy ? "Hoy ya practicaste" : "Sin repasos pendientes"}</h2>
        <p>${texto}</p>
        ${hayMezcla ? `<button class="boton suave" data-accion="mezcla">Práctica mezclada</button>` : ""}</section>`;
    }
    let aMedias = "";
    if (pendiente) {
      const que = pendiente.tipo === "repaso" ? "un repaso" : pendiente.tipo === "mezcla" ? "una práctica" : "una lección";
      const titulo = pendiente.lecId && LECCIONES.has(pendiente.lecId) ? `<strong>${esc(LECCIONES.get(pendiente.lecId).lec.titulo)}</strong>: ` : "";
      aMedias = `<section class="hoy a-medias"><h2>Dejaste ${que} a medias</h2>
        <p>${titulo}llevas ${pendiente.resueltas} de ${pendiente.total}.</p>
        <div class="a-medias-botones"><button class="boton" data-accion="retomar-pendiente">Continuar</button><button class="boton suave" data-accion="descartar-pendiente">Descartar</button></div></section>`;
    }
    const pie = esLinux
      ? "En la sección Terminal puedes practicar libremente: es un Linux de mentira y nada de lo que hagas ahí se rompe. Imita a Ubuntu 24.04; en otras versiones cambian detalles de los mensajes, pero los comandos son los mismos."
      : "Lo que sigue en Codédex es Lists. Cuando la termines, pide que se agregue aquí como Unidad 5.";
    raiz.innerHTML = `<div class="pantalla con-riel">
      ${riel("ruta")}
      <header class="tope">
        <h1 class="marca" tabindex="-1" data-foco>Paso a Py</h1>
        ${marcadores()}
        ${selectorCurso()}
      </header>
      <main class="rollo">
        ${aMedias}
        ${tarjeta}
        ${curso.unidades.map(pintarUnidad).join("")}
        <div class="pie-ruta"><p>${pie}</p><p id="pie-conexion" hidden></p>${botonSonido(true)}</div>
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
      : conRaton
        ? "Ya se guardó en este navegador y funciona sin conexión. Para abrirla como una app de tu computadora, instálala desde el menú del navegador: en Chrome y Edge también aparece un botón de instalar en la barra de direcciones, y en Safari es Archivo > Agregar al Dock."
        : "Ya se guardó en este dispositivo y funciona sin conexión. Para abrirla como app, agrégala a tu pantalla de inicio desde el menú del navegador.";
    p.hidden = false;
  }

  const listaChuleta = (lec, lang) => `<ul class="chuleta">${lec.chuleta.map(c =>
    `<li><p>${fmt(c.t)}</p>${c.c ? bloque(c.c, lang) : ""}${c.m ? `<div class="muestra"><pre>${esc(c.m)}</pre></div>` : ""}</li>`).join("")}</ul>`;

  function pintarIntro() {
    const { lec, ui, li, curso } = LECCIONES.get(ctx.id);
    const tareas = lec.preguntas.length;
    raiz.innerHTML = `<div class="pantalla intro">
      <div class="barra"><button class="icono" data-accion="ruta" data-id="${lec.id}" aria-label="Volver a la ruta"${conRaton ? ' title="Volver a la ruta (Esc)"' : ""}>${ICONO.atras}</button></div>
      <main class="rollo">
        <p class="intro-num">Unidad ${ui + 1}, lección ${li + 1}</p>
        <h1 tabindex="-1" data-foco>${esc(lec.titulo)}</h1>
        <p class="intro-ref">${lec.refuerza ? `Refuerza de Codédex: ${esc(lec.refuerza)}.` : fmt(lec.objetivo || "")}</p>
        <h2 class="intro-sub">${lec.mision ? "Para esta misión" : "Chuleta"}</h2>
        ${listaChuleta(lec, curso.lang)}
      </main>
      <div class="muelle"><button class="boton" data-accion="empezar" data-id="${lec.id}">${lec.mision ? `Empezar las ${tareas} tareas` : `Empezar las ${tareas} preguntas`}</button></div>
    </div>`;
  }

  // Todos los comandos del curso en orden alfabético: qué hace cada uno, sus opciones y ejemplos.
  const indiceComandos = () => `<section class="chuletas-unidad"><h2>Índice de comandos</h2>
    <p class="chuletas-nota">Los comandos del curso en orden alfabético. Es lo mismo que te muestra <code>man</code> en la terminal de práctica.</p>
    ${TERMINAL.manual().map(m => `<details class="chuleta-lec indice"><summary><code>${esc(m.nombre)}</code><span>${esc(m.que)}</span></summary>
      <div class="indice-cuerpo">
        ${bloque(m.uso, "sh")}
        ${m.opciones.length ? `<dl>${m.opciones.map(o => `<dt><code>${esc(o[0])}</code></dt><dd>${esc(o[1])}</dd>`).join("")}</dl>` : ""}
        <p class="ayuda">Ejemplos</p>
        ${bloqueTerm(m.ejemplos.map(e => "$ " + e).join("\n"))}
      </div></details>`).join("")}
  </section>`;

  function pintarChuletas() {
    raiz.innerHTML = `<div class="pantalla chuletas con-riel">
      ${riel("chuletas")}
      <main class="rollo">
        <h1 tabindex="-1" data-foco>Chuletas</h1>
        <p class="chuletas-nota">Lo esencial de cada lección, para consultar rápido.</p>
        ${selectorCurso()}
        ${cursoActual().unidades.map((u, ui) => `<section class="chuletas-unidad"><h2>Unidad ${ui + 1}. ${esc(u.titulo)}</h2>
          ${u.lecciones.filter(l => !l.mision).map(l => `<details class="chuleta-lec"><summary>${esc(l.titulo)}</summary>${listaChuleta(l, cursoActual().lang)}</details>`).join("")}
        </section>`).join("")}
        ${cursoId === "linux" && TERMINAL ? indiceComandos() : ""}
      </main>
      ${pestanas("chuletas")}
    </div>`;
  }

  /* ---------- terminal de práctica ---------- */

  // Las seis primeras (Tab, flechas y ^C) ya existen en un teclado físico: en computadora no se muestran.
  const TECLAS = [["Tab", "Completar"], ["↑", "Comando anterior"], ["↓", "Comando siguiente"], ["^C", "Cancelar lo escrito"], ["←", "Mover el cursor a la izquierda"], ["→", "Mover el cursor a la derecha"],
    ["-", "Guion"], ["/", "Barra"], [".", "Punto"], ["~", "Virgulilla"], ["|", "Tubería"], [">", "Mayor que"], ["*", "Asterisco"], ["+", "Más"],
    ['"', "Comillas dobles"], ["'", "Comilla simple"], ["$", "Signo de pesos"], ["&", "Y comercial"], [";", "Punto y coma"], [":", "Dos puntos"], ["=", "Igual"], ["_", "Guion bajo"],
    ["(", "Abre paréntesis"], [")", "Cierra paréntesis"], ["<", "Menor que"], ["#", "Numeral"], ["!", "Signo de exclamación"]];
  // El teclado del iPhone cambia -- por una raya y las comillas rectas por curvas. Un comando necesita las rectas.
  const PUNTUACION = { "\u2014": "--", "\u2013": "-", "\u201C": '"', "\u201D": '"', "\u2018": "'", "\u2019": "'", "\u2026": "..." };
  const enderezar = t => t.replace(/[\u2014\u2013\u201C\u201D\u2018\u2019\u2026]/g, c => PUNTUACION[c]);

  // Una terminal simulada con los archivos de una pregunta (o con el mundo de la pestaña Terminal).
  function nuevaSim(q, opc) {
    if (!TERMINAL) return null;
    return TERMINAL.crear(Object.assign({ archivos: (q && q.archivos) || {}, modos: q && q.modos, cwd: q && q.cwd, colacion: "es" }, opc || {}));
  }

  let terminalViva = null; // la terminal que está en pantalla, para volver a medirla si cambia el tamaño

  // Dibuja una terminal dentro de caja. dar() devuelve la terminal simulada en uso (cambia al reiniciar).
  function montarTerminal(caja, dar, opc) {
    opc = opc || {};
    caja.innerHTML = `<div class="term">
      <div class="term-pantalla">
        <div class="term-hist" role="log" aria-live="polite" aria-label="Respuestas de la terminal">${opc.historial || ""}</div>
        <form class="term-vivo" autocomplete="off" novalidate>
          <div class="term-linea" aria-hidden="true"><span class="term-prompt"></span><span class="term-antes"></span><span class="term-cursor">&nbsp;</span><span class="term-despues"></span></div>
          <input class="term-campo" type="text" inputmode="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="Escribe un comando y presiona Enter">
        </form>
      </div>
      <div class="term-teclas" role="group" aria-label="Teclas de ayuda">${TECLAS.map((t, i) => `<button type="button" class="tecla${i < 6 ? " de-teclado" : ""}" data-tecla="${esc(t[0])}"${t[1] ? ` aria-label="${t[1]}"` : ""}>${esc(t[0])}</button>`).join("")}</div>
    </div>`;
    const el = sel => caja.querySelector(sel);
    const marco = el(".term"), pantalla = el(".term-pantalla"), hist = el(".term-hist"), campo = el(".term-campo");
    const elPrompt = el(".term-prompt"), elAntes = el(".term-antes"), elCursor = el(".term-cursor"), elDespues = el(".term-despues");
    let iHist = -1, borrador = "", cerrada = false, capa = null, aMedias = false;
    let alAtras = null;   // qué hace el botón Atrás del teléfono mientras hay una capa abierta (nano o el paginador)

    const promptHtml = () => {
      const p = dar().prompt(), m = /^(\w+@\w+):(.*)\$ $/.exec(p);
      return m ? `<span class="t-quien">${esc(m[1])}</span>:<span class="t-donde">${esc(m[2])}</span>$ ` : esc(p);
    };
    const alFinal = () => { pantalla.scrollTop = pantalla.scrollHeight; };
    const cursorEn = () => (campo.selectionStart == null ? campo.value.length : Math.min(campo.selectionStart, campo.value.length));
    // El renglón que se ve es un espejo del campo de texto (invisible, encima): así el comando puede ocupar varios renglones.
    const espejo = () => {
      const v = campo.value, i = cursorEn();
      elPrompt.innerHTML = promptHtml();
      campo.setAttribute("aria-label", "Escribe un comando y presiona Enter. Estás en " + dar().ruta());
      elAntes.textContent = v.slice(0, i);
      elCursor.textContent = v[i] || "\u00A0";
      elDespues.textContent = v.slice(i + 1);
    };
    const escribir = html => {
      hist.insertAdjacentHTML("beforeend", html);
      while (hist.childNodes.length > 400) hist.removeChild(hist.firstChild);
      alFinal();
    };
    const poner = (texto, cursor) => {
      campo.value = texto;
      const c = cursor == null ? texto.length : cursor;
      try { campo.setSelectionRange(c, c); } catch (e) { /* sin selección */ }
      espejo();
      alFinal();
    };
    const insertar = t => {
      const v = campo.value, a = cursorEn(), b = campo.selectionEnd == null ? a : Math.max(a, campo.selectionEnd);
      poner(v.slice(0, a) + t + v.slice(b), a + t.length);
    };
    // Cuántas letras caben por renglón: de eso depende cómo acomoda ls los nombres.
    const medir = () => {
      const regla = document.createElement("span");
      regla.className = "term-regla";
      regla.textContent = "0000000000";
      pantalla.appendChild(regla);
      const letra = regla.getBoundingClientRect().width / 10;
      regla.remove();
      const estilo = getComputedStyle(pantalla);
      const util = pantalla.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
      if (letra > 0 && util > 0) dar().columnas(Math.floor(util / letra));
    };

    function cerrarCapa() {
      if (capa) { capa.remove(); capa = null; }
      alAtras = null;
      espejo();
      if (opc.alEjecutar) opc.alEjecutar({});   // primero la tarea: si ya quedó, el teclado no vuelve a subir para nada
      if (!cerrada) enfocar(campo);
    }
    function abrir(a) {
      // En el teléfono cubren toda la pantalla. En una pantalla ancha ocupan solo el recuadro de la terminal,
      // como en una terminal de verdad, y el enunciado de la tarea sigue a la vista.
      const lienzo = esAncha() ? marco : (caja.closest(".pantalla") || raiz);
      capa = document.createElement("div");
      capa.setAttribute("role", "dialog");
      capa.setAttribute("aria-modal", "true");
      // Con teclado físico, Tab da la vuelta dentro de la capa en vez de escaparse a lo que quedó debajo.
      capa.addEventListener("keydown", ev => {
        if (ev.key !== "Tab") return;
        const focos = [...capa.querySelectorAll("textarea, button, [tabindex='0']")].filter(x => !x.disabled && !x.readOnly);
        if (!focos.length) return;
        ev.preventDefault();
        const i = focos.indexOf(document.activeElement);
        enfocar(focos[(i + (ev.shiftKey ? focos.length - 1 : 1) + focos.length) % focos.length]);
      });
      if (a.tipo === "nano") {
        capa.className = "editor";
        capa.setAttribute("aria-label", "Editor nano: " + a.ruta);
        capa.innerHTML = `<div class="editor-cab"><span>GNU nano 7.2</span><span class="editor-nombre">${esc(a.ruta)}</span></div>
          <textarea class="editor-texto" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="Contenido de ${esc(a.ruta)}"></textarea>
          <p class="editor-estado" role="status"></p>
          <div class="editor-pie"></div>`;
        const area = capa.querySelector("textarea"), estado = capa.querySelector(".editor-estado"), pie = capa.querySelector(".editor-pie");
        area.value = a.texto;
        let guardado = a.texto, alGuardar = null, modoPie = "";
        // Como en nano: ^O pregunta el nombre y Enter lo confirma; ^X pregunta si se guardan los cambios.
        const botones = modo => {
          modoPie = modo;
          pie.innerHTML = modo === "salir"
            ? `<button type="button" data-e="si"><b>Y</b> Sí, guardar</button><button type="button" data-e="no"><b>N</b> No guardar</button><button type="button" data-e="volver"><b>^C</b> Cancelar</button>`
            : modo === "nombre"
              ? `<button type="button" data-e="confirmar"><b>Enter</b> Guardar con ese nombre</button><button type="button" data-e="volver"><b>^C</b> Cancelar</button>`
              : `<button type="button" data-e="guardar"><b>^O</b> Guardar</button><button type="button" data-e="salir"><b>^X</b> Salir</button>`;
          area.readOnly = !!modo;
          if (modo) enfocar(pie.querySelector("button"));
        };
        const guardar = () => {
          let t = enderezar(area.value);
          if (t !== "" && t.slice(-1) !== "\n") t += "\n";   // nano termina el archivo con un salto de renglón
          if (a.soloLectura || !dar().guardar(a.ruta, t, a.comoRoot)) { estado.textContent = `[ Error writing ${a.ruta}: Permission denied ]`; return false; }
          guardado = area.value;
          const n = t === "" ? 0 : t.split("\n").length - 1;
          estado.textContent = `[ Wrote ${n} line${n === 1 ? "" : "s"} ]`;
          return true;
        };
        const pedirNombre = despues => { alGuardar = despues; estado.textContent = "File Name to Write: " + a.ruta; botones("nombre"); };
        const accion = e => {
          if (e === "guardar") pedirNombre(null);
          else if (e === "confirmar") {
            const bien = guardar(), despues = alGuardar;
            alGuardar = null;
            botones("");
            if (bien && despues) despues(); else enfocar(area);
          }
          else if (e === "salir") {
            if (area.value !== guardado) { estado.textContent = "Save modified buffer? (¿Guardar los cambios?)"; botones("salir"); }
            else cerrarCapa();
          }
          else if (e === "si") pedirNombre(cerrarCapa);
          else if (e === "no") cerrarCapa();
          else if (e === "volver") { alGuardar = null; estado.textContent = ""; botones(""); enfocar(area); }
        };
        pie.addEventListener("pointerdown", ev => { if (ev.target.closest("[data-e]")) ev.preventDefault(); });
        pie.addEventListener("click", ev => { const b = ev.target.closest("[data-e]"); if (b) accion(b.dataset.e); });
        capa.addEventListener("keydown", ev => {
          if (!ev.ctrlKey) return;
          const k = ev.key.toLowerCase();
          if (k === "o") { ev.preventDefault(); accion("guardar"); }
          else if (k === "x") { ev.preventDefault(); accion("salir"); }
          else if (k === "c") { ev.preventDefault(); accion("volver"); }
        });
        pie.addEventListener("keydown", ev => {
          const k = ev.key.toLowerCase();
          if (pie.querySelector('[data-e="si"]') && (k === "y" || k === "s")) { ev.preventDefault(); accion("si"); }
          else if (pie.querySelector('[data-e="si"]') && k === "n") { ev.preventDefault(); accion("no"); }
        });
        botones("");
        // El botón Atrás del teléfono hace lo que ^X; si ya hay una pregunta abajo, la cancela (como ^C).
        alAtras = () => accion(modoPie ? "volver" : "salir");
        lienzo.appendChild(capa);
        enfocar(area);
      } else {
        capa.className = "editor paginador";
        capa.setAttribute("aria-label", a.titulo);
        // Cada renglón va en su propio bloque con sangría colgante: si no cabe, continúa alineado con su texto.
        const renglones = a.texto.split("\n").map(r => {
          const n = /^ */.exec(r)[0].length;
          return `<span class="pag-r"${n ? ` style="padding-left:${n}ch;text-indent:-${n}ch"` : ""}>${esc(r) || "&nbsp;"}</span>`;
        }).join("");
        capa.innerHTML = `<pre class="paginador-texto" tabindex="0">${renglones}</pre>
          <div class="editor-pie"><span class="paginador-fin">${esc(a.titulo)} (END)</span><button type="button" data-e="cerrar"><b>q</b> Salir</button></div>`;
        capa.addEventListener("click", ev => { if (ev.target.closest("[data-e]")) cerrarCapa(); });
        capa.addEventListener("keydown", ev => { if (ev.key === "q" || ev.key === "Q") { ev.preventDefault(); ev.stopPropagation(); cerrarCapa(); } });
        alAtras = cerrarCapa;
        lienzo.appendChild(capa);
        enfocar(capa.querySelector(".paginador-texto"));
      }
    }

    function ejecutar() {
      if (cerrada) return;
      const linea = enderezar(campo.value);
      const eco = `<div class="term-eco">${promptHtml()}${resaltarSh(linea)}</div>`;
      medir();
      let r;
      try { r = dar().ejecutar(linea); }
      catch (e) {
        // Un tropiezo del simulador no debe dejar el renglón trabado.
        dar().cancelar();
        r = { salida: "simulador: ese comando hizo tropezar a la terminal de práctica. No se rompió nada: prueba con otro.\n", codigo: 1 };
      }
      iHist = -1;
      borrador = "";
      if (r.limpiar) hist.innerHTML = ""; else escribir(eco);
      // El salto de renglón después de <pre> lo descarta el navegador: va uno de más para no perder un renglón vacío.
      if (r.salida) escribir(`<pre class="term-sal">\n${salidaHtml(r.salida)}</pre>`);
      if (r.salir) nota("simulador: en la terminal de práctica no hace falta salir. Sigues aquí.");
      if (r.continua && !aMedias) nota("simulador: el comando quedó a medias (falta cerrar unas comillas o terminar el if o el for). Sigue escribiendo después del signo >, o " + (conRaton ? "presiona Ctrl+C" : "toca ^C") + " para cancelar.");
      aMedias = !!r.continua;
      poner("");
      if (r.abrir) abrir(r.abrir);
      else if (opc.alEjecutar) opc.alEjecutar(r, linea);
    }
    function nota(texto) { escribir(`<pre class="term-sal"><span class="rl"><span class="t-nota">${esc(texto)}</span></span></pre>`); }
    function completar() {
      const v = campo.value, i = cursorEn();
      const r = dar().completar(v.slice(0, i));
      if (r.texto !== v.slice(0, i)) poner(r.texto + v.slice(i), r.texto.length);
      else if (r.opciones.length) escribir(`<div class="term-eco">${promptHtml()}${esc(v)}</div><pre class="term-sal">\n${esc(r.opciones.join("  "))}\n</pre>`);
    }
    function historial(paso) {
      const h = dar().historial();
      if (!h.length) return;
      if (iHist === -1) { if (paso > 0) return; borrador = campo.value; iHist = h.length; }
      iHist += paso;
      if (iHist >= h.length) { iHist = -1; poner(borrador); return; }
      iHist = Math.max(0, iHist);
      poner(h[iHist]);
    }
    function cancelar() {
      escribir(`<div class="term-eco">${promptHtml()}${esc(campo.value)}^C</div>`);
      dar().cancelar();
      iHist = -1;
      aMedias = false;
      poner("");
    }
    function mover(paso) {
      const c = Math.max(0, Math.min(campo.value.length, cursorEn() + paso));
      try { campo.setSelectionRange(c, c); } catch (e) { /* sin selección */ }
      espejo();
    }
    function tecla(t) {
      if (cerrada) return;
      if (t === "Tab") completar();
      else if (t === "↑") historial(-1);
      else if (t === "↓") historial(1);
      else if (t === "^C") cancelar();
      else if (t === "←") mover(-1);
      else if (t === "→") mover(1);
      else insertar(t);
    }

    campo.addEventListener("input", () => {
      const v = enderezar(campo.value);
      if (v !== campo.value) {
        const c = enderezar(campo.value.slice(0, cursorEn())).length;   // el cursor se queda donde estaba, aunque el texto cambie de largo
        campo.value = v;
        try { campo.setSelectionRange(c, c); } catch (e) { /* sin selección */ }
      }
      iHist = -1;
      espejo();
      alFinal();
    });
    el(".term-vivo").addEventListener("submit", e => { e.preventDefault(); ejecutar(); });
    // Pegar varios renglones: el campo es de uno solo, así que se unen con punto y coma.
    campo.addEventListener("paste", e => {
      const t = e.clipboardData ? e.clipboardData.getData("text") : "";
      if (!/[\r\n]/.test(t)) return;
      e.preventDefault();
      insertar(t.split(/[\r\n]+/).map(x => x.trim()).filter(Boolean).join("; "));
    });
    campo.addEventListener("keydown", e => {
      const k = e.key;
      if (k === "Enter") { e.preventDefault(); ejecutar(); }
      else if (k === "Escape") campo.blur();   // para salir de la terminal con el teclado
      else if (k === "Tab") {
        if (e.shiftKey || campo.value === "") return;   // sin texto, Tab sigue su camino hacia los botones
        e.preventDefault();
        completar();
      }
      else if (k === "ArrowUp") { e.preventDefault(); historial(-1); }
      else if (k === "ArrowDown") { e.preventDefault(); historial(1); }
      else if (e.ctrlKey && !e.metaKey && !e.altKey && k.length === 1) {
        // Los atajos de bash que más se usan. Sin esto, en Windows Ctrl+A seleccionaría todo y Ctrl+R recargaría la página.
        const c = k.toLowerCase(), v = campo.value, i = cursorEn();
        if (c === "c") { e.preventDefault(); cancelar(); }
        else if (c === "l") { e.preventDefault(); hist.innerHTML = ""; }
        else if (c === "a") { e.preventDefault(); mover(-v.length); }
        else if (c === "e") { e.preventDefault(); mover(v.length); }
        else if (c === "u") { e.preventDefault(); poner(v.slice(i), 0); }
        else if (c === "k") { e.preventDefault(); poner(v.slice(0, i), i); }
        else if (c === "d") {
          e.preventDefault();
          if (v !== "") poner(v.slice(0, i) + v.slice(i + 1), i);
          else if (!aMedias) { poner("exit"); ejecutar(); }   // en bash, Ctrl+D con el renglón vacío equivale a exit
        }
        else if (c === "r") { e.preventDefault(); nota("simulador: en un Linux real, Ctrl+R busca en tu historial mientras escribes. Aquí usa la flecha ↑ o el comando history."); }
      }
    });
    ["keyup", "select"].forEach(ev => campo.addEventListener(ev, espejo));
    // El campo invisible (16 px, sin prompt) no coincide letra por letra con el renglón dibujado: un toque dejaría
    // el cursor en un lugar inesperado. Se manda al final; para moverlo están las teclas ← → y la barra espaciadora.
    const alFinalDelTexto = () => { const n = campo.value.length; try { campo.setSelectionRange(n, n); } catch (e) { /* sin selección */ } espejo(); };
    campo.addEventListener("click", alFinalDelTexto);
    campo.addEventListener("focus", () => {
      marco.classList.add("activa");
      if (campo.selectionStart !== campo.selectionEnd) alFinalDelTexto();   // con Tab el navegador selecciona todo, y esa selección no se ve
      espejo(); alFinal();
    });
    campo.addEventListener("blur", () => { marco.classList.remove("activa"); });
    pantalla.addEventListener("click", e => {
      if (cerrada || e.target === campo) return;
      if (window.getSelection && String(window.getSelection()) !== "") return;   // está copiando texto
      // En Android el campo conserva el foco aunque el teclado se haya cerrado: soltarlo y tomarlo lo vuelve a abrir.
      if (document.activeElement === campo) campo.blur();
      enfocar(campo);
    });
    const teclas = el(".term-teclas");
    teclas.addEventListener("pointerdown", e => { if (e.target.closest(".tecla")) e.preventDefault(); });   // el foco se queda en el campo
    teclas.addEventListener("click", e => {
      const b = e.target.closest(".tecla");
      if (!b) return;
      tecla(b.dataset.tecla);
      if (!cerrada && document.activeElement !== campo) enfocar(campo);
    });

    medir();
    espejo();
    if (opc.bienvenida && !opc.historial) escribir(`<pre class="term-sal"><span class="t-nota">${esc(opc.bienvenida)}</span>\n</pre>`);
    alFinal();
    const control = {
      // Al cambiar el tamaño (por ejemplo, al abrirse el teclado) se vuelve a medir y se muestra el último renglón.
      acomodar() { medir(); alFinal(); },
      espejo,
      nota,
      conectada: () => caja.isConnected,
      enfocar: () => enfocar(campo),
      historialHtml: () => hist.innerHTML,
      limpiar() { hist.innerHTML = ""; iHist = -1; poner(""); },
      // Botón Atrás del teléfono: si hay una capa abierta la atiende y devuelve true.
      atras() { if (!capa || !alAtras) return false; alAtras(); return true; },
      cerrar() {
        cerrada = true;
        try { campo.blur(); } catch (e) { /* sin foco */ }   // cierra el teclado del celular
        campo.disabled = true;
        marco.classList.add("cerrada");
        if (capa) { capa.remove(); capa = null; }
        alAtras = null;
      },
    };
    terminalViva = control;
    return control;
  }

  // La pestaña Terminal: un Linux de mentira para practicar libremente. Se conserva mientras la app siga abierta.
  let libre = null;
  function guardarLibre() {
    if (vista === "terminal" && libre && libre.t && libre.t.conectada()) libre.historial = libre.t.historialHtml();
  }
  function pintarTerminal() {
    elegirCurso("linux");
    if (!libre) libre = { sim: nuevaSim(null, { mundo: true, interactivo: true, color: true }), historial: "", t: null };
    raiz.innerHTML = `<div class="pantalla libre con-riel">
      ${riel("terminal")}
      <div class="barra">
        <h1 class="libre-titulo" tabindex="-1" data-foco>Terminal de práctica</h1>
        <button class="icono" data-accion="reiniciar-libre" aria-label="Empezar de nuevo con los archivos del inicio">${ICONO.reinicio}</button>
      </div>
      <div class="libre-caja"></div>
      ${pestanas("terminal")}
    </div>`;
    libre.t = montarTerminal(raiz.querySelector(".libre-caja"), () => libre.sim, {
      historial: libre.historial,
      bienvenida: "Esta es una terminal de práctica: un Linux de mentira dentro del juego.\nNada de lo que hagas aquí toca tu " + (conRaton ? "computadora" : "teléfono") + ", y el botón de la flecha circular (arriba, a la derecha) lo deja todo como al inicio.\nPara empezar prueba:  ls    cd Documentos    cat notas.txt    man ls",
    });
    // Con teclado físico se puede escribir de inmediato, sin tener que hacer clic antes en la terminal.
    if (conRaton) { const t = libre.t; setTimeout(() => { if (vista === "terminal" && t.conectada() && !raiz.querySelector(".velo, .editor")) t.enfocar(); }, 80); }
  }

  // Con el teclado del celular abierto, la app se encoge a la parte visible para que no tape el renglón donde se escribe.
  let altoCompleto = document.documentElement.clientHeight;
  const tactil = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
  function soltarTeclado() {
    raiz.classList.remove("con-teclado");
    raiz.style.height = "";
    raiz.style.transform = "";
  }
  function ajustarAlTeclado() {
    const vv = window.visualViewport;
    if (!vv) return;
    const alto = document.documentElement.clientHeight, visible = vv.height * (vv.scale || 1);   // con zoom, lo visible mide menos sin que haya teclado
    const activo = document.activeElement;
    const escribiendo = !!(activo && activo.closest && activo.closest(".term, .editor"));
    if (!escribiendo) altoCompleto = Math.max(alto, visible);
    const abierto = tactil && escribiendo && visible < altoCompleto - 120;
    const estaba = raiz.classList.contains("con-teclado");
    if (abierto) {
      raiz.classList.add("con-teclado");
      if (Math.abs(vv.height - alto) > 1) {
        raiz.style.height = vv.height + "px";
        raiz.style.transform = vv.offsetTop ? `translateY(${vv.offsetTop}px)` : "";
      }
    } else {
      soltarTeclado();
      if (estaba) window.scrollTo(0, 0);   // iOS puede dejar la página corrida al cerrar el teclado
    }
    if (terminalViva && terminalViva.conectada()) terminalViva.acomodar();
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", ajustarAlTeclado);
    window.visualViewport.addEventListener("scroll", ajustarAlTeclado);
  }
  document.addEventListener("focusin", () => setTimeout(ajustarAlTeclado, 60));
  document.addEventListener("focusout", () => setTimeout(ajustarAlTeclado, 60));
  window.addEventListener("resize", ajustarAlTeclado);
  // El cursor dibujado sigue al cursor de verdad también cuando se mueve con la barra espaciadora del iPhone.
  document.addEventListener("selectionchange", () => {
    const a = document.activeElement;
    if (a && a.classList && a.classList.contains("term-campo") && terminalViva && terminalViva.conectada()) terminalViva.espejo();
  });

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
        <p class="ayuda">${TOCA} las piezas en orden. ${TOCA} una ya colocada para regresarla.</p>
        <div class="banco${enLinea ? " en-linea" : ""}" role="group" aria-label="Piezas disponibles"></div>`;
      const elArmado = zona.querySelector(".armado"), elBanco = zona.querySelector(".banco");
      const lang = (CURSO_DE.get(q.id) || {}).lang;
      const pieza = (i, donde) => `<button type="button" class="pieza" data-i="${i}" data-donde="${donde}"${cerrado ? " disabled" : ""}>${renglonesDe(base[i], lang).join("")}</button>`;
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
        enfocar(zona.querySelector(`.pieza[data-i="${i}"]`));   // al redibujar se pierde el foco: vuelve a la pieza movida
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
      zona.innerHTML = `<div class="codigo codigo-toca" role="group" aria-label="Renglones del código">${renglonesDe(q.codigo, (CURSO_DE.get(q.id) || {}).lang).map((html, i) =>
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
      zona.innerHTML = `<p class="ayuda">${TOCA} uno de cada lado para unirlos.</p><div class="pares">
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
          if (unidos < n) suena("par", unidos);   // el último par ya lo celebra el veredicto
        } else {
          errores++;
          suena("tropiezo");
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
        <input id="respuesta" class="escribe-campo" type="text" inputmode="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-describedby="enunciado"></label>`;
      const campo = zona.querySelector("input");
      if (conRaton) setTimeout(() => { if (campo.isConnected && !campo.disabled && !raiz.querySelector(".velo")) enfocar(campo); }, 80);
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

    // Armar un comando con fichas. Se califica ejecutándolo en la terminal simulada: vale cualquier
    // acomodo que logre el objetivo, no solo el de la solución modelo.
    arma(q, zona, avisar) {
      let banco = barajar(rango(q.fichas.length)), puesto = [], cerrado = false;
      zona.innerHTML = `<div class="armado en-linea arma" role="group" aria-label="Tu comando"></div>
        <div class="arma-salida" hidden></div>
        <p class="ayuda">${TOCA} las fichas para armar el comando. No hace falta usarlas todas.</p>
        <div class="banco en-linea" role="group" aria-label="Fichas disponibles"></div>`;
      const elArmado = zona.querySelector(".armado"), elBanco = zona.querySelector(".banco"), elSalida = zona.querySelector(".arma-salida");
      const pieza = (i, donde) => `<button type="button" class="pieza" data-i="${i}" data-donde="${donde}"${cerrado ? " disabled" : ""}>${esc(q.fichas[i])}</button>`;
      const dibujar = () => {
        elArmado.innerHTML = `<span class="arma-prompt" aria-hidden="true">$</span>` + (puesto.length ? puesto.map(i => pieza(i, "a")).join("") : `<span class="armado-vacio">Aquí se arma tu comando</span>`);
        elBanco.innerHTML = banco.map(i => pieza(i, "b")).join("");
        avisar(puesto.length > 0);
      };
      zona.addEventListener("click", e => {
        const b = e.target.closest(".pieza");
        if (!b || cerrado) return;
        const i = +b.dataset.i;
        if (b.dataset.donde === "b") { banco = banco.filter(v => v !== i); puesto.push(i); }
        else { puesto = puesto.filter(v => v !== i); banco.push(i); }
        dibujar();
        enfocar(zona.querySelector(`.pieza[data-i="${i}"]`));   // al redibujar se pierde el foco: vuelve a la pieza movida
      });
      dibujar();
      return {
        evaluar() {
          cerrado = true;
          const texto = puesto.map(i => q.fichas[i]).join(" ");
          const sim = nuevaSim(q);
          let bien = texto === q.solucion;
          if (sim) {
            let r = { salida: "" };
            try { r = sim.ejecutar(texto); bien = sim.cumple(q.meta); } catch (e) { bien = false; }
            const salida = TERMINAL.sinColor(r.salida);
            elSalida.hidden = false;
            elSalida.innerHTML = `<p class="ayuda">La terminal respondió:</p><div class="codigo sesion"><pre>${salida.trim() === "" ? `<span class="t-nota">(no mostró nada)</span>` : salidaHtml(salida)}</pre></div>`;
          }
          dibujar();
          elArmado.classList.add(bien ? "bien" : "mal");
          return { bien };
        },
      };
    },

    // Escribir comandos en la terminal simulada hasta lograr el objetivo. Se califica sola.
    terminal(q, zona, avisar, cuerpo, terminar) {
      if (!TERMINAL) {
        zona.innerHTML = `<p class="ayuda">La terminal de práctica no se pudo cargar. Recarga la página.</p>`;
        return { evaluar: () => ({ bien: false }) };
      }
      const crear = () => nuevaSim(q, { interactivo: true, color: true });
      let sim = crear(), listo = false, eraCasi = false, intentos = 0, yaAnimo = false;
      zona.innerHTML = `<div class="term-caja"></div>
        <p class="ayuda term-ayuda">${conRaton ? "Escribe en la terminal" : "Toca la terminal y escribe"}. Enter ejecuta el comando. <br>¿Se enredó algo? <button type="button" class="enlace" data-t="reiniciar">Empezar de nuevo</button></p>`;
      const t = montarTerminal(zona.querySelector(".term-caja"), () => sim, {
        alEjecutar(r, linea) {
          if (listo || (r && r.continua)) return;
          if (!sim.cumple(q.meta)) {
            // Llegó al resultado por otro camino: se le dice (una vez), para que no se quede sin saber por qué no avanza.
            const casi = sim.casi(q.meta);
            if (casi && !eraCasi) t.nota("simulador: el resultado ya está, pero la tarea pide hacerlo de otra forma. Vuelve a leer el enunciado" + (q.pista ? " o mira la pista." : ".") + " Si lo que ya hiciste estorba para repetirlo, usa «Empezar de nuevo».");
            eraCasi = casi;
            // Tras varios comandos sin lograrlo se le recuerdan, una sola vez, las salidas que tiene.
            if (linea && linea.trim() !== "" && ++intentos === 6 && !yaAnimo && !casi) {
              yaAnimo = true;
              t.nota("simulador: llevas varios intentos. Si te perdiste, «Empezar de nuevo» deja todo como al principio" + ((raiz.querySelector("#pista") || {}).disabled === false ? " y «Ver una pista» te orienta." : "."));
            }
            return;
          }
          listo = true;
          t.cerrar();
          // Ya lo logró: los botones de rendirse y de pista se apagan mientras aparece el resultado.
          raiz.querySelectorAll("#accion, #pista").forEach(b => { b.disabled = true; });
          const esta = actual;
          setTimeout(() => { if (actual === esta) terminar({ bien: true }); }, 500);
        },
      });
      zona.addEventListener("click", e => {
        if (!e.target.closest('[data-t="reiniciar"]') || listo) return;
        sim = crear();
        eraCasi = false;
        intentos = 0;
        t.limpiar();
      });
      if (conRaton || (window.matchMedia && matchMedia("(pointer: fine)").matches)) setTimeout(() => { if (!listo && !raiz.querySelector(".velo")) t.enfocar(); }, 80);
      return { evaluar: () => ({ bien: sim.cumple(q.meta) }), cerrar: () => { listo = true; t.cerrar(); zona.querySelector(".term-ayuda").hidden = true; } };
    },
  };

  // Lo que se muestra como respuesta correcta cuando no quedó marcada en la propia pregunta.
  function respuestaCorrecta(q) {
    const lang = (CURSO_DE.get(q.id) || {}).lang;
    if (q.tipo === "arma") return bloqueTerm("$ " + q.solucion);
    if (q.tipo === "terminal") {
      return q.nano
        ? `<p class="veredicto-por">${fmt("Abre el archivo con `nano " + q.nano.archivo + "`, escribe el texto, guarda con Ctrl+O y sal con Ctrl+X. Debe quedar así:")}</p><div class="muestra"><pre>${esc(q.nano.texto)}</pre></div>`
        : bloqueTerm(q.solucion.map(r => "$ " + r).join("\n"));
    }
    if (q.tipo === "orden") return bloque(q.lineas ? q.lineas.join("\n") : q.junta, lang);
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
    pendiente = null;
    guardarSesion();
    ir("juego");
  }

  function pintarJuego() {
    const id = ses.cola[ses.i];
    const q = PREGUNTAS.get(id);
    const repetida = id in ses.primera;
    const lang = (CURSO_DE.get(id) || {}).lang;
    raiz.innerHTML = `<div class="pantalla juego${q.tipo === "terminal" ? " con-terminal" : ""}">
      <div class="barra">
        <button class="icono" data-accion="pedir-salir" aria-label="Salir de la sesión"${conRaton ? ' title="Salir (Esc)"' : ""}>${ICONO.equis}</button>
        <div class="avance" role="progressbar" aria-label="Avance de la sesión" aria-valuemin="0" aria-valuemax="${ses.total}" aria-valuenow="${ses.resueltas}"><span style="width:${Math.min(100, (ses.resueltas / ses.total) * 100)}%"></span></div>
        <span class="avance-num">${ses.resueltas}/${ses.total}</span>
        ${botonSonido(false)}
      </div>
      <main class="rollo"><div class="pregunta">
        <div class="planteo">
          ${repetida ? `<p class="repetida">Va de nuevo, para que quede.</p>` : ""}
          <h1 class="enunciado" id="enunciado" tabindex="-1" data-foco>${fmt(q.q)}</h1>
          ${q.muestra ? `<div class="muestra"><p class="muestra-rotulo">${esc(q.rotulo || "Salida")}</p><pre>${esc(q.muestra)}</pre></div>` : ""}
          ${q.term ? bloqueTerm(q.term) : ""}
          ${q.codigo && q.tipo !== "linea" ? bloque(q.codigo, lang) : ""}
        </div>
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
    if (!TIPOS[q.tipo]) {
      // Solo pasa si el teléfono quedó con una parte de la app sin actualizar.
      raiz.querySelector(".zona").innerHTML = `<p class="ayuda">Esta pregunta necesita la versión más reciente de la app. Ciérrala y vuelve a abrirla con internet.</p>`;
      boton.textContent = "Saltar esta pregunta";
      boton.dataset.accion = "continuar";
      boton.disabled = false;
      return;
    }
    actual.ctrl = TIPOS[q.tipo](q, raiz.querySelector(".zona"), avisar, raiz.querySelector(".pregunta"), resolver);
    if (q.tipo === "pares") raiz.querySelector("#muelle").hidden = true; // se califica solo al unir el último par
    if (q.tipo === "terminal") {
      // Se califica sola al lograr el objetivo. El botón sirve para rendirse y ver una solución.
      boton.textContent = "No me sale";
      boton.dataset.accion = "rendirse";
      boton.classList.add("suave");
      boton.disabled = false;
      if (q.pista) boton.insertAdjacentHTML("beforebegin", `<button class="boton suave" id="pista" data-accion="pista">Ver una pista</button>`);
    }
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
    let sinVuelta = false;
    const primeraVez = !(id in ses.primera);
    if (primeraVez) { ses.primera[id] = bien; calificar(id, bien); }
    if (bien) {
      const puntos = primeraVez ? 10 : 4;
      ses.xp += puntos;
      E.xp += puntos;
      ses.resueltas++;
    } else if (q.tipo === "terminal" && (ses.rendidas || {})[id]) {
      // Segunda vez que no sale en esta sesión: no se repite sin fin. Queda en el repaso de otro día.
      sinVuelta = true;
      ses.resueltas++;
    } else {
      if (q.tipo === "terminal") { ses.rendidas = ses.rendidas || {}; ses.rendidas[id] = 1; }
      ses.cola.push(id);
    }
    ses.espera = true;
    tocar();
    guardarSesion();
    suena(bien ? "acierto" : "error");

    const muelle = raiz.querySelector("#muelle"), veredicto = raiz.querySelector("#veredicto"), boton = raiz.querySelector("#accion");
    const correcta = bien ? "" : respuestaCorrecta(q);
    const pista = raiz.querySelector("#pista");
    if (pista) pista.remove();
    soltarTeclado();   // con el teclado abierto el muelle estaba oculto: el resultado tiene que verse
    boton.classList.remove("suave");
    if (actual.ctrl && actual.ctrl.cerrar) actual.ctrl.cerrar();
    muelle.hidden = false;
    muelle.classList.add(bien ? "bien" : "mal");
    veredicto.innerHTML = `<p class="veredicto-titulo" tabindex="-1">${bien ? ICONO.palomita : ICONO.equis}${bien ? ELOGIOS[Math.floor(Math.random() * ELOGIOS.length)] : "Todavía no"}</p>
      ${correcta ? `<div class="veredicto-resp"><span class="veredicto-rotulo">${q.tipo === "terminal" || q.tipo === "arma" ? "Una forma de hacerlo" : "Respuesta correcta"}</span>${correcta}</div>` : ""}
      <p class="veredicto-por">${fmt(q.por)}</p>
      ${q.tabla ? tablaTraza(q.tabla) : ""}
      ${resultado.casi ? `<p class="veredicto-por">Casi: solo cambian las mayúsculas, y para Python eso es otra respuesta.</p>` : ""}
      ${bien ? "" : `<p class="veredicto-nota">${sinVuelta ? "No te la repito en esta sesión: quedó en tu repaso de hoy." : "Te la vuelvo a poner al final."}</p>`}`;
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
    // En las preguntas de armar, lo que respondió la terminal no debe quedar tapado por el veredicto.
    const respuesta = raiz.querySelector(".arma-salida");
    if (respuesta && !respuesta.hidden && respuesta.scrollIntoView) respuesta.scrollIntoView({ block: "nearest" });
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
      const { unidad, ui, li, curso } = LECCIONES.get(ses.lecId);
      const sig = unidad.lecciones[li + 1] || (curso.unidades[ui + 1] && curso.unidades[ui + 1].lecciones[0]);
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
    suena("fin", resumen.estrellas);
  }

  function pintarFin() {
    const r = ctx;
    const titulo = r.tipo === "leccion" ? "Lección completa" : r.tipo === "repaso" ? "Repaso terminado" : "Práctica terminada";
    const sub = r.tipo === "leccion" ? esc(LECCIONES.get(r.lecId).lec.titulo) : "";
    const nota = r.fallos === 0
      ? "Sin fallas. Estas preguntas vuelven en unos días, para que no se te olviden."
      : r.fallos === 1 ? "La pregunta que fallaste quedó en tu repaso de hoy." : `Las ${r.fallos} preguntas que fallaste quedaron en tu repaso de hoy.`;
    // Última lección del curso de Linux: despedida con lo aprendido y por dónde seguir.
    const cierre = r.tipo === "leccion" && !r.siguiente && LECCIONES.get(r.lecId).curso.id === "linux"
      ? `<p class="fin-nota"><strong>Terminaste el curso de Linux.</strong> Ya sabes moverte por las carpetas, leer y buscar en archivos, conectar comandos, cuidar permisos, instalar programas y escribir scripts. Lo que sigue: practicar en un Linux de verdad (WSL en Windows, una máquina virtual o una Raspberry Pi; en una Mac, la app Terminal se parece mucho) y volver a las misiones sin mirar la chuleta.</p>`
      : "";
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
        <p class="fin-nota">${nota}</p>${cierre}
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

  const VISTAS = { ruta: pintarRuta, chuletas: pintarChuletas, intro: pintarIntro, juego: pintarJuego, fin: pintarFin, terminal: pintarTerminal };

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
      case "repaso": empezar("repaso", idsRepaso(cursoActual())); break;
      case "mezcla": empezar("mezcla", idsMezcla(cursoActual())); break;
      case "curso": if (id !== cursoId) { elegirCurso(id); ir(vista === "chuletas" ? "chuletas" : "ruta"); } break;
      case "terminal": if (TERMINAL) ir("terminal"); break;
      case "reiniciar-libre": libre = null; ir("terminal"); break;
      case "retomar-pendiente": { const s = pendiente; olvidarPendiente(); retomar({ ses: s }); if (!ses && vista === "ruta") repintarRuta(); break; }
      case "descartar-pendiente": olvidarPendiente(); repintarRuta(); break;
      case "rendirse": resolver({ bien: false }); break;
      case "pista": {
        const q = actual && actual.q;
        if (q && q.pista && !raiz.querySelector(".pista")) {
          raiz.querySelector(".enunciado").insertAdjacentHTML("afterend", `<p class="pista" role="note" tabindex="-1"><strong>Pista:</strong> ${fmt(q.pista)}</p>`);
          // El botón se queda en su sitio, apagado: si se quitara, «No me sale» ocuparía su lugar y un segundo toque sería rendirse.
          el.disabled = true;
          el.textContent = "Pista arriba";
          const p = raiz.querySelector(".pista");
          if (p.scrollIntoView) p.scrollIntoView({ block: "nearest" });
          enfocar(p);
        }
        break;
      }
      case "comprobar": comprobar(); break;
      case "continuar": bloqueoHasta = performance.now() + 450; continuar(); break;
      case "pedir-salir": pedirSalir(); break;
      case "sonido": {
        if (!SONIDO) break;
        const on = SONIDO.alternar();
        // Se actualizan los botones en su sitio: volver a dibujar la pantalla reiniciaría la pregunta.
        raiz.querySelectorAll('[data-accion="sonido"]').forEach(b => { b.setAttribute("aria-pressed", String(on)); b.innerHTML = dentroSonido(!!b.dataset.texto); });
        break;
      }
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
  /* ---------- teclado de computadora ---------- */
  // Enter hace lo del botón principal (Comprobar, Continuar, Empezar), los números eligen una opción o un renglón,
  // Esc pide salir y, si hay una terminal o un campo de respuesta, basta empezar a escribir para que las letras caigan ahí.
  const esCampo = el => !!(el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable));
  // Si la persona se mueve con Tab, Enter activa el control enfocado, como en cualquier página. Si usa el ratón,
  // el foco se queda en lo último que tocó y Enter es el botón principal. (:focus-visible no sirve para saberlo:
  // el navegador lo enciende en cuanto se presiona cualquier tecla.)
  let conTab = false;
  document.addEventListener("pointerdown", () => { conTab = false; }, true);
  document.addEventListener("keydown", e => { if (e.key === "Tab") conTab = true; }, true);
  function botonPrincipal() {
    let b = null;
    if (vista === "juego") b = raiz.querySelector('#accion[data-accion="comprobar"], #accion[data-accion="continuar"]');
    else if (vista === "intro") b = raiz.querySelector('.muelle [data-accion="empezar"]');
    else if (vista === "fin") b = raiz.querySelector(".muelle .boton");
    return b && !b.disabled && seVe(b) ? b : null;
  }
  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.isComposing) return;
    const donde = e.target && e.target.closest ? e.target : null;
    if (e.key === "Escape") {
      if (raiz.querySelector(".velo")) { cerrarVelo(); return; }
      if (raiz.querySelector(".editor")) return;                 // nano y el manual tienen sus propias teclas
      if (esCampo(donde)) { donde.blur(); return; }              // la primera vez solo suelta el campo
      if (vista === "juego") pedirSalir();
      else if (vista === "intro") ir("ruta", ctx.id ? { foco: ctx.id } : {});
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || esCampo(donde) || raiz.querySelector(".velo, .editor")) return;
    const control = donde && donde.closest("button, summary, a, [tabindex='0']");
    if (e.key === "Enter") {
      // Con Tab: Enter elige la opción enfocada y, si ya estaba elegida, la comprueba.
      const yaElegida = !!control && control.getAttribute("aria-pressed") === "true" && control.matches(".op, .ficha, .renglon");
      if (control && conTab && !yaElegida) return;
      const b = botonPrincipal();
      if (!b) { if (control && vista === "juego") e.preventDefault(); return; }   // que Enter no repita el último clic
      e.preventDefault();
      if (e.repeat || (b.dataset.accion !== "comprobar" && performance.now() < bloqueoHasta)) return;
      b.click();
      return;
    }
    if (vista === "juego" && /^[1-9]$/.test(e.key) && actual && !actual.resuelta) {
      const b = raiz.querySelectorAll(".zona .op, .zona .renglon")[+e.key - 1];
      if (b && !b.disabled) { e.preventDefault(); b.click(); return; }
    }
    if (e.key.length === 1 && (vista === "juego" || vista === "terminal") && !(e.key === " " && control)) {
      const campo = raiz.querySelector(".term:not(.cerrada) .term-campo, .escribe-campo:not(:disabled)");
      if (campo && !campo.disabled) enfocar(campo);   // la letra ya cae en el campo
    }
  });

  // Botón Atrás del teléfono (y el gesto de regresar): da un paso atrás dentro de la app en vez de cerrarla.
  // Fuera de la ruta se deja una entrada propia en el historial del navegador; cuando Atrás la consume
  // (popstate) se retrocede un paso. La entrada se repone en el siguiente toque, nunca desde popstate:
  // Chrome ignora las entradas que una página agrega sin que la persona la haya tocado.
  // No se usa dentro de Claude ni en la app instalada en iPhone (ahí no hay botón Atrás y el gesto estorbaría).
  const conAtras = (() => {
    try { return !window.claude && window.self === window.top && navigator.standalone !== true && typeof history.pushState === "function"; }
    catch (e) { return false; }
  })();
  let guardia = false, consumiendo = false;
  try { guardia = conAtras && !!(history.state && history.state.pasoAPy); } catch (e) { /* sin historial */ }
  function vigilarAtras() {
    if (!conAtras) return;
    try {
      if (vista !== "ruta" && !guardia) { history.pushState({ pasoAPy: 1 }, ""); guardia = true; }
      else if (vista === "ruta" && guardia && !consumiendo) { consumiendo = true; history.back(); }   // ya no hace falta: se retira
    } catch (e) { /* sin historial: Atrás cierra la app, como antes */ }
  }
  function atras() {
    if (terminalViva && terminalViva.conectada() && terminalViva.atras()) return;   // nano o el paginador
    if (raiz.querySelector(".velo")) cerrarVelo();
    else if (vista === "juego") pedirSalir();
    else if (vista === "intro") ir("ruta", ctx.id ? { foco: ctx.id } : {});
    else if (vista === "fin") ir("ruta", ctx.lecId ? { foco: ctx.lecId } : {});
    else if (vista !== "ruta") ir("ruta");
  }
  if (conAtras) {
    window.addEventListener("popstate", () => {
      guardia = false;
      if (consumiendo) { consumiendo = false; return; }   // la retiramos nosotros al volver a la ruta
      if (vista !== "ruta") atras();
    });
    document.addEventListener("click", vigilarAtras);
    document.addEventListener("keydown", vigilarAtras);
  }

  // Si llega una versión nueva con la app abierta, se aplica sola en cuanto no interrumpe nada:
  // en la ruta y sin una sesión a medias. Así basta abrir la app una vez con internet para tenerla al día.
  let versionNueva = false, recargando = false;
  function aplicarVersion() {
    if (!versionNueva || recargando || vista !== "ruta" || ses) return;
    recargando = true;
    try { location.reload(); } catch (e) { recargando = false; }
  }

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

  // Una sesión guardada, con forma segura; null si ya no sirve (por ejemplo, si cambió el contenido).
  function sesionUtil(s) {
    if (!s || typeof s !== "object" || !Array.isArray(s.cola) || !s.cola.length || !s.cola.every(id => PREGUNTAS.has(id))) return null;
    if (s.lecId && !LECCIONES.has(s.lecId)) return null;
    const tipo = s.tipo === "repaso" || s.tipo === "mezcla" ? s.tipo : "leccion";
    if (tipo === "leccion" && !s.lecId) return null;
    const primera = {};
    if (s.primera && typeof s.primera === "object") for (const k of Object.keys(s.primera)) if (PREGUNTAS.has(k)) primera[k] = !!s.primera[k];
    const util = {
      tipo, lecId: s.lecId || null, cola: s.cola.slice(), i: Math.min(s.cola.length, Math.max(0, s.i | 0)),
      total: Math.max(1, s.total | 0), resueltas: Math.max(0, s.resueltas | 0), primera, xp: Math.max(0, s.xp | 0), espera: !!s.espera,
    };
    if (s.rendidas && typeof s.rendidas === "object") { util.rendidas = {}; Object.keys(s.rendidas).forEach(k => { if (PREGUNTAS.has(k)) util.rendidas[k] = 1; }); }
    return util;
  }

  // Retoma el progreso y la sesión a medias tras una recarga (por una actualización o por accidente).
  function retomar(dato) {
    if (!dato || typeof dato !== "object") return;
    if (dato.e) {
      const antes = huella(E);
      E = fusionar(E, limpiar(dato.e));
      if (huella(E) !== antes) { guardarLocal(); if (vista === "ruta") repintarRuta(); }
    }
    const s = sesionUtil(dato.ses);
    if (!s) return;
    pendiente = null;
    ses = s;
    const cursoDeLaSesion = CURSO_DE.get(ses.cola[0]);
    if (cursoDeLaSesion) elegirCurso(cursoDeLaSesion.id);
    if (ses.espera) { ses.espera = false; ses.i++; }   // ya estaba contestada: sigue la que viene
    guardarSesion();
    if (ses.i >= ses.cola.length) terminar(); else ir("juego");
  }

  if (!UNIDADES.length) {
    raiz.innerHTML = `<p style="padding:24px">No se pudo cargar el contenido del juego. Recarga la página.</p>`;
    return;
  }
  elegirCurso(cursoId);
  const sesionGuardada = leerSesion();
  if (!sesionGuardada) pendiente = sesionUtil(leerPendiente());
  pintar();
  const hot = window.claude && window.claude.hot;
  try {
    if (hot && typeof hot.snapshot === "function") hot.snapshot(() => ({ ses: vista === "juego" ? ses : null, e: E }));
    if (hot && typeof hot.ready === "function") hot.ready(retomar);
    else if (hot && hot.data) retomar(hot.data);
  } catch (e) { /* sin recarga en caliente */ }
  if (!ses && sesionGuardada) retomar({ ses: sesionGuardada });
  vigilarAtras();
  conectarNube();
  try {
    if (!window.claude && "serviceWorker" in navigator) {
      if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.addEventListener("controllerchange", () => { versionNueva = true; aplicarVersion(); });
      }
      navigator.serviceWorker.ready.then(registro => {
        copiaLista = true;
        pintarConexion();
        try { if (registro.active) registro.active.postMessage("guardar-fuentes"); } catch (e) { /* las fuentes son opcionales */ }
        // Una app instalada puede pasar días abierta sin recargarse: al volver a ella se pregunta si hay versión nueva.
        document.addEventListener("visibilitychange", () => {
          if (!document.hidden) { try { registro.update().catch(() => {}); } catch (e) { /* sin red */ } }
        });
      }).catch(() => {});
    }
  } catch (e) { /* sin copia local */ }
})();
