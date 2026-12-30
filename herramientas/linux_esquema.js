// Revisa la forma de las unidades de Linux (no ejecuta nada). Uso, desde la carpeta del juego:
//   jsc herramientas/linux_esquema.js -- linux-u1.js [linux-u2.js ...]
// Sin argumentos revisa las ocho. Lo usa también herramientas/verificar_linux.py.
var window = {};
var archivosJs = (typeof arguments !== "undefined" && arguments.length) ? Array.prototype.slice.call(arguments)
  : [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return "linux-u" + n + ".js"; });
var problemas = [], avisos = [];
archivosJs.forEach(function (a) {
  try { load(a); } catch (e) { problemas.push(a + ": no carga (" + e + ")"); }
});

var TIPOS = ["opcion", "hueco", "arma", "terminal", "orden", "linea", "pares"];
var META = ["existe", "noExiste", "esDir", "esArchivo", "contenido", "contiene", "modo", "cwd", "salida", "salidaContiene", "usa", "instalado", "exito", "hizo", "linea"];
var CAMPOS = ["id", "tipo", "q", "por", "term", "archivos", "modos", "cwd", "muestra", "rotulo", "codigo", "ops", "ok", "salida",
  "espera", "esperaCwd", "opsCodigo", "meta", "noCorre", "soloSim", "soloReal", "ordenLibre", "fichas", "solucion", "pista",
  "lineas", "falla", "pares", "nano"];
var RE_CMD = /^((?:~|\/)\S*)?\$ (.*)$/;
var esTexto = function (x) { return typeof x === "string" && x.trim() !== ""; };
var comandosDe = function (term) { return String(term).split("\n").filter(function (r) { return RE_CMD.test(r); }); };

function revisarMeta(meta, donde) {
  if (!meta || typeof meta !== "object") { problemas.push(donde + ": falta meta"); return; }
  var llaves = Object.keys(meta);
  if (!llaves.length) problemas.push(donde + ": meta vacía");
  llaves.forEach(function (k) {
    if (META.indexOf(k) < 0) problemas.push(donde + ": meta." + k + " no existe");
    var v = meta[k];
    if (["existe", "noExiste", "esDir", "esArchivo", "usa", "instalado", "hizo"].indexOf(k) >= 0 && !(Array.isArray(v) && v.length && v.every(esTexto)))
      problemas.push(donde + ": meta." + k + " debe ser una lista de textos");
    if (["contenido", "contiene", "modo"].indexOf(k) >= 0 && !(v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length))
      problemas.push(donde + ": meta." + k + " debe ser un objeto ruta: valor");
    // salida también puede ser una lista de textos: vale cualquiera de ellos.
    if (["cwd", "salida", "salidaContiene", "linea"].indexOf(k) >= 0 && typeof v !== "string" && !(k === "salida" && Array.isArray(v) && v.length && v.every(esTexto)))
      problemas.push(donde + ": meta." + k + " debe ser texto");
  });
  if ((meta.salida !== undefined || meta.salidaContiene !== undefined) && !meta.usa)
    avisos.push(donde + ": objetivo de salida sin meta.usa (se podría cumplir con echo)");
}

