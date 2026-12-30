// Lo ejecuta herramientas/verificar_linux.py con jsc. Convierte cada pregunta de Linux en "casos"
// (un estado inicial y unos comandos), los corre en la terminal simulada y lo imprime todo como JSON.
var window = {};
load('terminal.js');
// Los archivos de contenido llegan como argumentos: jsc herramientas/linux_casos.js -- linux-u1.js ...
Array.prototype.slice.call(arguments).forEach(function (a) { load(a); });
var T = window.PASO_TERMINAL;
var RE_CMD = /^((?:~|\/)\S*)?\$ (.*)$/;
var CASA = "/home/ana";

function leerTerm(term) {
  var pasos = [], sueltos = [];
  String(term).split("\n").forEach(function (r) {
    var m = RE_CMD.exec(r);
    if (m) pasos.push({ rotulo: m[1] || null, cmd: m[2], lineas: [] });
    else if (pasos.length) pasos[pasos.length - 1].lineas.push(r);
    else sueltos.push(r);
  });
  return { pasos: pasos, sueltos: sueltos };
}
function rutasDeMeta(meta) {
  var r = {};
  if (!meta) return [];
  ["existe", "noExiste", "esDir", "esArchivo"].forEach(function (k) { (meta[k] || []).forEach(function (p) { r[p] = 1; }); });
  ["contenido", "contiene", "modo"].forEach(function (k) { Object.keys(meta[k] || {}).forEach(function (p) { r[p] = 1; }); });
  return Object.keys(r);
}
function correr(c, colacion) {
  // Las tareas de escribir se comprueban en modo interactivo, como corren en el juego (ahí sí existen &, !! y el manual en pantalla).
  var s = T.crear({ fijo: true, colacion: colacion || "C", archivos: c.archivos || {}, modos: c.modos, cwd: c.cwd, interactivo: !!c.interactivo });
  var r = { salidas: [], cwds: [], codigos: [], usados: [], estado: {}, cwd0: s.cwd() };
  c.cmds.forEach(function (cmd) {
    var x = s.ejecutar(cmd);
    r.salidas.push(T.sinColor(x.salida)); r.cwds.push(s.cwd()); r.codigos.push(x.codigo); r.usados.push(s.usados());
  });
  if (c.nano) s.guardar(c.nano.archivo, c.nano.texto);
  (c.rutas || []).forEach(function (p) { r.estado[p] = s.estado(p); });
  r.instalados = s.instalados();
  return r;
}
function cumpleEn(q, cmds) {
  var s = T.crear({ fijo: true, colacion: "C", archivos: q.archivos || {}, modos: q.modos, cwd: q.cwd });
  var bien = true;
  cmds.forEach(function (c) { if (s.ejecutar(c).codigo !== 0) bien = false; });
  return { cumple: s.cumple(q.meta), sinFallos: bien };
}
function permutaciones(lista, tope) {
  var res = {}, n = lista.length;
  (function arma(usadas, actual) {
    if (actual.length) res[actual.join(" ")] = 1;
    if (actual.length >= tope) return;
    for (var i = 0; i < n; i++) if (!usadas[i]) { usadas[i] = true; actual.push(lista[i]); arma(usadas, actual); actual.pop(); usadas[i] = false; }
  })({}, []);
  return Object.keys(res);
}

