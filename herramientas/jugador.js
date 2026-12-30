// Jugador automático para probar el juego en el navegador. No forma parte del juego.
// En la consola de la página: cargar este archivo y luego  await __t.unidad("u101")
window.__t = (() => {
  const P = new Map(), L = [];
  (window.PASO.unidades || []).concat(window.PASO.linux || []).forEach(u => u.lecciones.forEach(l => { L.push({ u, l }); l.preguntas.forEach(q => P.set(q.id, q)); }));
  const errores = [];
  window.addEventListener('error', e => errores.push('ERROR JS: ' + e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  window.addEventListener('unhandledrejection', e => errores.push('PROMESA: ' + e.reason));
  // Un respiro sin setTimeout: en una pestaña en segundo plano los temporizadores se frenan a uno por segundo.
  const respiro = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
  const espera = async ms => { const fin = Date.now() + ms; do { await respiro(); } while (Date.now() < fin); };
  const hasta = async (cond, ms) => { const fin = Date.now() + ms; while (!cond() && Date.now() < fin) await respiro(); };
  // Lo mismo para los temporizadores cortos del propio juego (el medio segundo antes de dar por buena una tarea):
  // mientras dure la prueba se cambian por unos que no se frenan.
  const esperaNativa = window.setTimeout, soltarNativa = window.clearTimeout;
  window.setTimeout = (fn, ms, ...args) => {
    if (typeof fn !== 'function' || ms > 5000) return esperaNativa(fn, ms, ...args);
    const marca = { vivo: true };
    (async () => { await espera(ms || 0); if (marca.vivo) fn(...args); })();
    return marca;
  };
  window.clearTimeout = id => { if (id && typeof id === 'object') id.vivo = false; else soltarNativa(id); };
  const ses = () => JSON.parse(sessionStorage.getItem('paso-a-py:sesion') || 'null');
  const actual = () => { const s = ses(); return s ? P.get(s.cola[s.i]) : null; };
  const clic = sel => { const e = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!e) throw new Error('no hay ' + sel); e.click(); };
  const teclear = t => { const c = document.querySelector('.term-campo'); c.value = t; c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); };
  function responder(bien) {
    const q = actual();
    if (q.tipo === 'opcion' || q.tipo === 'hueco' || q.tipo === 'linea') {
      const sel = q.tipo === 'opcion' ? '.op' : q.tipo === 'hueco' ? '.ficha' : '.renglon';
      const n = document.querySelectorAll(sel).length;
      clic(`${sel}[data-i="${bien ? q.ok : (q.ok + 1) % n}"]`); clic('#accion');
    } else if (q.tipo === 'pares') {
      if (!bien) { clic('.par[data-lado="i"][data-i="0"]'); clic('.par[data-lado="d"][data-i="1"]'); }
      q.pares.forEach((_, i) => { clic(`.par[data-lado="i"][data-i="${i}"]`); clic(`.par[data-lado="d"][data-i="${i}"]`); });
    } else if (q.tipo === 'orden') {
      const base = q.lineas || q.piezas, orden = base.map((_, i) => i);
      if (!bien) orden.reverse();
      orden.forEach(i => clic(`.banco .pieza[data-i="${i}"]`)); clic('#accion');
    } else if (q.tipo === 'arma') {
      const piezas = bien ? q.solucion.split(' ') : [q.fichas.find(f => q.solucion.split(' ').indexOf(f) < 0) || q.fichas[0]];
      piezas.forEach(p => { const b = [...document.querySelectorAll('.banco .pieza')].find(x => x.textContent === p); if (!b) throw new Error('sin ficha ' + p); b.click(); });
      clic('#accion');
    } else if (q.tipo === 'terminal') {
      if (!bien) { teclear('ls'); clic('#accion'); return; }
      if (q.nano) { teclear('nano ' + q.nano.archivo); document.querySelector('.editor-texto').value = q.nano.texto; clic('[data-e="guardar"]'); clic('[data-e="confirmar"]'); clic('[data-e="salir"]'); }
      else q.solucion.forEach(t => { teclear(t); const cerrar = document.querySelector('.paginador [data-e="cerrar"]'); if (cerrar) cerrar.click(); });
    } else if (q.tipo === 'escribe') { const c = document.querySelector('#respuesta'); c.value = bien ? q.resp : 'zzz'; c.dispatchEvent(new Event('input', { bubbles: true })); clic('#accion'); }
  }
  // Juega una lección completa. fallar(q, n) decide si la pregunta n se contesta mal la primera vez.
  // siempre(q): preguntas que se fallan todas las veces (las de terminal dejan de repetirse a la segunda).
  async function leccion(id, fallar, siempre) {
    const notas = [];
    const antes = JSON.parse(localStorage.getItem('paso-a-py:v1') || '{}');
    if (!document.querySelector(`.paso[data-id="${id}"]`)) return [id + ': no está en la ruta (¿quedó una sesión abierta?)'];
    clic(`.paso[data-id="${id}"]`); await espera(10);
    if (!document.querySelector('[data-accion="empezar"]')) return [id + ': no abrió la lección'];
    clic('[data-accion="empezar"]'); await espera(10);
    const malas = new Set(), perdidas = new Set(); let n = 0, guardia = 0;
    while (ses() && guardia++ < 60) {
      const q = actual();
      const terca = !!(siempre && siempre(q));
      if (terca && q.tipo !== 'terminal' && malas.has(q.id)) { notas.push(q.id + ': solo las tareas de terminal se pueden fallar siempre'); break; }
      if (terca) perdidas.add(q.id);
      const bien = !terca && !(fallar && !malas.has(q.id) && fallar(q, n));
      if (!bien) malas.add(q.id);
      n++;
      try { responder(bien); } catch (e) { notas.push(q.id + ': ' + e.message); break; }
      if (q.tipo === 'terminal' && bien) await hasta(() => document.querySelector('[data-accion="continuar"]'), 4000); else await espera(5);
      const muelle = document.querySelector('#muelle'), boton = document.querySelector('[data-accion="continuar"]');
      if (!boton) { notas.push(q.id + ' (' + q.tipo + '): no apareció Continuar al contestar ' + (bien ? 'bien' : 'mal')); break; }
      if (muelle.classList.contains('bien') !== bien) notas.push(q.id + ' (' + q.tipo + '): se calificó ' + (bien ? 'mal una respuesta correcta' : 'bien una respuesta incorrecta'));
      const r = boton.getBoundingClientRect();
      if (r.bottom > innerHeight + 1 || r.top < 0) notas.push(q.id + ': Continuar fuera de la pantalla (' + Math.round(r.top) + '-' + Math.round(r.bottom) + ')');
      if (document.documentElement.scrollWidth > innerWidth + 1) notas.push(q.id + ': la página se desborda a lo ancho');
      if (document.querySelector('.editor')) notas.push(q.id + ': quedó abierta una capa (nano o manual)');
      boton.click(); await espera(10);
    }
    if (ses()) notas.push(id + ': la sesión no terminó');
    const fin = document.querySelector('.fin');
    if (!fin) notas.push(id + ': no llegó a la pantalla final');
    else {
      const estrellas = document.querySelectorAll('.estrella.on').length, esperadas = malas.size === 0 ? 3 : malas.size <= 2 ? 2 : 1;
      if (estrellas !== esperadas) notas.push(id + ': ' + estrellas + ' estrellas, se esperaban ' + esperadas);
      const despues = JSON.parse(localStorage.getItem('paso-a-py:v1') || '{}');
      const total = LECCION(id).preguntas.length;
      const xp = (total - malas.size) * 10 + (malas.size - perdidas.size) * 4;
      if (despues.xp - (antes.xp || 0) !== xp) notas.push(id + ': XP ' + (despues.xp - (antes.xp || 0)) + ', se esperaba ' + xp);
      clic('.fin [data-accion="ruta"]'); await espera(10);
    }
    return notas;
  }
  const LECCION = id => L.find(x => x.l.id === id).l;
  async function unidad(uid, fallar, siempre) {
    const notas = [];
    for (const x of L.filter(x => x.u.id === uid)) notas.push(...await leccion(x.l.id, fallar, siempre));
    return notas.concat(errores.splice(0));
  }
  function abrirTodo(curso) {
    const lec = {}; L.forEach(x => { lec[x.l.id] = { e: 1, n: 1 }; });
    localStorage.setItem('paso-a-py:v1', JSON.stringify({ v: 1, xp: 0, racha: 0, ultimo: 0, lec, tar: {}, mod: 1 }));
    localStorage.setItem('paso-a-py:curso', curso); sessionStorage.clear();
  }
  // El navegador puede quedarse con una copia vieja de los archivos: esto los vuelve a pedir y recarga.
  async function refrescar() {
    const fs = ['index.html', 'app.js', 'terminal.js', 'herramientas/jugador.js'].concat([...document.scripts].map(x => x.getAttribute('src')).filter(Boolean));
    await Promise.all(fs.map(f => fetch(f.split('?')[0], { cache: 'reload' })));
    location.reload();
  }
  return { P, L, ses, actual, responder, leccion, unidad, abrirTodo, refrescar, teclear, clic, errores, espera };
})();
