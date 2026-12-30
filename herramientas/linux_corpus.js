// Lo ejecuta verificar_linux.py --corpus con jsc: corre en la terminal simulada los casos de
// herramientas/linux_corpus.json, que sirven para comparar el simulador con un Linux de verdad.
var window = {};
load('terminal.js');
var T = window.PASO_TERMINAL;
var casos = JSON.parse(readFile(arguments[0]));
print(JSON.stringify(casos.map(function (c) {
  var s = T.crear({ fijo: true, colacion: "C", archivos: c.archivos || {}, modos: c.modos, cwd: c.cwd });
  var r = { salidas: [], cwds: [], codigos: [], cwd0: s.cwd() };
  c.cmds.forEach(function (cmd) {
    var x;
    // Si el simulador truena con un comando, se anota como diferencia en vez de detener todo.
    try { x = s.ejecutar(cmd); } catch (e) { x = { salida: "EXCEPCION DEL SIMULADOR: " + e, codigo: -1 }; }
    r.salidas.push(T.sinColor(x.salida)); r.cwds.push(s.cwd()); r.codigos.push(x.codigo);
  });
  return r;
})));