var salida = { preguntas: [], chuletas: 0 };
(window.PASO.linux || []).forEach(function (u) {
  u.lecciones.forEach(function (lec) {
    salida.chuletas += lec.chuleta.length;
    lec.preguntas.forEach(function (q) {
      var P = { id: q.id, tipo: q.tipo, casos: [], avisos: [], noCorre: !!q.noCorre };
      salida.preguntas.push(P);
      var base = { archivos: q.archivos || {}, modos: q.modos || null, cwd: q.cwd || CASA };
      var caso = function (clave, cmds, esperado, extra) {
        var c = { id: q.id, clave: clave, archivos: base.archivos, modos: base.modos, cwd: base.cwd, cmds: cmds, esperado: esperado,
          rutas: rutasDeMeta(esperado.meta), soloSim: !!q.soloSim, soloReal: !!q.soloReal };
        if (extra) Object.keys(extra).forEach(function (k) { c[k] = extra[k]; });
        if (!c.soloReal) {
          c.sim = correr(c, "C");
          var es = correr(c, "es");
          if (JSON.stringify(es.salidas) !== JSON.stringify(c.sim.salidas)) c.dependeDelIdioma = true;
        }
        P.casos.push(c);
        return c;
      };
      // Sesión mostrada (term): cada salida visible debe coincidir.
      var deTerm = function (texto, clave, ocultaUltima, masEsperado, extra) {
        var t = leerTerm(texto);
        if (t.sueltos.length) P.avisos.push("term empieza con renglones que no son de un comando");
        var esp = { salidas: t.pasos.map(function (p, i) { return ocultaUltima && i === t.pasos.length - 1 ? null : p.lineas.join("\n"); }),
          rotulos: t.pasos.map(function (p) { return p.rotulo; }), ordenLibre: !!q.ordenLibre };
        if (ocultaUltima && t.pasos.length && t.pasos[t.pasos.length - 1].lineas.length) P.avisos.push("term muestra la salida del último comando, que debería quedar oculta");
        Object.keys(masEsperado || {}).forEach(function (k) { esp[k] = masEsperado[k]; });
        return caso(clave, t.pasos.map(function (p) { return p.cmd; }), esp, extra);
      };
      if (q.noCorre) return;
      if (q.tipo === "opcion") {
        if (q.salida || q.espera !== undefined || q.esperaCwd !== undefined) {
          var mas = {};
          if (q.salida) mas.ultima = q.ops[q.ok];
          if (q.espera !== undefined) mas.ultima = q.espera;
          if (q.esperaCwd !== undefined) mas.cwdFinal = q.esperaCwd;
          deTerm(q.term, "ok", q.salida || q.espera !== undefined, mas);
        } else if (q.opsCodigo) {
          q.ops.forEach(function (op, i) { caso(i === q.ok ? "ok" : "op" + i, [op], { meta: q.meta, metaDebe: i === q.ok }); });
        } else if (q.term) deTerm(q.term, "ok", false, {});
      } else if (q.tipo === "hueco" && q.term) {
        q.ops.forEach(function (op, i) { deTerm(q.term.replace("___", op), i === q.ok ? "ok" : "op" + i, false, { noCoincide: i !== q.ok }); });
      } else if (q.tipo === "arma") {
        caso("inicio", [], { meta: q.meta, metaDebe: false });
        caso("ok", [q.solucion], { meta: q.meta, metaDebe: true });
        // Todos los acomodos de fichas que la terminal simulada acepta: también deben valer en un Linux real.
        var tope = q.fichas.length <= 7 ? q.fichas.length : 6;
        P.validos = permutaciones(q.fichas, tope).filter(function (texto) { return texto !== q.solucion && cumpleEn(q, [texto]).cumple; });
        P.validos.slice(0, 12).forEach(function (texto, i) { caso("acomodo" + i, [texto], { meta: q.meta, metaDebe: true }); });
      } else if (q.tipo === "terminal") {
        // Paso a paso, como en el juego: la tarea no debe darse por buena antes del último renglón de la solución,
        // ni debe salir el aviso de «ya está, pero de otra forma» a quien va por el camino correcto.
        if (!q.nano) {
          var paso = T.crear({ archivos: q.archivos || {}, modos: q.modos, cwd: q.cwd, colacion: "es", interactivo: true });
          q.solucion.forEach(function (cmd, i) {
            var r = paso.ejecutar(cmd);
            if (r.continua || i === q.solucion.length - 1) return;
            if (paso.cumple(q.meta)) P.avisos.push("la tarea se da por buena en el renglón " + (i + 1) + " de " + q.solucion.length + " de la solución: " + cmd);
            else if (paso.casi(q.meta)) P.avisos.push("el aviso de «casi» sale en plena solución, tras: " + cmd);
          });
        }
        caso("inicio", [], { meta: q.meta, metaDebe: false });
        if (q.nano) caso("ok", ["nano " + q.nano.archivo], { meta: q.meta, metaDebe: true }, { nano: q.nano, soloSim: true, interactivo: true });
        else caso("ok", q.solucion, { meta: q.meta, metaDebe: true }, { interactivo: true });
      } else if (q.tipo === "orden") {
        caso("ok", q.lineas, { meta: q.meta, metaDebe: true, sinFallos: true });
        var otros = [];
        (function perm(resto, hecho) {
          if (!resto.length) { if (hecho.join("\n") !== q.lineas.join("\n")) { var r = cumpleEn(q, hecho); if (r.cumple && r.sinFallos) otros.push(hecho.slice()); } return; }
          resto.forEach(function (x, i) { perm(resto.slice(0, i).concat(resto.slice(i + 1)), hecho.concat([x])); });
        })(q.lineas, []);
        if (otros.length) P.avisos.push("otro orden también cumple: " + otros[0].join(" ; "));
      } else if (q.tipo === "linea" && q.falla) {
        caso("ok", q.codigo.split("\n"), { primerFallo: q.ok });
      }
    });
  });
});
print(JSON.stringify(salida));