function revisarArchivos(q, donde) {
  if (q.archivos === undefined) { problemas.push(donde + ": falta archivos (puede ser {})"); return; }
  if (!q.archivos || typeof q.archivos !== "object" || Array.isArray(q.archivos)) { problemas.push(donde + ": archivos debe ser un objeto"); return; }
  Object.keys(q.archivos).forEach(function (r) {
    var v = q.archivos[r];
    if (/\/$/.test(r) ? v !== null : typeof v !== "string") problemas.push(donde + ": archivos[" + r + "] (carpeta: llave con / y valor null; archivo: texto)");
    if (/^\.\.?\/|\/\.\.?\//.test(r)) problemas.push(donde + ": archivos[" + r + "] no debe usar . ni ..");
  });
}

function revisarPregunta(q, idEsperado, mision) {
  var d = q.id || idEsperado;
  if (q.id !== idEsperado) problemas.push(d + ": id debería ser " + idEsperado);
  if (TIPOS.indexOf(q.tipo) < 0) { problemas.push(d + ": tipo desconocido " + q.tipo); return; }
  Object.keys(q).forEach(function (k) { if (CAMPOS.indexOf(k) < 0) problemas.push(d + ": campo desconocido " + k); });
  if (!esTexto(q.q)) problemas.push(d + ": falta q");
  if (!esTexto(q.por)) problemas.push(d + ": falta por");
  if (esTexto(q.q) && q.q.length > 150) avisos.push(d + ": enunciado largo (" + q.q.length + ")");
  if (esTexto(q.por) && /primera opci|segunda opci|tercera opci|última opci|ultima opci|opción [A-D]\b|inciso/i.test(q.por)) problemas.push(d + ": por menciona la posición de una opción");
  if (mision && q.tipo !== "terminal" && q.tipo !== "arma") problemas.push(d + ": en una misión solo van terminal o arma");
  var seEjecuta = !q.noCorre;
  if (q.term !== undefined) {
    if (!esTexto(q.term) || !comandosDe(q.term).length) problemas.push(d + ": term sin ningún renglón de comando ($ ...)");
    String(q.term).split("\n").forEach(function (r) { if (r.length > 44) avisos.push(d + ": renglón de term largo (" + r.length + "): " + r); });
  }
  if (q.tipo === "opcion" || q.tipo === "hueco") {
    if (!Array.isArray(q.ops) || q.ops.length < 3 || q.ops.length > 4 || !q.ops.every(function (o) { return typeof o === "string" && o !== ""; }))
      problemas.push(d + ": ops debe tener 3 o 4 textos");
    else {
      if (new Set(q.ops).size !== q.ops.length) problemas.push(d + ": opciones repetidas");
      if (!(Number.isInteger(q.ok) && q.ok >= 0 && q.ok < q.ops.length)) problemas.push(d + ": ok fuera de rango");
    }
  }
  if (q.tipo === "opcion") {
    var oculta = q.salida || q.espera !== undefined || q.esperaCwd !== undefined;
    if (oculta) {
      if (!q.term) problemas.push(d + ": salida/espera necesita term");
      else if (!RE_CMD.test(String(q.term).split("\n").pop())) problemas.push(d + ": con salida/espera, term debe terminar en un comando (sin mostrar su salida)");
      if (seEjecuta) revisarArchivos(q, d);
    } else if (q.opsCodigo) {
      if (seEjecuta) { revisarMeta(q.meta, d); revisarArchivos(q, d); }
    } else if (q.term) {
      if (seEjecuta) revisarArchivos(q, d);
    } else if (!q.noCorre) problemas.push(d + ": pregunta de idea sin noCorre: true");
  }
  if (q.tipo === "hueco") {
    var texto = q.term || q.codigo || "";
    if ((texto.match(/___/g) || []).length !== 1) problemas.push(d + ": debe haber exactamente un ___");
    if (q.term && seEjecuta) revisarArchivos(q, d);
    if (!q.term && !q.noCorre) problemas.push(d + ": hueco sin term necesita noCorre: true");
  }
  if (q.tipo === "arma") {
    if (!Array.isArray(q.fichas) || q.fichas.length < 3 || !q.fichas.every(esTexto)) problemas.push(d + ": fichas debe ser una lista de 3 o más");
    else {
      if (q.fichas.some(function (f) { return /\s/.test(f); })) problemas.push(d + ": una ficha no lleva espacios");
      if (!esTexto(q.solucion)) problemas.push(d + ": falta solucion (texto)");
      else {
        var resto = q.fichas.slice(), falta = [];
        q.solucion.split(" ").forEach(function (p) { var i = resto.indexOf(p); if (i < 0) falta.push(p); else resto.splice(i, 1); });
        if (falta.length) problemas.push(d + ": la solucion usa fichas que no existen: " + falta.join(" "));
        if (!resto.length) avisos.push(d + ": sin fichas de distracción");
      }
      if (q.fichas.length > 8) avisos.push(d + ": muchas fichas (" + q.fichas.length + ")");
    }
    revisarMeta(q.meta, d); revisarArchivos(q, d);
  }
  if (q.tipo === "terminal") {
    revisarMeta(q.meta, d); revisarArchivos(q, d);
    if (!q.nano && !(Array.isArray(q.solucion) && q.solucion.length && q.solucion.every(esTexto))) problemas.push(d + ": solucion debe ser una lista de renglones");
    if (q.nano && !(q.nano && esTexto(q.nano.archivo) && typeof q.nano.texto === "string")) problemas.push(d + ": nano debe ser { archivo, texto }");
  }
  if (q.tipo === "orden") {
    if (!Array.isArray(q.lineas) || q.lineas.length < 2 || !q.lineas.every(esTexto)) problemas.push(d + ": lineas debe ser una lista");
    if (seEjecuta) { revisarMeta(q.meta, d); revisarArchivos(q, d); }
  }
  if (q.tipo === "linea") {
    var n = esTexto(q.codigo) ? q.codigo.split("\n").length : 0;
    if (!n) problemas.push(d + ": falta codigo");
    if (!(Number.isInteger(q.ok) && q.ok >= 0 && q.ok < n)) problemas.push(d + ": ok fuera de rango");
    if (q.falla) revisarArchivos(q, d); else if (!q.noCorre) problemas.push(d + ": linea necesita falla: true o noCorre: true");
  }
  if (q.tipo === "pares") {
    if (!Array.isArray(q.pares) || q.pares.length < 3 || q.pares.length > 5 || !q.pares.every(function (p) { return Array.isArray(p) && p.length === 2 && p.every(esTexto); }))
      problemas.push(d + ": pares debe tener de 3 a 5 parejas");
    else {
      if (new Set(q.pares.map(function (p) { return p[0]; })).size !== q.pares.length || new Set(q.pares.map(function (p) { return p[1]; })).size !== q.pares.length)
        problemas.push(d + ": pares con lados repetidos");
      q.pares.forEach(function (p) { if (p[1].length > 44) avisos.push(d + ": lado derecho largo: " + p[1]); });
    }
  }
}

var unidades = (window.PASO && window.PASO.linux) || [];
if (!unidades.length) problemas.push("no hay unidades de Linux cargadas");
var cuenta = {}, total = 0;
unidades.forEach(function (u) {
  if (!/^u10[1-9]$/.test(u.id)) problemas.push(u.id + ": id de unidad debe ser u101 a u109");
  if (!esTexto(u.titulo) || !esTexto(u.sub)) problemas.push(u.id + ": falta titulo o sub");
  if (!Array.isArray(u.lecciones) || !u.lecciones.length) { problemas.push(u.id + ": sin lecciones"); return; }
  u.lecciones.forEach(function (l, li) {
    var idLec = u.id + "l" + (li + 1);
    if (l.id !== idLec) problemas.push((l.id || idLec) + ": id de lección debería ser " + idLec);
    if (!esTexto(l.titulo)) problemas.push(idLec + ": falta titulo");
    if (!esTexto(l.objetivo)) problemas.push(idLec + ": falta objetivo");
    if (!Array.isArray(l.chuleta) || l.chuleta.length < 2 || !l.chuleta.every(function (c) { return c && esTexto(c.t); })) problemas.push(idLec + ": chuleta incompleta");
    if (!!l.mision !== /^Misión: /.test(l.titulo || "")) problemas.push(idLec + ": mision: true y el título 'Misión: …' van juntos");
    if (l.mision && li !== u.lecciones.length - 1) problemas.push(idLec + ": la misión va al final de la unidad");
    if (!Array.isArray(l.preguntas) || !l.preguntas.length) { problemas.push(idLec + ": sin preguntas"); return; }
    // Una misión son 5 tareas; una lección normal, 7 u 8 preguntas.
    if (l.mision ? l.preguntas.length !== 5 : (l.preguntas.length < 7 || l.preguntas.length > 8)) avisos.push(idLec + ": tiene " + l.preguntas.length + " preguntas (se esperan " + (l.mision ? "5" : "7 u 8") + ")");
    l.preguntas.forEach(function (q, qi) {
      revisarPregunta(q, idLec + "-" + (qi + 1), !!l.mision);
      cuenta[q.tipo] = (cuenta[q.tipo] || 0) + 1; total++;
    });
  });
});

print(unidades.length + " unidades, " + unidades.reduce(function (n, u) { return n + (u.lecciones || []).length; }, 0) + " lecciones, " + total + " preguntas: " +
  Object.keys(cuenta).sort().map(function (k) { return k + " " + cuenta[k]; }).join(", "));
avisos.forEach(function (a) { print("AVISO  " + a); });
problemas.forEach(function (p) { print("FALLA  " + p); });
print(problemas.length ? problemas.length + " problemas de formato" : "Formato: sin problemas" + (avisos.length ? " (" + avisos.length + " avisos)" : ""));
if (problemas.length) quit(1);
