// Paso a Py: terminal de práctica.
// Un Linux de mentira que vive en la página: carpetas, permisos, tuberías, redirecciones y los comandos
// del curso. Sirve para calificar las preguntas de armar y de escribir comandos (se ejecuta lo que la
// persona puso y se mira el resultado) y para la pestaña Terminal, donde se juega libre.
// Sus salidas se comparan contra un Ubuntu de verdad con herramientas/verificar_linux.py.
(function (global) {
  "use strict";

  const USUARIO = "ana", EQUIPO = "compu", CASA = "/home/ana";
  const FECHA_FIJA = new Date(2026, 2, 3, 10, 15, 0).getTime();
  const FECHA_SISTEMA = new Date(2025, 7, 27, 9, 30, 0).getTime();
  const MESES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DIAS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  // Marcas de color dentro de la salida: C1 + letra ... C0. La página las convierte en <span>.
  const C1 = "\u0001", C0 = "\u0002";
  const ERR = {
    ENOENT: "No such file or directory", ENOTDIR: "Not a directory", EACCES: "Permission denied", EISDIR: "Is a directory",
  };
  const q1 = s => "'" + String(s).replace(/'/g, "'\\''") + "'";   // comillas rectas, como casi todos los comandos
  const q2 = s => "\u2018" + s + "\u2019";                         // comillas curvas, como mkdir y find
  const INTENTA = c => "Try '" + c + " --help' for more information.\n";
  const NOTA = s => "simulador: " + s + "\n";

  function bytes(s) {
    let n = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      if (c < 0x80) n += 1; else if (c < 0x800) n += 2; else if (c >= 0xD800 && c <= 0xDBFF) { n += 4; i++; } else n += 3;
    }
    return n;
  }
  // "C": orden por código de carácter (mayúsculas antes). "es": como un escritorio en inglés o español (glibc 2.28 o
  // posterior). Primero se comparan las letras sin acentos ni mayúsculas, con los signos antes que los dígitos y estos
  // antes que las letras; si empatan, va primero la que no lleva acento («papa» antes que «papá»); si siguen
  // empatadas, la minúscula. Las preguntas del curso se escriben de modo que los dos coincidan.
  const SIGNOS = " _-,;:!?.'\"()[]{}@*/\\&#%`^+<=>|~$";
  const llaves = new Map();
  function llaveDe(s) {
    let k = llaves.get(s);
    if (k) return k;
    const base = [], acentos = [], cajas = [];
    for (const ch of s.normalize("NFD")) {
      if (/[\u0300-\u036f]/.test(ch) && base.length) { acentos[acentos.length - 1] += ch; continue; }
      const min = ch.toLowerCase(), i = SIGNOS.indexOf(ch);
      base.push(i >= 0 ? String.fromCharCode(1 + i) : min);
      acentos.push("");
      cajas.push(ch !== min ? "1" : "0");
    }
    if (llaves.size > 5000) llaves.clear();
    llaves.set(s, k = { base: base.join(""), acentos, cajas: cajas.join("") });
    return k;
  }
  function comparador(modo) {
    if (modo === "C") return (a, b) => (a < b ? -1 : a > b ? 1 : 0);
    return (a, b) => {
      if (a === b) return 0;
      const x = llaveDe(a), y = llaveDe(b);
      if (x.base !== y.base) return x.base < y.base ? -1 : 1;
      for (let i = 0; i < x.acentos.length; i++) if (x.acentos[i] !== y.acentos[i]) return x.acentos[i] < y.acentos[i] ? -1 : 1;
      if (x.cajas !== y.cajas) return x.cajas < y.cajas ? -1 : 1;
      return a < b ? -1 : 1;
    };
  }
  // Separa en renglones sin inventar uno vacío al final.
  function renglones(t) {
    if (t === "") return [];
    const r = t.split("\n");
    if (r[r.length - 1] === "") r.pop();
    return r;
  }
  function humano(n) {
    if (n < 1024) return String(n);
    const u = "KMGT";
    let i = -1, v = n;
    do { v /= 1024; i++; } while (v >= 1024 && i < 3);
    if (v < 10) { const d = Math.ceil(v * 10 - 1e-9) / 10; if (d < 10) return d.toFixed(1) + u[i]; v = d; }
    return Math.ceil(v - 1e-9) + u[i];
  }

  /* ---------- lectura de un renglón de comandos ---------- */

  function ErrorSintaxis(mensaje, incompleto) { this.message = mensaje; this.incompleto = !!incompleto; }
  function Salida(codigo) { this.codigo = codigo; }
  function Limite() {}
  function Corte(tipo) { this.tipo = tipo; }
  // Algo que en bash es válido y aquí no existe: se contesta con una nota «simulador: …», nunca con un error inventado.
  function NoSoportado(que) { this.que = que; }
  // Un error de bash que detiene el comando entero (por ejemplo, dividir entre cero dentro de $(( ))).
  function ErrorBash(mensaje) { this.mensaje = mensaje; }
  const notaDe = e => NOTA("la terminal de práctica no entiende " + e.que + ". En un Linux real sí funciona.");
  const SIN_SINTAXIS = { "{": "las llaves para agrupar comandos, { …; }", "}": "las llaves para agrupar comandos, { …; }", "[[": "los corchetes dobles [[ ]] (usa [ ], con espacios)",
    "!": "el signo ! para invertir el resultado de un comando", function: "las funciones", case: "case … esac", select: "select", time: "time (medir cuánto tarda un comando)", coproc: "coproc" };

  const RESERVADAS = new Set(["if", "then", "elif", "else", "fi", "for", "in", "do", "done", "while", "until"]);
  const OPERADORES = ["2>&1", "2>>", "1>>", "&>>", "&&", "||", ">>", "2>", "1>", "&>", ";;", "|", ";", "<", ">", "&", "(", ")"];
  const REDIRS = {
    ">": { fd: 1, modo: "w" }, "1>": { fd: 1, modo: "w" }, ">>": { fd: 1, modo: "a" }, "1>>": { fd: 1, modo: "a" },
    "2>": { fd: 2, modo: "w" }, "2>>": { fd: 2, modo: "a" }, "<": { fd: 0, modo: "r" },
    "&>": { fd: 1, modo: "w", ambos: true }, "&>>": { fd: 1, modo: "a", ambos: true }, "2>&1": { dup: true },
  };
  const textoDe = w => w.p.map(p => (p.k === "lit" ? p.v : p.k === "tilde" ? "~" : "$" + p.v)).join("");

  function trocear(texto) {
    const toks = [], n = texto.length;
    let i = 0, linea = 1;
    const corta = c => c === undefined || " \t\r\n|;<>&()".indexOf(c) >= 0;
    // Lee lo que sigue a un $. Devuelve la pieza, o null si el $ es un carácter normal.
    function dolar(q) {
      const s = texto[i + 1];
      if (s === "[") throw new NoSoportado("$[ ] (para hacer cuentas usa $(( )))");
      if (s === "'" && !q) throw new NoSoportado("$'…' (comillas que entienden \\n y \\t; usa echo -e)");
      if (s === "(" && texto[i + 2] === "(") {
        let j = i + 3, prof = 0;
        for (; j < n; j++) {
          if (texto[j] === "(") prof++;
          else if (texto[j] === ")") { if (prof === 0 && texto[j + 1] === ")") break; prof--; }
        }
        if (j >= n) throw new ErrorSintaxis("unexpected EOF while looking for matching `)'", true);
        const p = { k: "arit", v: texto.slice(i + 3, j), q: true };
        i = j + 2;
        return p;
      }
      if (s === "(") {
        let prof = 1, j = i + 2, com = null;
        for (; j < n; j++) {
          const ch = texto[j];
          if (com) { if (ch === com) com = null; else if (ch === "\\" && com === '"') j++; }
          else if (ch === "'" || ch === '"') com = ch;
          else if (ch === "\\") j++;
          else if (ch === "(") prof++;
          else if (ch === ")" && --prof === 0) break;
        }
        if (j >= n) throw new ErrorSintaxis("unexpected EOF while looking for matching `)'", true);
        const p = { k: "sub", v: texto.slice(i + 2, j), q };
        i = j + 1;
        return p;
      }
      if (s === "{") {
        const j = texto.indexOf("}", i);
        if (j < 0) throw new ErrorSintaxis("unexpected EOF while looking for matching `}'", true);
        const p = { k: "var", v: texto.slice(i + 2, j), q };
        i = j + 1;
        return p;
      }
      if (s !== undefined && /[A-Za-z_]/.test(s)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(texto[j])) j++;
        const p = { k: "var", v: texto.slice(i + 1, j), q };
        i = j;
        return p;
      }
      if (s !== undefined && "?#@*$!0123456789".indexOf(s) >= 0) { i += 2; return { k: "var", v: s, q }; }
      return null;
    }
    while (i < n) {
      const c = texto[i];
      if (c === "\n") { toks.push({ t: "nl", linea }); linea++; i++; continue; }
      if (c === " " || c === "\t" || c === "\r") { i++; continue; }
      if (c === "#") { while (i < n && texto[i] !== "\n") i++; continue; }
      if (c === "\\" && texto[i + 1] === "\n") { i += 2; linea++; continue; }
      if (c === "<" && texto[i + 1] === "<") throw new NoSoportado(texto[i + 2] === "<" ? "<<< (darle un texto a un comando como entrada)" : "<< (escribir ahí mismo la entrada de un comando)");
      if (!texto.startsWith("2>&1", i)) {
        const raro = /^(?:\d*[<>]&\d*|\|&|>\||[<>]\()/.exec(texto.slice(i, i + 8));
        if (raro) throw new NoSoportado(/\($/.test(raro[0]) ? raro[0] + " ) (usar la salida de un comando como si fuera un archivo)" : "la redirección " + raro[0]);
      }
      const op = OPERADORES.find(o => texto.startsWith(o, i));
      if (op) { toks.push({ t: "op", v: op, linea }); i += op.length; continue; }
      const w = { t: "w", p: [], c: false, linea };
      let lit = "";
      const soltar = () => { if (lit !== "") { w.p.push({ k: "lit", v: lit, q: false }); lit = ""; } };
      while (i < n && !corta(texto[i])) {
        const d = texto[i];
        if (d === "\\") {
          soltar();
          if (i + 1 < n) { if (texto[i + 1] === "\n") linea++; else w.p.push({ k: "lit", v: texto[i + 1], q: true }); i += 2; } else i++;
        } else if (d === "'") {
          soltar();
          const j = texto.indexOf("'", i + 1);
          if (j < 0) throw new ErrorSintaxis("unexpected EOF while looking for matching `''", true);
          w.c = true;
          w.p.push({ k: "lit", v: texto.slice(i + 1, j), q: true });
          i = j + 1;
        } else if (d === '"') {
          soltar();
          w.c = true;
          i++;
          let dq = "";
          const soltarDq = () => { if (dq !== "") { w.p.push({ k: "lit", v: dq, q: true }); dq = ""; } };
          for (;;) {
            if (i >= n) throw new ErrorSintaxis("unexpected EOF while looking for matching `\"'", true);
            const e = texto[i];
            if (e === '"') { i++; break; }
            if (e === "\\" && i + 1 < n && '$`"\\\n'.indexOf(texto[i + 1]) >= 0) { if (texto[i + 1] !== "\n") dq += texto[i + 1]; i += 2; continue; }
            if (e === "$") { const p = dolar(true); if (p) { soltarDq(); w.p.push(p); } else { dq += "$"; i++; } continue; }
            if (e === "`") {
              const j = texto.indexOf("`", i + 1);
              if (j < 0) throw new ErrorSintaxis("unexpected EOF while looking for matching ``'", true);
              soltarDq(); w.p.push({ k: "sub", v: texto.slice(i + 1, j), q: true }); i = j + 1; continue;
            }
            if (e === "\n") linea++;
            dq += e; i++;
          }
          soltarDq();
        } else if (d === "$") {
          const p = dolar(false);
          if (p) { soltar(); w.p.push(p); } else { lit += "$"; i++; }
        } else if (d === "`") {
          const j = texto.indexOf("`", i + 1);
          if (j < 0) throw new ErrorSintaxis("unexpected EOF while looking for matching ``'", true);
          soltar(); w.p.push({ k: "sub", v: texto.slice(i + 1, j), q: false }); i = j + 1;
        } else if (d === "~" && (corta(texto[i + 1]) || texto[i + 1] === "/" || texto[i + 1] === ":") &&
            ((!w.p.length && (lit === "" || /^[A-Za-z_][A-Za-z0-9_]*=$/.test(lit))) || (/:$/.test(lit) && /^[A-Za-z_][A-Za-z0-9_]*=/.test(textoDe(w) + lit)))) {
          soltar(); w.p.push({ k: "tilde" }); i++;   // también en carpeta=~/fotos, como hace bash
        } else { lit += d; i++; }
      }
      soltar();
      toks.push(w);
    }
    return toks;
  }

  function analizar(texto) {
    const toks = trocear(texto);
    let k = 0;
    const reservada = () => {
      const t = toks[k];
      return t && t.t === "w" && t.p.length === 1 && t.p[0].k === "lit" && !t.p[0].q && RESERVADAS.has(t.p[0].v) ? t.p[0].v : null;
    };
    const esOp = v => !!toks[k] && toks[k].t === "op" && toks[k].v === v;
    const saltos = () => { while (toks[k] && toks[k].t === "nl") k++; };
    const separadores = () => { while (toks[k] && (toks[k].t === "nl" || esOp(";"))) k++; };
    function falla() {
      const t = toks[k];
      if (!t) throw new ErrorSintaxis("syntax error: unexpected end of file", true);
      throw new ErrorSintaxis("syntax error near unexpected token `" + (t.t === "nl" ? "newline" : t.t === "op" ? t.v : textoDe(t)) + "'");
    }
    const pide = palabra => { if (reservada() !== palabra) falla(); k++; };

    function lista(fines) {
      const items = [];
      for (;;) {
        saltos();
        if (!toks[k]) break;
        const r = reservada();
        if (r && fines.indexOf(r) >= 0) break;
        const desde = k, nodo = yo();
        let fondo = false, texto = "";
        if (esOp("&")) { fondo = true; texto = toks.slice(desde, k).map(t => (t.t === "w" ? textoDe(t) : t.v)).join(" "); k++; }
        else if (esOp(";")) k++;
        else if (toks[k] && toks[k].t !== "nl") falla();
        items.push({ n: nodo, fondo, texto });
      }
      return { t: "lista", items };
    }
    function yo() {
      const partes = [tuberia()], ops = [];
      while (esOp("&&") || esOp("||")) { ops.push(toks[k++].v); saltos(); partes.push(tuberia()); }
      return { t: "yo", partes, ops };
    }
    function tuberia() {
      const cmds = [comando()];
      while (esOp("|")) { k++; saltos(); cmds.push(comando()); }
      return { t: "tub", cmds };
    }
    function comando() {
      const r = reservada();
      if (r === "if") return si();
      if (r === "for") return para();
      if (r === "while" || r === "until") return mientras(r);
      if (r) falla();
      const cmd = { t: "cmd", palabras: [], redirs: [], linea: toks[k] ? toks[k].linea : 0 };
      for (;;) {
        const t = toks[k];
        if (!t) break;
        if (t.t === "w") { cmd.palabras.push(t); k++; continue; }
        if (t.t === "op" && REDIRS[t.v]) {
          k++;
          if (REDIRS[t.v].dup) { cmd.redirs.push({ dup: true }); continue; }
          const w = toks[k];
          if (!w) throw new ErrorSintaxis("syntax error near unexpected token `newline'");
          if (w.t !== "w") falla();
          k++;
          cmd.redirs.push({ w, fd: REDIRS[t.v].fd, modo: REDIRS[t.v].modo, ambos: !!REDIRS[t.v].ambos });
          continue;
        }
        if (t.t === "op" && t.v === "(") {
          const sig = toks[k + 1], cierra = !!sig && sig.t === "op" && sig.v === ")";
          if (!cmd.palabras.length && !cmd.redirs.length && !cierra) throw new NoSoportado(sig && sig.t === "op" && sig.v === "(" ? "(( )) (para hacer cuentas usa $(( )))" : "los paréntesis para agrupar comandos");
          if (cmd.palabras.length === 1 && /=$/.test(textoDe(cmd.palabras[0]))) throw new NoSoportado("las listas de valores, nombre=(a b c)");
          if (cmd.palabras.length === 1 && cierra) throw new NoSoportado("las funciones, nombre() { … }");
          if (cmd.palabras.length) k++;   // bash espera aquí la definición de una función
        }
        break;
      }
      const w0 = cmd.palabras[0], lit0 = w0 && w0.p.length === 1 && w0.p[0].k === "lit" && !w0.p[0].q ? w0.p[0].v : null;
      if (lit0 !== null && Object.prototype.hasOwnProperty.call(SIN_SINTAXIS, lit0)) throw new NoSoportado(SIN_SINTAXIS[lit0]);
      if (!cmd.palabras.length && !cmd.redirs.length) falla();
      return cmd;
    }
    function si() {
      k++;
      const ramas = [];
      let sino = null;
      for (;;) {
        const cond = lista(["then"]); pide("then");
        const cuerpo = lista(["elif", "else", "fi"]);
        ramas.push({ cond, cuerpo });
        if (reservada() === "elif") { k++; continue; }
        if (reservada() === "else") { k++; sino = lista(["fi"]); }
        pide("fi");
        break;
      }
      return { t: "if", ramas, sino };
    }
    function para() {
      k++;
      const v = toks[k];
      if (v && v.t === "op" && v.v === "(") throw new NoSoportado("el for con (( )) (usa for n in 1 2 3)");
      if (!v || v.t !== "w") falla();
      k++;
      let palabras = null;
      saltos();
      if (reservada() === "in") { k++; palabras = []; while (toks[k] && toks[k].t === "w") palabras.push(toks[k++]); }
      separadores();
      pide("do");
      const cuerpo = lista(["done"]); pide("done");
      return { t: "for", nombre: textoDe(v), palabras, cuerpo };
    }
    function mientras(r) {
      k++;
      const cond = lista(["do"]); pide("do");
      const cuerpo = lista(["done"]); pide("done");
      return { t: "while", cond, cuerpo, hasta: r === "until" };
    }
    const prog = lista([]);
    if (toks[k]) falla();
    return prog;
  }

  /* ---------- manual resumido en español ---------- */
  // [qué hace, uso, [[opción, explicación]...], [ejemplos...]]
  const MANUAL = Object.assign(Object.create(null), {
    pwd: ["dice en qué carpeta estás", "pwd", [], ["pwd"]],
    cd: ["cambia de carpeta", "cd [carpeta]", [["cd ..", "sube un nivel"], ["cd  o  cd ~", "te lleva a tu carpeta personal"], ["cd -", "regresa a la carpeta anterior"]], ["cd Documentos", "cd ../fotos", "cd /etc"]],
    ls: ["lista lo que hay en una carpeta", "ls [opciones] [carpeta...]", [["-a", "muestra también los ocultos (empiezan con punto)"], ["-l", "formato largo: permisos, dueño, tamaño y fecha"], ["-h", "con -l, tamaños fáciles de leer (K, M, G)"], ["-R", "también lo que hay dentro de las subcarpetas"], ["-t", "ordena por fecha, lo más nuevo primero"], ["-r", "invierte el orden"], ["-d", "la carpeta misma, no lo que tiene dentro (ls -ld fotos)"], ["-1", "un nombre por renglón"]], ["ls", "ls -la", "ls -lh Descargas", "ls -ld fotos"]],
    mkdir: ["crea carpetas", "mkdir [-p] carpeta...", [["-p", "crea también las carpetas intermedias y no se queja si ya existen"]], ["mkdir fotos", "mkdir -p proyectos/web/css"]],
    touch: ["crea un archivo vacío (o actualiza la fecha de uno que ya existe)", "touch archivo...", [], ["touch notas.txt"]],
    cp: ["copia archivos y carpetas", "cp [-r] [-i] origen... destino", [["-r", "copia carpetas con todo lo que tienen dentro"], ["-i", "pregunta antes de sobrescribir"]], ["cp notas.txt respaldo.txt", "cp -r fotos respaldo/"]],
    mv: ["mueve o cambia el nombre", "mv [-i] origen... destino", [["-i", "pregunta antes de sobrescribir"]], ["mv viejo.txt nuevo.txt", "mv foto.jpg fotos/"]],
    rm: ["borra archivos (no hay papelera)", "rm [-r] [-f] archivo...", [["-r", "borra carpetas con todo lo que tienen dentro"], ["-f", "no pregunta ni se queja si algo no existe"], ["-i", "pregunta antes de borrar cada cosa"]], ["rm viejo.txt", "rm -r carpeta_vieja"]],
    rmdir: ["borra carpetas vacías", "rmdir carpeta...", [], ["rmdir vacia"]],
    cat: ["muestra el contenido de uno o varios archivos", "cat [-n] archivo...", [["-n", "numera los renglones"]], ["cat notas.txt"]],
    head: ["muestra el principio de un archivo", "head [-n N] archivo", [["-n N", "los primeros N renglones (10 si no se indica)"]], ["head -n 3 lista.txt"]],
    tail: ["muestra el final de un archivo", "tail [-n N] archivo", [["-n N", "los últimos N renglones (10 si no se indica)"], ["-f", "se queda mostrando lo nuevo que se agregue (útil con registros)"]], ["tail -n 5 registro.log"]],
    less: ["muestra un archivo largo pantalla por pantalla", "less archivo", [["espacio", "avanza una pantalla (aquí: desplázate por el texto)"], ["/texto", "busca (solo en un Linux real)"], ["q", "sale"]], ["less registro.log"]],
    wc: ["cuenta renglones, palabras y bytes", "wc [-l] [-w] [-c] [archivo...]", [["-l", "solo renglones"], ["-w", "solo palabras"], ["-c", "solo bytes"]], ["wc -l lista.txt", "ls | wc -l"]],
    sort: ["ordena renglones", "sort [-n] [-r] [-u] [archivo...]", [["-n", "orden numérico (9 antes que 10)"], ["-r", "al revés"], ["-u", "quita los repetidos"]], ["sort nombres.txt", "sort -n precios.txt"]],
    uniq: ["quita renglones repetidos que estén juntos", "uniq [-c] [archivo]", [["-c", "cuenta cuántas veces sale cada uno"]], ["sort nombres.txt | uniq -c"]],
    grep: ["busca renglones que contengan un texto", "grep [opciones] texto [archivo...]", [["-i", "sin distinguir mayúsculas"], ["-w", "solo la palabra completa"], ["-n", "muestra el número de renglón"], ["-v", "los que NO lo contienen"], ["-c", "solo cuántos renglones coinciden"], ["-w", "solo la palabra completa (pan no encuentra empanadas)"], ["-r", "busca en todos los archivos de una carpeta"], ["-l", "solo los nombres de los archivos"]], ["grep error registro.log", "grep -rin \"por hacer\" notas"]],
    find: ["busca archivos y carpetas por nombre o tipo", "find [carpeta] [-name \"patrón\"] [-type f|d]", [["-name \"*.txt\"", "por nombre (el patrón va entre comillas)"], ["-iname", "igual, sin distinguir mayúsculas"], ["-type f", "solo archivos"], ["-type d", "solo carpetas"]], ["find . -name \"*.jpg\"", "find ~ -type d"]],
    echo: ["escribe un texto", "echo [-n] texto...", [["-n", "sin salto de renglón al final"]], ["echo Hola", "echo \"Hola, $USER\" > saludo.txt"]],
    chmod: ["cambia los permisos", "chmod modo archivo...", [["u g o a", "dueño, grupo, otros, todos"], ["+ -", "dar o quitar"], ["r w x", "leer, modificar, ejecutar"], ["números", "r=4, w=2, x=1; por ejemplo 644 o 755"]], ["chmod +x hola.sh", "chmod 600 diario.txt"]],
    sudo: ["ejecuta un comando como administrador", "sudo comando", [], ["sudo apt update"]],
    apt: ["instala, actualiza y quita programas (Ubuntu y Debian)", "apt update | install | remove | search | upgrade", [["update", "actualiza la lista de programas disponibles"], ["install nombre", "instala un programa"], ["remove nombre", "lo quita"], ["search texto", "busca programas"], ["upgrade", "actualiza lo que ya está instalado"]], ["sudo apt update", "sudo apt install tree"]],
    tar: ["empaqueta y desempaqueta archivos", "tar -czf paquete.tar.gz carpeta\ntar -xzf paquete.tar.gz\ntar -tzf paquete.tar.gz", [["c", "crear"], ["x", "extraer"], ["t", "listar sin extraer"], ["z", "comprimir o descomprimir con gzip"], ["f", "enseguida va el nombre del paquete"], ["v", "va mostrando lo que hace"]], ["tar -czf respaldo.tar.gz fotos", "tar -tzf respaldo.tar.gz"]],
    man: ["muestra el manual de un comando", "man comando", [["q", "sale del manual"]], ["man ls"]],
    history: ["lista los comandos que has escrito", "history", [], ["history", "history | grep cd"]],
    nano: ["editor de texto sencillo", "nano archivo", [["Ctrl+O", "guarda"], ["Ctrl+X", "sale"]], ["nano notas.txt"]],
    whoami: ["dice con qué usuario estás trabajando", "whoami", [], ["whoami"]],
    clear: ["limpia la pantalla", "clear", [], ["clear"]],
    which: ["dice dónde vive un programa", "which comando", [], ["which python3"]],
    tree: ["dibuja las carpetas como un árbol", "tree [carpeta]", [], ["tree", "tree proyectos"]],
    df: ["muestra el espacio de los discos", "df [-h]", [["-h", "tamaños fáciles de leer"]], ["df -h"]],
    du: ["dice cuánto pesa una carpeta", "du [-s] [-h] [carpeta]", [["-s", "solo el total"], ["-h", "tamaños fáciles de leer"]], ["du -sh Descargas"]],
    free: ["muestra la memoria en uso y libre", "free [-h]", [["-h", "tamaños fáciles de leer"]], ["free -h"]],
    ps: ["lista los procesos (programas corriendo)", "ps [aux]", [["aux", "todos los procesos del sistema"]], ["ps", "ps aux"]],
    kill: ["pide a un proceso que termine", "kill [-9] PID", [["-9", "lo termina a la fuerza (último recurso)"]], ["kill 2317", "kill -9 2317"]],
    alias: ["crea un atajo: un nombre corto para un comando largo", "alias nombre='comando'\nalias", [], ["alias ll='ls -l'", "alias"]],
    ping: ["comprueba si otro equipo responde", "ping [-c N] sitio", [["-c N", "manda N paquetes y termina"]], ["ping -c 4 ejemplo.com"]],
    python3: ["ejecuta programas de Python", "python3 archivo.py", [["--version", "dice qué versión está instalada"]], ["python3 hola.py"]],
    bash: ["ejecuta un script", "bash archivo.sh [argumentos]", [], ["bash hola.sh", "bash saluda.sh Ana"]],
    date: ["muestra la fecha y la hora", "date", [], ["date"]],
    tee: ["guarda en un archivo y también muestra en pantalla", "comando | tee [-a] archivo", [["-a", "agrega al final en vez de sobrescribir"]], ["ls | tee lista.txt"]],
    id: ["muestra tu número de usuario y los grupos a los que perteneces", "id [usuario]", [["-u", "solo el número de usuario (uid)"], ["-g", "solo el número del grupo principal (gid)"], ["-G", "los números de todos los grupos"], ["-n", "junto con -u, -g o -G: nombres en vez de números"]], ["id", "id -un"]],
    chown: ["cambia el dueño (y el grupo) de un archivo; casi siempre necesita sudo", "sudo chown dueño[:grupo] archivo...", [["-R", "también todo lo que hay dentro de una carpeta"]], ["sudo chown ana:ana plan.txt"]],
    uname: ["dice qué sistema y qué kernel tienes", "uname [-r] [-a]", [["-r", "la versión del kernel"], ["-a", "todo: sistema, equipo, kernel y tipo de procesador"]], ["uname -r", "uname -a"]],
    top: ["muestra los procesos en vivo, con el procesador y la memoria que usan (aquí solo avisa)", "top", [["q", "sale"]], ["top"]],
    sleep: ["espera los segundos que le digas; sirve para practicar con procesos", "sleep segundos", [], ["sleep 600 &"]],
    jobs: ["lista lo que dejaste corriendo en segundo plano con &", "jobs", [], ["sleep 600 &", "jobs"]],
    ip: ["muestra las direcciones de red del equipo", "ip a", [], ["ip a"]],
    exit: ["cierra la terminal o la sesión de ssh (aquí no hace falta)", "exit", [], ["exit"]],
    source: ["ejecuta un script dentro de esta misma terminal, sin abrir otro bash", "source archivo", [], ["source saludo.sh"]],
    more: ["muestra un archivo pantalla por pantalla, como less", "more archivo", [["q", "sale"]], ["more registro.log"]],
    curl: ["trae lo que hay en una dirección de internet y lo muestra (aquí no hay red)", "curl URL", [], ["curl https://example.com"]],
    wget: ["descarga un archivo de internet (aquí no hay red)", "wget URL", [], ["wget https://example.com/datos.csv"]],
    ssh: ["abre una terminal en otra computadora (aquí no hay red)", "ssh usuario@equipo", [], ["ssh ana@192.168.1.50"]],
  });
  function manual(nombre) {
    const m = MANUAL[nombre], t = nombre.toUpperCase() + "(1)";
    const ops = m[2].length ? "\nOPCIONES\n" + m[2].map(o => "    " + o[0] + "\n        " + o[1]).join("\n") + "\n" : "";
    return t + "  Manual resumido\n\nNOMBRE\n    " + nombre + " - " + m[0] + "\n\nUSO\n" + m[1].split("\n").map(l => "    " + l).join("\n") + "\n" + ops +
      "\nEJEMPLOS\n" + m[3].map(e => "    " + e).join("\n") + "\n\nEste es un resumen en español de la terminal de práctica.\nEn un Linux real el manual es más largo y suele estar en inglés.\n";
  }
  function ayuda(nombre) {
    const m = MANUAL[nombre];
    return "Uso: " + m[1].split("\n").join("\n     ") + "\n" + m[0].charAt(0).toUpperCase() + m[0].slice(1) + ".\n" + m[2].map(o => "  " + o[0].padEnd(14) + " " + o[1]).join("\n") + (m[2].length ? "\n" : "") +
      "(Resumen de la terminal de práctica. En un Linux real, --help es más largo y está en inglés.)\n";
  }

  const PAQUETES = Object.assign(Object.create(null), {
    tree: ["2.1.1-2ubuntu3", "47.1 kB", "111 kB", "displays an indented directory tree, in color"],
    cowsay: ["3.03+dfsg2-8", "18.6 kB", "93.2 kB", "configurable talking cow"],
    sl: ["5.02-1", "12.7 kB", "60.4 kB", "Correct you if you type `sl' by mistake"],
    htop: ["3.3.0-4build1", "171 kB", "434 kB", "interactive processes viewer"],
    git: ["1:2.43.0-1ubuntu7", "3,679 kB", "21.5 MB", "fast, scalable, distributed revision control system"],
    curl: ["8.5.0-2ubuntu10", "227 kB", "534 kB", "command line tool for transferring data with URL syntax"],
    zip: ["3.0-13build1", "176 kB", "544 kB", "Archiver for .zip files"],
    unzip: ["6.0-28ubuntu4", "175 kB", "384 kB", "De-archiver for .zip files"],
  });
  const SIN_RED = Object.assign(Object.create(null), { curl: 1, wget: 1, ssh: 1, scp: 1, git: 1 });
  const SOLO_SHELL = new Set(["cd", "export", "unset", "source", ".", "history", "exit", "alias", "unalias", "break", "continue", "jobs", "fg", "type", "help", "read"]);
  // Los alias que trae Ubuntu en ~/.bashrc (los que tienen que ver con lo que el curso enseña).
  const ALIAS_DE_UBUNTU = { ll: "ls -alF", la: "ls -A", l: "ls -CF" };
  // Primer renglón de --version de los programas más comunes (Ubuntu 24.04).
  const VERSIONES = Object.assign(Object.create(null), {
    grep: "grep (GNU grep) 3.11", find: "find (GNU findutils) 4.9.0", tar: "tar (GNU tar) 1.35", nano: " GNU nano, version 7.2",
    bash: "GNU bash, version 5.2.21(1)-release (x86_64-pc-linux-gnu)", sudo: "Sudo version 1.9.15p5", apt: "apt 2.7.14 (amd64)",
    man: "man 2.12.0", less: "less 590 (GNU regex engine)", free: "free from procps-ng 4.0.4", ps: "ps from procps-ng 4.0.4",
    tree: "tree v2.1.1 \u00A9 1996 - 2023 by Steve Baker, Thomas Moore, Francesc Rocher, Florian Sesser, Kyosuke Tokoro", git: "git version 2.43.0",
  });
  ["ls", "cp", "mv", "rm", "mkdir", "rmdir", "touch", "cat", "head", "tail", "wc", "sort", "uniq", "whoami", "id", "groups", "date", "uname", "chmod", "chown", "df", "du", "seq", "tee", "tac", "basename", "sleep", "env"]
    .forEach(c => { VERSIONES[c] = c + " (GNU coreutils) 9.4"; });
  // Opciones que las herramientas de verdad sí tienen (coreutils 9.4, grep 3.11, tree 2.1) y la terminal de práctica no.
  // Con ellas se avisa «simulador: …»; el «invalid option» de siempre queda para las que no existen en ningún lado.
  const REALES = { ls: "bBcCDfgGHiIkLmnNoqQsTuUvwxXZ", mkdir: "mZ", touch: "dfhrt", cp: "bdHlLPsStTuxZ", mv: "bStTuZ", rm: "dI", cat: "AbeEstTuv", sort: "cCdghikMmoRsStTVz",
    uniq: "Dfswz", grep: "aAbBCdDefGILmoPTUxyzZ", tee: "ip", du: "0bBdDHkLlmPStxX", tree: "cCDfFghHiIJlnNopPqQrRsStTuUvxX", ping: "46aAbBdDfhiIlLmnOpqQrRsStTUvVwW" };
  const LARGAS_REALES = {
    ls: "color classify file-type format full-time group-directories-first hide ignore indicator-style inode literal numeric-uid-gid no-group quote-name quoting-style si size sort time time-style width dereference escape author block-size version",
    mkdir: "mode verbose version", touch: "no-create date reference time no-dereference version", rmdir: "ignore-fail-on-non-empty verbose version",
    cp: "archive backup update verbose target-directory no-target-directory link symbolic-link preserve no-preserve dereference no-dereference parents one-file-system version",
    mv: "backup update verbose target-directory no-target-directory version", rm: "verbose dir interactive one-file-system preserve-root version",
    cat: "show-all number-nonblank show-ends squeeze-blank show-tabs show-nonprinting version", wc: "files0-from total version",
    sort: "key field-separator human-numeric-sort general-numeric-sort month-sort random-sort version-sort check merge output stable zero-terminated dictionary-order ignore-leading-blanks debug version",
    uniq: "all-repeated skip-fields skip-chars check-chars zero-terminated group version", tee: "ignore-interrupts output-error version",
    grep: "color colour after-context before-context context regexp file basic-regexp perl-regexp line-regexp files-without-match max-count only-matching quiet silent no-messages with-filename no-filename exclude exclude-dir include null text version",
    du: "max-depth total all apparent-size block-size bytes dereference separate-dirs one-file-system exclude time si threshold inodes version", tree: "dirsfirst filelimit noreport charset du si prune version",
  };
  const sinOpcion = (nombre, op) => NOTA("la opción " + op + " de " + nombre + " existe en un Linux real, pero no en la terminal de práctica. Las que sí están: " + nombre + " --help");
  const FIND_REALES = new Set(("-size -mtime -mmin -atime -amin -ctime -cmin -newer -user -group -perm -empty -delete -exec -execdir -ok -print0 -printf -ls -not -o -or -a -and -mindepth -path -ipath " +
    "-wholename -regex -iregex -links -inum -prune -quit -executable -readable -writable -samefile -xdev -mount -depth -daystart -follow -lname -ilname -nouser -nogroup -true -false -L -H -P ! ( ) ,").split(" "));
  // Comandos internos de bash y programas que un Ubuntu 24.04 recién instalado trae, pero que aquí no están.
  const INTERNOS = new Set("type command builtin declare typeset local let eval exec set shopt trap wait bg disown umask ulimit times logout return shift getopts hash unalias pushd popd dirs readonly mapfile enable bind".split(" "));
  const AUSENTES = new Set(("dir vdir stat file tr rev nl paste join comm cmp diff split shuf yes expr factor fold fmt od base64 md5sum sha256sum realpath readlink dirname mktemp truncate dd nproc arch tty who w users logname printenv " +
    "chgrp su passwd adduser useradd usermod userdel deluser groupadd chsh visudo mount umount lsblk blkid fdisk dmesg lscpu lsusb lspci lshw lsof whereis whatis apropos info xargs gzip gunzip zcat bzip2 xz perl bc " +
    "pgrep pkill killall pidof pstree watch vmstat systemctl journalctl hostnamectl timedatectl service reboot shutdown poweroff halt dpkg apt-cache snap lsb_release ss nc dig nslookup host sftp ssh-keygen rsync crontab " +
    "locale getent tput reset stty xdg-open openssl gpg column hexdump xxd nohup nice timeout install sync").split(" "));

  // El mundo de la pestaña Terminal: una carpeta personal con cosas para explorar.
  const MUNDO = {
    ".bashrc": "# ~/.bashrc: bash lee este archivo cada vez que abres una terminal.\n# (En un Ubuntu real es mucho mas largo.)\nalias ll='ls -alF'\nalias la='ls -A'\nalias l='ls -CF'\n",
    ".bash_logout": "",
    ".profile": "# Se lee al iniciar sesion\n",
    "Descargas/": null,
    "Descargas/manual.pdf": "%PDF-1.4 (archivo de ejemplo)\n",
    "Descargas/cancion.mp3": "ID3 (archivo de ejemplo)\n",
    "Descargas/instalador.sh": "#!/bin/bash\necho \"Instalando...\"\necho \"Listo\"\n",
    "Documentos/": null,
    "Documentos/notas.txt": "Comprar pan\nLlamar a mama\nEstudiar Linux\nPracticar Python\n",
    "Documentos/lista.txt": "pan\nleche\nhuevo\ncafe\npan\nazucar\nleche\npan\n",
    "Documentos/tareas.txt": "lunes: repasar comandos\nmartes: practicar grep\nmiercoles: escribir un script\n",
    "Documentos/cuentos/": null,
    "Documentos/cuentos/pinguino.txt": "Habia una vez un pinguino\nque queria aprender a usar la terminal.\nUn dia escribio ls y vio el mundo.\n",
    "Escritorio/": null,
    "fotos/": null,
    "fotos/gato.jpg": "(foto de un gato)\n",
    "fotos/perro.jpg": "(foto de un perro)\n",
    "fotos/playa.png": "(foto de la playa)\n",
    "proyectos/": null,
    "proyectos/hola.py": "print(\"Hola desde Python\")\nprint(\"Linux y Python se llevan bien\")\n",
    "proyectos/saluda.sh": "#!/bin/bash\n# Uso: bash saluda.sh Nombre\necho \"Hola, $1\"\necho \"Hoy practicas en $(pwd)\"\n",
    "proyectos/datos/": null,
    "proyectos/datos/ventas.csv": "mes,ventas\nenero,120\nfebrero,95\nmarzo,143\nabril,88\n",
    "proyectos/datos/nombres.txt": "luis\nana\nsofia\nana\nmateo\nluis\nana\n",
    "proyectos/registro.log": "08:00 INFO inicio del servicio\n08:05 INFO usuario ana entro\n08:17 AVISO disco al 80%\n08:30 ERROR no se pudo guardar el archivo\n08:31 INFO reintento\n08:32 ERROR no se pudo guardar el archivo\n08:40 AVISO disco al 85%\n09:00 INFO respaldo terminado\n",
  };

  function crear(opc) {
    opc = opc || {};
    const S = {
      raiz: null, cwd: CASA, cwdNodo: null, previo: null,
      vars: Object.create(null), exp: new Set(["HOME", "USER", "LOGNAME", "PATH", "SHELL", "LANG", "HOSTNAME", "TERM"]),
      pos: ["bash"], ult: 0, hist: [], inst: new Set(), root: false, recordados: new Set(), aparte: 0, alias: Object.assign(Object.create(null), opc.interactivo ? ALIAS_DE_UBUNTU : {}),
      fijo: !!opc.fijo, columnas: opc.columnas || 80, colacion: opc.colacion || "es", color: !!opc.color, interactivo: !!opc.interactivo,
      sec: 0, guion: null, linea: 0, usados: new Set(), prof: 0, vueltas: 0, senal: null, pendiente: null, ultimaSalida: "", ultimaLinea: "", vistos: new Set(), pasos: 0, ciclos: 0, trabajos: 0, procs: [],
    };
    const ahora = () => (S.fijo ? FECHA_FIJA : Date.now());
    const cmp = (a, b) => comparador(S.colacion)(a, b);

    /* ----- archivos ----- */
    function nodoNuevo(padre, nombre, tipo, modo, dueno, ms) {
      const n = { t: tipo, n: nombre, m: modo, u: dueno, g: dueno, mt: ms === undefined ? ahora() : ms, sec: ++S.sec, padre: padre || null };
      if (tipo === "d") n.h = new Map(); else n.c = "";
      if (padre) { padre.h.set(nombre, n); padre.mt = n.mt; padre.sec = n.sec; }
      return n;
    }
    const quien = () => (S.root ? "root" : USUARIO);
    const tocar = n => { n.mt = ahora(); n.sec = ++S.sec; };
    function puede(n, que) {
      if (S.root) return que !== "x" || n.t === "d" || (n.m & 0o111) !== 0;
      const b = n.u === USUARIO ? (n.m >> 6) & 7 : (n.g === USUARIO || n.g === "sudo") ? (n.m >> 3) & 7 : n.m & 7;
      return (b & (que === "r" ? 4 : que === "w" ? 2 : 1)) !== 0;
    }
    // Camina la ruta componente por componente, como el sistema de verdad.
    // Devuelve { nodo, padre, nombre } o { err } (con padre y nombre si solo falta el último tramo).
    // ¿Sigue colgada del árbol? Una carpeta borrada mientras se estaba dentro de ella ya no.
    const colgada = n => { for (let x = n; x.padre; x = x.padre) if (x.padre.h.get(x.n) !== x) return false; return true; };
    function resolver(ruta) {
      if (ruta === "") return { err: "ENOENT" };
      let n = ruta[0] === "/" ? S.raiz : S.cwdNodo;
      const partes = ruta.split("/").filter(p => p !== "");
      // Si la carpeta actual fue borrada, desde ella no se puede crear ni alcanzar nada (como en un Linux real).
      const fantasma = ruta[0] !== "/" && !colgada(n);
      for (let i = 0; i < partes.length; i++) {
        const p = partes[i], ultimo = i === partes.length - 1;
        if (n.t !== "d") return { err: "ENOTDIR" };
        if (!puede(n, "x")) return { err: "EACCES" };
        if (p === ".") continue;
        if (p === "..") { n = n.padre || n; if (fantasma && !colgada(n)) return { err: "ENOENT" }; continue; }
        if (fantasma && !colgada(n)) return { err: "ENOENT" };
        const h = n.h.get(p);
        if (!h) return ultimo ? { err: "ENOENT", padre: n, nombre: p } : { err: "ENOENT" };
        if (ultimo) {
          if (h.t !== "d" && /\/$/.test(ruta)) return { err: "ENOTDIR" };
          return { nodo: h, padre: n, nombre: p };
        }
        n = h;
      }
      return { nodo: n, padre: n.padre, nombre: n.n };
    }
    function rutaDe(n) {
      const p = [];
      for (let x = n; x && x.padre; x = x.padre) p.unshift(x.n);
      return "/" + p.join("/");
    }
    const tam = n => (n.t === "d" ? 4096 : bytes(n.c));
    const bloques = n => (n.t === "d" ? 4 : Math.ceil(bytes(n.c) / 4096) * 4);
    const base = p => { const s = p.replace(/\/+$/, ""); return s === "" ? "/" : s.slice(s.lastIndexOf("/") + 1); };
    const unir = (a, b) => (a.slice(-1) === "/" ? a + b : a + "/" + b);
    function copiaDe(n, padre, nombre) {
      const c = nodoNuevo(padre, nombre, n.t, n.m, quien());
      if (n.t === "d") n.h.forEach(h => copiaDe(h, c, h.n)); else { c.c = n.c; if (n.tar) { c.tar = n.tar; c.gz = n.gz; } }
      return c;
    }
    const dentroDe = (n, posibleAncestro) => { for (let x = n; x; x = x.padre) if (x === posibleAncestro) return true; return false; };

    function sembrar(archivos, modos) {
      const poner = (ruta, valor) => {
        const abs = ruta[0] === "/" ? ruta : CASA + "/" + ruta;
        const partes = abs.split("/").filter(Boolean);
        let n = S.raiz;
        partes.forEach((p, i) => {
          const ultimo = i === partes.length - 1, enCasa = ("/" + partes.slice(0, i + 1).join("/") + "/").indexOf(CASA + "/") === 0;
          let h = n.h.get(p);
          if (!h) h = nodoNuevo(n, p, ultimo && valor !== null ? "f" : "d", ultimo && valor !== null ? 0o644 : 0o755, enCasa ? USUARIO : "root");
          if (ultimo && valor !== null) h.c = valor;
          n = h;
        });
      };
      Object.keys(archivos).sort().forEach(r => poner(r, archivos[r]));
      Object.keys(modos || {}).forEach(r => {
        const antes = S.root; S.root = true;
        const x = resolver(r[0] === "/" ? r : CASA + "/" + r);
        S.root = antes;
        if (x.nodo) x.nodo.m = parseInt(modos[r], 8);
      });
    }

    function construir() {
      S.raiz = { t: "d", n: "", m: 0o755, u: "root", g: "root", mt: FECHA_SISTEMA, sec: 0, padre: null, h: new Map() };
      const sis = (padre, nombre, tipo, modo, c) => { const n = nodoNuevo(padre, nombre, tipo, modo, "root", FECHA_SISTEMA); if (c !== undefined) n.c = c; return n; };
      const d = {};
      ["bin", "boot", "dev", "etc", "home", "lib", "media", "mnt", "opt", "proc", "root", "run", "sbin", "srv", "sys", "tmp", "usr", "var"]
        .forEach(nom => { d[nom] = sis(S.raiz, nom, "d", nom === "root" ? 0o700 : nom === "tmp" ? 0o1777 : 0o755); });
      sis(d.etc, "hostname", "f", 0o644, EQUIPO + "\n");
      sis(d.etc, "os-release", "f", 0o644, 'PRETTY_NAME="Ubuntu 24.04.1 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\nVERSION="24.04.1 LTS (Noble Numbat)"\nID=ubuntu\nID_LIKE=debian\n');
      sis(d.etc, "passwd", "f", 0o644, "root:x:0:0:root:/root:/bin/bash\nana:x:1000:1000:Ana:/home/ana:/bin/bash\n");
      sis(d.etc, "shadow", "f", 0o640, "root:!:19800:0:99999:7:::\nana:$y$j9T$ejemplo:19800:0:99999:7:::\n");
      sis(d.etc, "hosts", "f", 0o644, "127.0.0.1 localhost\n127.0.1.1 " + EQUIPO + "\n");
      sis(d.dev, "null", "f", 0o666).nulo = true;
      const usrbin = sis(d.usr, "bin", "d", 0o755);
      sis(d.usr, "lib", "d", 0o755); sis(d.usr, "share", "d", 0o755);
      // Los programas que la terminal de práctica sabe ejecutar (un Ubuntu real trae cientos más).
      ["apt", "apt-get", "awk", "basename", "bash", "cat", "chmod", "chown", "clear", "cp", "cut", "date", "df", "du", "echo", "env", "false", "find", "free", "grep", "groups",
        "head", "hostname", "id", "ip", "kill", "less", "ln", "ls", "lsb_release", "man", "mkdir", "more", "mv", "nano", "passwd", "ping", "printf", "ps", "pwd", "python3",
        "rm", "rmdir", "scp", "sed", "seq", "sh", "sleep", "sort", "ssh", "su", "sudo", "tac", "tail", "tar", "tee", "test", "top", "touch", "true", "uname", "uniq", "uptime",
        "vi", "wc", "wget", "whatis", "which", "whoami"]
        .forEach(c => { sis(usrbin, c, "f", 0o755, ""); sis(d.bin, c, "f", 0o755, ""); });   // en Ubuntu /bin es un enlace a /usr/bin: muestran lo mismo
      const log = sis(d.var, "log", "d", 0o755);
      sis(log, "syslog", "f", 0o644, "Mar  3 09:58:01 compu systemd[1]: Started Daily apt download activities.\nMar  3 10:02:44 compu kernel: usb 1-2: new high-speed USB device\nMar  3 10:05:12 compu sudo: ana : TTY=pts/0 ; COMMAND=/usr/bin/apt update\nMar  3 10:11:30 compu CRON[2210]: (root) CMD (run-parts /etc/cron.hourly)\n");
      const casa = nodoNuevo(d.home, USUARIO, "d", 0o755, USUARIO, opc.mundo ? FECHA_SISTEMA : undefined);
      sembrar(opc.mundo ? MUNDO : (opc.archivos || {}), opc.modos);
      if (opc.mundo) {
        // En la pestaña Terminal los archivos de inicio tienen fecha vieja; lo que la persona crea, la de hoy.
        const envejecer = n => { n.mt = FECHA_SISTEMA; if (n.t === "d") n.h.forEach(envejecer); };
        envejecer(casa);
      }
      Object.assign(S.vars, { HOME: CASA, USER: USUARIO, LOGNAME: USUARIO, SHELL: "/bin/bash", HOSTNAME: EQUIPO, LANG: "en_US.UTF-8", TERM: "xterm-256color",
        PATH: "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin" });
      const ini = resolver(opc.cwd ? (opc.cwd === "~" ? CASA : opc.cwd.replace(/^~\//, CASA + "/")) : CASA);
      S.cwdNodo = ini.nodo && ini.nodo.t === "d" ? ini.nodo : casa;
      S.cwd = rutaDe(S.cwdNodo);
    }

    /* ----- expansión de palabras ----- */
    const pref = () => (S.guion ? S.guion.nombre + ": line " + S.linea : "bash");
    function valorVar(nombre) {
      if (nombre === "?") return String(S.ult);
      if (nombre === "#") return String(S.pos.length - 1);
      if (nombre === "@" || nombre === "*") return S.pos.slice(1).join(" ");
      if (nombre === "$") return "2041";
      if (nombre === "!") return S.fondo ? String(S.fondo) : "";
      if (/^\d+$/.test(nombre)) return S.pos[+nombre] === undefined ? "" : S.pos[+nombre];
      if (nombre === "PWD") return S.cwd;
      if (nombre === "OLDPWD") return S.previo || "";
      if (nombre === "RANDOM") return String(Math.floor(Math.random() * 32768));
      let m = /^#([A-Za-z_][A-Za-z0-9_]*|\d+)$/.exec(nombre);
      if (m) return String(valorVar(m[1]).length);                       // ${#nombre}: cuántas letras tiene
      m = /^([A-Za-z_][A-Za-z0-9_]*|\d+):?-([\s\S]*)$/.exec(nombre);
      if (m) { const actual = valorVar(m[1]); return actual !== "" ? actual : m[2]; }   // ${nombre:-valor}: valor si está vacía
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(nombre)) throw new NoSoportado("${" + nombre + "}");
      const v = S.vars[nombre];
      return v === undefined ? "" : v;
    }
    function aritmetica(expr, io) {
      // Solo hay + - * / % ** , paréntesis y comparaciones. Lo demás (++, =, &&, ?:, decimales) se avisa en vez de dar un número equivocado.
      if (/\+\+|--|&|\||\?|:|\.|,|~|\^|[^=!<>]=(?!=)/.test(" " + expr)) throw new NoSoportado("la cuenta $((" + expr + ")) (aquí solo hay + - * / % ** y comparaciones)");
      const toks = expr.replace(/(0[xX][0-9a-fA-F]+)|\$?([A-Za-z_][A-Za-z0-9_]*)/g, (_, hex, n) => { if (hex) return hex; const v = parseInt(valorVar(n), 10); return isNaN(v) ? "0" : String(v); })
        .match(/0[xX][0-9a-fA-F]+|\d+|\*\*|==|!=|<=|>=|[-+*\/%()<>]/g) || [];
      const mal08 = toks.find(x => /^0\d*[89]/.test(x));
      if (mal08) throw new ErrorBash(mal08 + ": value too great for base (error token is \"" + mal08 + "\")");
      let k = 0;
      const base0 = () => {
        const t = toks[k++];
        if (t === "(") { const v = cmpr(); k++; return v; }
        if (t === "-") return -prim();
        if (t === "+") return prim();
        return (/^0[xX]/.test(t) ? parseInt(t, 16) : /^0\d/.test(t) ? parseInt(t, 8) : parseInt(t, 10)) || 0;
      };
      const prim = () => {
        const v = base0();
        if (toks[k] === "**") {
          k++;
          const e = prim();
          if (e < 0) throw new ErrorBash(expr.trim() + ": exponent less than 0 (error token is \"" + Math.abs(e) + "\")");
          return Math.pow(v, e);
        }
        return v;
      };
      const mul = () => {
        let v = prim();
        while (toks[k] === "*" || toks[k] === "/" || toks[k] === "%") {
          const o = toks[k++], d = prim();
          if (o !== "*" && d === 0) throw new ErrorBash(expr.trim() + ": division by 0 (error token is \"0\")");
          v = o === "*" ? v * d : o === "/" ? Math.trunc(v / d) : v % d;
        }
        return v;
      };
      const sum = () => { let v = mul(); while (toks[k] === "+" || toks[k] === "-") { const o = toks[k++], d = mul(); v = o === "+" ? v + d : v - d; } return v; };
      function cmpr() {
        let v = sum();
        while (["==", "!=", "<=", ">=", "<", ">"].indexOf(toks[k]) >= 0) {
          const o = toks[k++], d = sum();
          v = (o === "==" ? v === d : o === "!=" ? v !== d : o === "<=" ? v <= d : o === ">=" ? v >= d : o === "<" ? v < d : v > d) ? 1 : 0;
        }
        return v;
      }
      return cmpr();
    }
    function capturar(codigo, io) {
      let buf = "";
      if (++S.prof > 20) { S.prof--; return ""; }
      S.aparte++;   // lo de dentro de $( ) corre aparte, como en un subshell
      codigo = codigo.replace(/^\s*<\s*(\S+)\s*$/, "cat $1");   // $(< archivo) es lo mismo que $(cat archivo)
      try { S.ult = correrLista(analizar(codigo), { in: io ? io.in : null, out: s => { buf += s; }, err: io ? io.err : () => {}, tty: false }); }
      catch (e) { if (e instanceof ErrorSintaxis) { if (io) io.err(pref() + ": " + e.message + "\n"); } else if (!(e instanceof Salida)) throw e; }
      finally { S.prof--; S.aparte--; }
      return buf.replace(/\n+$/, "");
    }
    // Comodines activos se marcan con caracteres privados para distinguirlos de los que venían entre comillas.
    const G_AST = "\uE000", G_INT = "\uE001", G_COR = "\uE002";
    const marcar = s => s.replace(/\*/g, G_AST).replace(/\?/g, G_INT).replace(/\[/g, G_COR);
    const desmarcar = s => s.replace(/\uE000/g, "*").replace(/\uE001/g, "?").replace(/\uE002/g, "[");
    const escaparRe = s => s.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&");
    function reDeTramo(tramo) {
      let re = "";
      for (let i = 0; i < tramo.length; i++) {
        const c = tramo[i];
        if (c === G_AST) re += "[^/]*";
        else if (c === G_INT) re += "[^/]";
        else if (c === G_COR) {
          let j = i + 1;
          if (tramo[j] === "!" || tramo[j] === "^") j++;
          if (tramo[j] === "]") j++;
          while (j < tramo.length && tramo[j] !== "]") j++;
          if (j >= tramo.length) { re += "\\["; continue; }
          let cuerpo = desmarcar(tramo.slice(i + 1, j));
          if (cuerpo[0] === "!") cuerpo = "^" + cuerpo.slice(1);
          re += "[" + cuerpo.replace(/\\/g, "\\\\") + "]";
          i = j;
        } else re += escaparRe(c);
      }
      try { return new RegExp("^" + re + "$"); } catch (e) { return /^(?!)/; }   // un rango al revés, como [z-a], no coincide con nada
    }
    function globear(patron) {
      if (!/[\uE000-\uE002]/.test(patron)) return [patron];
      const abs = patron[0] === "/";
      let actuales = [{ nodo: abs ? S.raiz : S.cwdNodo, texto: abs ? "/" : "" }];
      const partes = patron.split("/");
      for (let i = abs ? 1 : 0; i < partes.length; i++) {
        const tramo = partes[i], ultimo = i === partes.length - 1, sig = [];
        if (tramo === "") { if (ultimo) actuales = actuales.filter(a => a.nodo.t === "d").map(a => ({ nodo: a.nodo, texto: a.texto + "/" })); continue; }
        for (const a of actuales) {
          if (a.nodo.t !== "d" || !puede(a.nodo, "x")) continue;
          const pone = (nombre, nodo) => sig.push({ nodo, texto: a.texto === "" ? nombre : unir(a.texto, nombre) });
          if (!/[\uE000-\uE002]/.test(tramo)) {
            const lit = desmarcar(tramo);
            if (lit === ".") pone(".", a.nodo); else if (lit === "..") pone("..", a.nodo.padre || a.nodo);
            else if (a.nodo.h.has(lit)) pone(lit, a.nodo.h.get(lit));
            continue;
          }
          if (!puede(a.nodo, "r")) continue;
          const re = reDeTramo(tramo), ocultos = tramo[0] === ".";
          [...a.nodo.h.keys()].filter(nom => (ocultos || nom[0] !== ".") && re.test(nom)).sort(cmp).forEach(nom => pone(nom, a.nodo.h.get(nom)));
        }
        actuales = sig;
        if (!actuales.length) break;
      }
      return actuales.length ? actuales.map(a => a.texto) : [desmarcar(patron)];
    }
    // Llaves: foto{1,2}.jpg son dos palabras y {1..3} son tres. Solo cuentan las que no van entre comillas.
    function abrirLlaves(s) {
      for (let i = 0; i < s.length; i++) {
        if (s[i] !== "{") continue;
        let prof = 0, j = i;
        const comas = [];
        for (; j < s.length; j++) {
          if (s[j] === "{") prof++;
          else if (s[j] === "}") { if (--prof === 0) break; }
          else if (s[j] === "," && prof === 1) comas.push(j);
        }
        if (j >= s.length) continue;
        const dentro = s.slice(i + 1, j), num = /^(-?\d+)\.\.(-?\d+)$/.exec(dentro), let_ = /^([A-Za-z])\.\.([A-Za-z])$/.exec(dentro);
        let ops = null;
        if (comas.length) { ops = []; let ini = i + 1; comas.concat([j]).forEach(c => { ops.push(s.slice(ini, c)); ini = c + 1; }); }
        else if (num || let_) {
          const a = num ? +num[1] : let_[1].charCodeAt(0), b = num ? +num[2] : let_[2].charCodeAt(0), paso = a <= b ? 1 : -1;
          ops = [];
          for (let v = a; (paso > 0 ? v <= b : v >= b) && ops.length < 10000; v += paso) ops.push(num ? String(v) : String.fromCharCode(v));
        }
        if (!ops) continue;
        const res = [], colas = abrirLlaves(s.slice(j + 1));
        ops.forEach(o => abrirLlaves(o).forEach(x => colas.forEach(d => res.push(s.slice(0, i) + x + d))));
        return res;
      }
      return [s];
    }
    function conLlaves(w) {
      let variantes = [[]];
      w.p.forEach(p => {
        const textos = p.k === "lit" && !p.q && p.v.indexOf("{") >= 0 ? abrirLlaves(p.v) : [null];
        const sig = [];
        variantes.forEach(v => textos.forEach(t => sig.push(v.concat([t === null ? p : { k: "lit", v: t, q: false }]))));
        variantes = sig;
      });
      return variantes.length === 1 ? [w] : variantes.map(p => ({ t: "w", p, c: w.c, linea: w.linea }));
    }
    // Convierte una palabra del renglón en cero o más argumentos. Con uno=true devuelve un solo texto.
    function expandir(w, uno, io) {
      const piezas = w.p.map(p => {
        if (p.k === "lit") return { s: p.v, q: p.q };
        if (p.k === "tilde") return { s: valorVar("HOME"), q: true };
        if (p.k === "var") return { s: valorVar(p.v), q: p.q, exp: true };
        if (p.k === "arit") return { s: String(aritmetica(p.v, io || { err: () => {} })), q: true };
        return { s: capturar(p.v, io), q: p.q, exp: true };
      });
      if (uno) return piezas.map(p => p.s).join("");
      const campos = [""];
      let hay = w.c;
      for (const p of piezas) {
        if (p.exp && !p.q) {
          const trozos = p.s.split(/[ \t\n]+/);
          trozos.forEach((t, i) => {
            if (i > 0) campos.push("");
            campos[campos.length - 1] += marcar(t);
          });
        } else { campos[campos.length - 1] += p.q ? p.s : marcar(p.s); if (p.q) hay = true; }
      }
      const res = [];
      campos.forEach(c => {
        if (c === "" && !(hay && campos.length === 1)) return;
        globear(c).forEach(g => res.push(g));
      });
      return res;
    }

    /* ----- ejecución ----- */
    function vuelta() { if (++S.vueltas > 3000) throw new Limite(); }
    function correrLista(l, io) {
      let cod = 0;
      for (const it of l.items) {
        cod = it.fondo && S.interactivo && !S.guion ? alFondo(it, io) : correrYO(it.n, io);
        S.ult = cod;
      }
      return cod;
    }
    // comando &: bash avisa el número de trabajo y el PID. Aquí solo sleep se queda "corriendo" de verdad
    // (para poder verlo con ps y jobs y terminarlo con kill); lo demás termina en el acto.
    function alFondo(it, io) {
      const n = ++S.trabajos, pid = 2300 + n * 17;
      S.fondo = pid;
      io.out("[" + n + "] " + pid + "\n");
      if (it.texto.split(" ")[0] === "sleep") { S.procs.push({ n, pid, cmd: it.texto }); S.usados.add("sleep"); return 0; }
      correrYO(it.n, io);
      io.out("[" + n + "]+  " + "Done".padEnd(24) + it.texto + "\n");
      return 0;
    }
    function correrYO(y, io) {
      let cod = correrTub(y.partes[0], io);
      S.ult = cod;
      for (let i = 1; i < y.partes.length; i++) {
        if (y.ops[i - 1] === "&&" ? cod === 0 : cod !== 0) { cod = correrTub(y.partes[i], io); S.ult = cod; }
      }
      return cod;
    }
    function correrTub(t, io) {
      if (t.cmds.length === 1) return correrCmd(t.cmds[0], io);
      // Como en un sistema real, los archivos de las redirecciones ya existen cuando arranca el primer comando.
      const previas = t.cmds.map(c => (c.t === "cmd" && c.redirs.length ? prepararRedirs(c.redirs, io) : undefined));
      let entrada = io.in, cod = 0;
      t.cmds.forEach((c, i) => {
        const ultimo = i === t.cmds.length - 1;
        let buf = "";
        // Cada comando de una tubería corre aparte: un cd o una variable ahí dentro no cambian la terminal.
        const g = { vars: S.vars, cwd: S.cwd, cwdNodo: S.cwdNodo, previo: S.previo };
        S.vars = Object.assign(Object.create(null), g.vars);
        S.aparte++;
        try {
          cod = correrCmd(c, ultimo ? { in: entrada, out: io.out, err: io.err, tty: io.tty } : { in: entrada, out: s => { buf += s; if (buf.length > 2000000) throw new Limite(); }, err: io.err, tty: false }, previas[i]);
        } catch (e) {
          // Un productor que no termina (yes, while true) se corta aquí y lo que ya produjo pasa al siguiente comando.
          if (!(e instanceof Limite) || ultimo) throw e;
          S.vueltas = 0; S.pasos = 0;
        } finally { S.aparte--; S.vars = g.vars; S.cwd = g.cwd; S.cwdNodo = g.cwdNodo; S.previo = g.previo; }
        entrada = buf;
      });
      return cod;
    }
    function correrCmd(c, io, previas) {
      if (c.t === "cmd") return correrSimple(c, io, previas);
      if (c.t === "if") {
        for (const r of c.ramas) if (correrLista(r.cond, io) === 0) return correrLista(r.cuerpo, io);
        return c.sino ? correrLista(c.sino, io) : 0;
      }
      let cod = 0;
      const cuerpo = () => {
        try { cod = correrLista(c.cuerpo, io); } catch (e) { if (e instanceof Corte) return e.tipo === "break"; throw e; }
        return false;
      };
      S.ciclos++;
      try {
        if (c.t === "for") {
          let vals = [];
          if (c.palabras) c.palabras.forEach(p => conLlaves(p).forEach(w => { vals = vals.concat(expandir(w, false, io)); })); else vals = S.pos.slice(1);
          for (const v of vals) { vuelta(); S.vars[c.nombre] = v; if (cuerpo()) break; }
          return cod;
        }
        for (;;) {
          vuelta();
          if ((correrLista(c.cond, io) === 0) === c.hasta) break;
          if (cuerpo()) break;
        }
        return cod;
      } finally { S.ciclos--; }
    }
    // Abre los archivos de las redirecciones (crea o vacía los de salida). Devuelve la lista de
    // cambios por aplicar, o null si alguno no se pudo abrir (y ya escribió el error).
    function prepararRedirs(redirs, io) {
      const cambios = [];
      for (const r of redirs) {
        if (r.dup) { cambios.push({ dup: true }); continue; }
        const destinos = expandir(r.w, false, io);
        if (destinos.length !== 1) { io.err(pref() + ": " + textoDe(r.w) + ": ambiguous redirect\n"); return null; }
        const ruta = destinos[0], x = resolver(ruta);
        const fallo = m => { io.err(pref() + ": " + ruta + ": " + m + "\n"); return null; };
        if (r.modo === "r") {
          if (x.err) return fallo(ERR[x.err]);
          if (x.nodo.t === "d") return fallo(ERR.EISDIR);
          if (!puede(x.nodo, "r")) return fallo(ERR.EACCES);
          cambios.push({ entrada: x.nodo.nulo ? "" : x.nodo.c });
          continue;
        }
        let escribe, nodo = null;
        if (x.nodo && x.nodo.nulo) escribe = () => {};
        else {
          if (x.err && !(x.err === "ENOENT" && x.padre)) return fallo(ERR[x.err]);
          if (x.nodo && x.nodo.t === "d") return fallo(ERR.EISDIR);
          if (x.nodo ? !puede(x.nodo, "w") : !puede(x.padre, "w")) return fallo(ERR.EACCES);
          nodo = x.nodo || nodoNuevo(x.padre, x.nombre, "f", 0o644, quien());
          if (r.modo === "w") { nodo.c = ""; delete nodo.tar; }
          tocar(nodo);
          const n = nodo;
          escribe = s => { if (n.c.length + s.length > 1000000) throw new Limite(); n.c += s; };
        }
        cambios.push({ fd: r.fd, escribe, nodo, ambos: r.ambos });
      }
      return cambios;
    }
    function aplicarRedirs(cambios, io) {
      const o = { in: io.in, out: io.out, err: io.err, tty: io.tty, destino: null };
      cambios.forEach(c => {
        if (c.dup) o.err = o.out;
        else if (c.entrada !== undefined) o.in = c.entrada;
        else {
          if (c.fd === 2) o.err = c.escribe; else { o.out = c.escribe; o.tty = false; o.destino = c.nodo; }
          if (c.ambos) o.err = c.escribe;
        }
      });
      return o;
    }
    function correrSimple(cmd, io, previas) {
      if (S.guion) S.linea = cmd.linea;
      const asig = [];
      let i = 0;
      for (; i < cmd.palabras.length; i++) {
        const w = cmd.palabras[i], p0 = w.p[0];
        const m = p0 && p0.k === "lit" && !p0.q ? /^([A-Za-z_][A-Za-z0-9_]*)=/.exec(p0.v) : null;
        if (!m) break;
        asig.push([m[1], expandir({ p: [{ k: "lit", v: p0.v.slice(m[0].length), q: false }].concat(w.p.slice(1)), c: true }, true, io)]);
      }
      let args = [];
      for (; i < cmd.palabras.length; i++) conLlaves(cmd.palabras[i]).forEach(w => { args = args.concat(expandir(w, false, io)); });
      const cambios = previas === undefined ? prepararRedirs(cmd.redirs, io) : previas;
      if (!cambios) return 1;
      const o = aplicarRedirs(cambios, io);
      if (!args.length) { asig.forEach(a => { S.vars[a[0]] = a[1]; }); return 0; }
      const antes = asig.map(a => [a[0], S.vars[a[0]]]);
      asig.forEach(a => { S.vars[a[0]] = a[1]; });
      try { return despachar(args, o); }
      finally { antes.forEach(a => { if (a[1] === undefined) delete S.vars[a[0]]; else S.vars[a[0]] = a[1]; }); }
    }
    // ¿Hay un programa con ese nombre? (Los comandos internos de bash no cuentan: no son archivos.)
    function estaInstalado(c) {
      if (SOLO_SHELL.has(c) || /^(logout|pip|pip3|vim)$/.test(c)) return false;   // internos de bash, o programas que Ubuntu no trae
      if (PAQUETES[c]) return S.inst.has(c);
      return (Object.prototype.hasOwnProperty.call(CMD, c) && typeof CMD[c] === "function") || !!SIN_RED[c];
    }
    const rutaPrograma = c => (/^(reboot|shutdown|poweroff)$/.test(c) ? "/usr/sbin/" : "/usr/bin/") + c;
    function despachar(args, io) {
      const cod = despachar0(args, io);
      // «hizo» solo cuenta lo que llegó a ejecutarse: 127 es «command not found» y 126, «Permission denied».
      if (cod !== 126 && cod !== 127) S.vistos.add(args[0].indexOf("/") >= 0 ? base(args[0]) : args[0]);
      return cod;
    }
    function despachar0(args, io) {
      const nombre = args[0], a = args.slice(1);
      if (++S.pasos > 20000) throw new Limite();   // un comando que no termina nunca no debe congelar el teléfono
      S.usados.add(nombre.indexOf("/") >= 0 ? base(nombre) : nombre);
      if (nombre.indexOf("/") >= 0) return correrArchivo(nombre, a, io);
      const f = Object.prototype.hasOwnProperty.call(CMD, nombre) ? CMD[nombre] : null;
      const instalado = !PAQUETES[nombre] || S.inst.has(nombre);
      // Un programa ejecutado por su nombre queda "recordado" (hashed), salvo dentro de una tubería o de $( ), que corren aparte.
      if (!S.aparte && !S.guion && estaInstalado(nombre) && !/^(echo|pwd|printf|test|\[|true|false|:|kill)$/.test(nombre)) S.recordados.add(nombre);
      if (instalado && VERSIONES[nombre] && a.indexOf("--version") >= 0) { io.out(VERSIONES[nombre] + "\n"); return 0; }
      if (f && instalado) {
        // echo "usa ls --help" debe escribir ese texto; solo  echo --help  a secas muestra el resumen.
        if (MANUAL[nombre] && a.indexOf("--help") >= 0 && (nombre !== "echo" || a.length === 1)) { io.out(ayuda(nombre)); return 0; }
        if (!MANUAL[nombre] && a[0] === "--help" && !SOLO_SHELL.has(nombre) && ["printf", "test", "[", "true", "false", ":"].indexOf(nombre) < 0) {
          io.err(NOTA("la terminal de práctica no tiene resumen de ayuda para " + nombre + ". En un Linux real, " + nombre + " --help lo muestra (en inglés)."));
          return 0;
        }
        return f(a, io, nombre);
      }
      if (SIN_RED[nombre] && instalado) {
        io.err(NOTA(nombre === "git" ? "git ya está instalado, pero en la terminal de práctica no hay repositorios ni internet. En un Linux real sí funciona."
          : "aquí no hay internet, así que " + nombre + " no puede conectarse. En un Linux real sí funciona."));
        return 1;
      }
      if (nombre === "who") { io.err(NOTA("who sí existe en Linux (dice quién tiene una sesión abierta), pero no está en la terminal de práctica. Tu nombre de usuario se pide todo junto: whoami")); return 1; }
      if (INTERNOS.has(nombre) || AUSENTES.has(nombre)) { io.err(NOTA(nombre + (INTERNOS.has(nombre) ? " es un comando interno de bash" : " existe en un Linux real") + ", pero no está en la terminal de práctica.")); return 1; }
      if (S.interactivo && !S.guion && PAQUETES[nombre]) io.err("Command '" + nombre + "' not found, but can be installed with:\nsudo apt install " + nombre + "\n");
      else if (S.interactivo && !S.guion && nombre === "python") io.err("Command 'python' not found, did you mean:\n  command 'python3' from deb python3\n  command 'python' from deb python-is-python3\n");
      else io.err(pref() + ": " + nombre + ": command not found\n");
      return 127;
    }
    function correrArchivo(ruta, a, io) {
      const x = resolver(ruta);
      const fallo = (m, c) => { io.err(pref() + ": " + ruta + ": " + m + "\n"); return c; };
      if (x.err) return fallo(ERR[x.err], x.err === "EACCES" ? 126 : 127);
      if (x.nodo.t === "d") return fallo(ERR.EISDIR, 126);
      if (!puede(x.nodo, "x")) return fallo(ERR.EACCES, 126);
      if (!puede(x.nodo, "r")) { io.err((/^#!\s*(\S+)/.exec(x.nodo.c) || [0, pref()])[1] + ": " + ruta + ": " + ERR.EACCES + "\n"); return 126; }
      if (/^#!.*python/.test(x.nodo.c)) return python(x.nodo.c, io);
      return correrGuion(x.nodo.c, ruta, a, io, false);
    }
    function correrGuion(texto, nombre, a, io, fuente) {
      let arbol;
      try { arbol = analizar(texto); }
      catch (e) {
        if (e instanceof NoSoportado) { io.err(NOTA(nombre + " usa " + e.que + ", que la terminal de práctica no entiende. En un Linux real sí funciona.")); return 2; }
        if (!(e instanceof ErrorSintaxis)) throw e;
        io.err(nombre + ": " + e.message + "\n");
        return 2;
      }
      if (++S.prof > 20) { S.prof--; io.err(NOTA("demasiados scripts llamándose entre sí")); return 1; }
      const g = { vars: S.vars, pos: S.pos, guion: S.guion, linea: S.linea, cwd: S.cwd, cwdNodo: S.cwdNodo, previo: S.previo, ciclos: S.ciclos };
      if (!fuente) S.ciclos = 0;
      if (!fuente) {
        S.vars = Object.create(null);
        S.exp.forEach(k => { if (g.vars[k] !== undefined) S.vars[k] = g.vars[k]; });
        S.guion = { nombre };
      }
      S.pos = [nombre].concat(a);
      let cod = 0;
      try { cod = correrLista(arbol, io); }
      catch (e) { if (e instanceof Salida) cod = e.codigo; else throw e; }
      finally {
        S.prof--;
        S.pos = g.pos;
        S.ciclos = g.ciclos;
        if (!fuente) { S.vars = g.vars; S.guion = g.guion; S.linea = g.linea; S.cwd = g.cwd; S.cwdNodo = g.cwdNodo; S.previo = g.previo; }
      }
      return cod;
    }
    // Un Python mínimo: solo print() con textos o números. Para lo demás está el curso de Python.
    function python(texto, io) {
      const lit = "(?:\"((?:[^\"\\\\]|\\\\.)*)\"|'((?:[^'\\\\]|\\\\.)*)'|(-?\\d+(?:\\.\\d+)?))";
      const reArg = new RegExp("^\\s*" + lit + "\\s*(?:,|$)");
      const lineas = texto.split("\n");
      for (let i = 0; i < lineas.length; i++) {
        const l = lineas[i].trim();
        if (l === "" || l[0] === "#") continue;
        const m = /^print\((.*)\)$/.exec(l);
        if (!m) { io.err(NOTA("este Python de práctica solo entiende print() con texto (renglón " + (i + 1) + "). Los programas completos se practican en el curso de Python.")); return 1; }
        let resto = m[1], partes = [], bien = true;
        while (resto.trim() !== "") {
          const x = reArg.exec(resto);
          if (!x) { bien = false; break; }
          partes.push(x[3] !== undefined ? x[3] : (x[1] !== undefined ? x[1] : x[2]).replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\(["'\\])/g, "$1"));
          resto = resto.slice(x[0].length);
        }
        if (!bien) { io.err(NOTA("este Python de práctica solo entiende print() con texto (renglón " + (i + 1) + "). Los programas completos se practican en el curso de Python.")); return 1; }
        io.out(partes.join(" ") + "\n");
      }
      return 0;
    }

    /* ----- ayudas para los comandos ----- */
    // Separa opciones de argumentos como lo hacen las herramientas GNU (las opciones pueden ir en cualquier lugar).
    function opciones(nombre, args, cortas, largas, io, conValor, uso) {
      const o = {}, r = [];
      let fin = false;
      for (let i = 0; i < args.length; i++) {
        const x = args[i];
        if (fin || x === "-" || x[0] !== "-") { r.push(x); continue; }
        if (x === "--") { fin = true; continue; }
        if (x.slice(0, 2) === "--") {
          if ((nombre === "ls" || nombre === "grep") && /^--colou?r(=(auto|always|never))?$/.test(x)) continue;   // aquí ya salen con color
          const c = largas && Object.prototype.hasOwnProperty.call(largas, x.slice(2)) ? largas[x.slice(2)] : null;
          if (!c) {
            const sola = x.replace(/=.*$/, "");
            io.err((" " + (LARGAS_REALES[nombre] || "") + " ").indexOf(" " + sola.slice(2) + " ") >= 0 ? sinOpcion(nombre, sola) : nombre + ": unrecognized option '" + x + "'\n" + INTENTA(nombre));
            return { mal: true };
          }
          o[c] = true;
          continue;
        }
        for (let j = 1; j < x.length; j++) {
          const c = x[j];
          if (cortas.indexOf(c) < 0) {
            io.err((REALES[nombre] || "").indexOf(c) >= 0 ? sinOpcion(nombre, "-" + c) : nombre + ": invalid option -- '" + c + "'\n" + (uso || "") + INTENTA(nombre));
            return { mal: true };
          }
          if (conValor && conValor.indexOf(c) >= 0) {
            const v = j + 1 < x.length ? x.slice(j + 1) : args[++i];
            if (v === undefined) { io.err(nombre + ": option requires an argument -- '" + c + "'\n" + INTENTA(nombre)); return { mal: true }; }
            o[c] = v;
            break;
          }
          o[c] = true;
        }
      }
      return { o, r };
    }
    // Lee un archivo para un comando. Devuelve el texto, o null después de escribir el error.
    function leer(ruta, io, formato) {
      if (ruta === "-") return io.in || "";
      const x = resolver(ruta);
      const e = x.err || (x.nodo.t === "d" ? "EISDIR" : !puede(x.nodo, "r") ? "EACCES" : null);
      if (e) { io.err(formato(ERR[e], e)); return null; }
      return x.nodo.nulo ? "" : x.nodo.c;
    }
    // Un filtro sin archivo ni tubería se quedaría esperando el teclado.
    function esperaTeclado(nombre, io) {
      if (io.in !== null) return false;
      io.err(NOTA(nombre + " sin archivo se queda esperando lo que escribas. En una terminal real se sale con Ctrl+D o Ctrl+C."));
      return true;
    }
    function borrarNodo(x) { x.padre.h.delete(x.nombre); tocar(x.padre); }
    const noDisponible = (nombre, que) => (a, io) => { io.err(NOTA(nombre + " no está en la terminal de práctica. " + que)); return 1; };

    function modoTexto(n) {
      const b = "rwxrwxrwx".split("").map((c, i) => ((n.m >> (8 - i)) & 1 ? c : "-"));
      if (n.m & 0o1000) b[8] = b[8] === "x" ? "t" : "T";
      return (n.t === "d" ? "d" : "-") + b.join("");
    }
    function fechaLs(ms) {
      const d = new Date(ms), a = ahora();
      const reciente = ms > a - 15778476000 && ms <= a + 3600000;
      const hm = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
      return MESES[d.getMonth()] + " " + String(d.getDate()).padStart(2, " ") + " " + (reciente ? hm : " " + d.getFullYear());
    }
    // Cómo muestra ls un nombre en la terminal: entre comillas si tiene espacios u otros caracteres especiales.
    function nombreLs(nombre) {
      if (nombre.indexOf("'") >= 0 && !/["$`\\!]/.test(nombre)) return '"' + nombre + '"';
      if (/[ !"$&'()*;<=>?\[\\^`|]/.test(nombre) || /^[#~]/.test(nombre) || nombre === "{" || nombre === "}") return q1(nombre);
      return nombre;
    }
    const colorear = (texto, n) => (!S.color ? texto : n.t === "d" ? C1 + "d" + texto + C0 : (n.m & 0o111) ? C1 + "x" + texto + C0 : texto);
    // Reparte los nombres en columnas con el mismo cálculo que usa GNU ls.
    function enColumnas(vis, pint) {
      const n = vis.length, ancho = S.columnas;
      if (!n) return "";
      const maxCols = Math.max(1, Math.min(Math.floor(ancho / 3), n));
      const info = [];
      for (let i = 0; i < maxCols; i++) info.push({ ok: true, largo: (i + 1) * 3, col: new Array(i + 1).fill(3) });
      vis.forEach((v, f) => {
        for (let i = 0; i < maxCols; i++) {
          const ci = info[i];
          if (!ci.ok) continue;
          const idx = Math.floor(f / Math.floor((n + i) / (i + 1))), real = v.length + (idx === i ? 0 : 2);
          if (ci.col[idx] < real) { ci.largo += real - ci.col[idx]; ci.col[idx] = real; ci.ok = ci.largo < ancho; }
        }
      });
      let cols = maxCols;
      while (cols > 1 && !info[cols - 1].ok) cols--;
      const anchos = info[cols - 1].col, filas = Math.floor(n / cols) + (n % cols ? 1 : 0);
      let s = "";
      for (let fila = 0; fila < filas; fila++) {
        let linea = "";
        for (let c = 0, f = fila; ; c++) {
          linea += pint[f];
          if (f + filas >= n) break;
          linea += " ".repeat(anchos[c] - vis[f].length);
          f += filas;
        }
        s += linea + "\n";
      }
      return s;
    }

    /* ----- comandos ----- */
    const CMD = {
      pwd(a, io) { io.out(S.cwd + "\n"); return 0; },
      cd(a, io) {
        if (a.length > 1) { io.err(pref() + ": cd: too many arguments\n"); return 1; }
        let destino = a.length ? a[0] : valorVar("HOME");
        if (a.length && destino === "") return 0;   // cd "" se queda donde está, sin quejarse
        const guion = destino === "-";
        if (guion) { if (!S.previo) { io.err(pref() + ": cd: OLDPWD not set\n"); return 1; } destino = S.previo; }
        // bash resuelve los .. sobre el texto de la ruta actual: por eso deja salir de una carpeta a la que se le quitó la x.
        if (/^\.\.(\/|$)/.test(destino) && !puede(S.cwdNodo, "x")) {
          let arriba = S.cwd;
          while (/^\.\.(\/|$)/.test(destino)) { arriba = arriba.replace(/\/[^\/]*$/, "") || "/"; destino = destino.replace(/^\.\.\/*/, ""); }
          destino = destino ? unir(arriba, destino) : arriba;
        }
        const x = resolver(destino);
        const e = x.err || (x.nodo.t !== "d" ? "ENOTDIR" : !puede(x.nodo, "x") ? "EACCES" : null);
        if (e) { io.err(pref() + ": cd: " + destino + ": " + ERR[e] + "\n"); return 1; }
        S.previo = S.cwd; S.cwdNodo = x.nodo; S.cwd = rutaDe(x.nodo);
        if (guion) io.out(S.cwd + "\n");
        return 0;
      },
      ls(a, io) {
        const p = opciones("ls", a, "aAlh1RdrtSFpC", { all: "a", "almost-all": "A", recursive: "R", reverse: "r", "human-readable": "h", directory: "d" }, io);
        if (p.mal) return 2;
        const o = p.o, ops = p.r.length ? p.r : ["."];
        let cod = 0;
        const sueltos = [], carpetas = [];
        ops.forEach(nom => {
          const x = resolver(nom);
          if (x.err) { io.err("ls: cannot access " + q1(nom) + ": " + ERR[x.err] + "\n"); cod = 2; return; }
          (x.nodo.t === "d" && !o.d ? carpetas : sueltos).push({ nombre: nom, nodo: x.nodo });
        });
        const ordenar = ents => {
          ents.sort((x, y) => (o.t ? y.nodo.sec - x.nodo.sec : o.S ? tam(y.nodo) - tam(x.nodo) : 0) || cmp(x.nombre, y.nombre));
          if (o.r) ents.reverse();
          return ents;
        };
        const formato = (ents, esCarpeta) => {
          let vis = ents.map(e => (io.tty ? nombreLs(e.nombre) : e.nombre));
          if (io.tty && (o.l || !o["1"]) && vis.some((v, i) => v !== ents[i].nombre)) vis = vis.map((v, i) => (v !== ents[i].nombre ? v : " " + v));
          if (o.F || o.p) vis = vis.map((v, i) => v + (ents[i].nodo.t === "d" ? "/" : o.F && (ents[i].nodo.m & 0o111) ? "*" : ""));
          const pint = vis.map((v, i) => (io.tty ? colorear(v, ents[i].nodo) : v));
          if (o.l) {
            const filas = ents.map((e, i) => {
              const n = e.nodo;
              return [modoTexto(n), String(n.t === "d" ? 2 + [...n.h.values()].filter(h => h.t === "d").length : 1), n.u, n.g, o.h ? humano(tam(n)) : String(tam(n)), fechaLs(n.mt), pint[i]];
            });
            const an = [1, 2, 3, 4].map(c => filas.reduce((m, f) => Math.max(m, f[c].length), 0));
            const total = ents.reduce((s, e) => s + bloques(e.nodo), 0);
            return (esCarpeta ? "total " + (o.h ? humano(total * 1024) : total) + "\n" : "") +
              filas.map(f => f[0] + " " + f[1].padStart(an[0]) + " " + f[2].padEnd(an[1]) + " " + f[3].padEnd(an[2]) + " " + f[4].padStart(an[3]) + " " + f[5] + " " + f[6] + "\n").join("");
          }
          if (o["1"] || !io.tty) return pint.map(v => v + "\n").join("");
          return enColumnas(vis, pint);
        };
        const partes = [];
        if (sueltos.length) partes.push(formato(ordenar(sueltos), false));
        const conTitulo = ops.length > 1 || !!o.R;
        const listar = (nombre, nodo, primero) => {
          if (!puede(nodo, "r")) { io.err("ls: cannot open directory " + q1(nombre) + ": Permission denied\n"); cod = Math.max(cod, primero ? 2 : 1); return; }
          const ents = [...nodo.h.values()].filter(h => o.a || o.A || h.n[0] !== ".").map(h => ({ nombre: h.n, nodo: h }));
          if (o.a) ents.push({ nombre: ".", nodo }, { nombre: "..", nodo: nodo.padre || nodo });
          ordenar(ents);
          const titulo = conTitulo ? (io.tty ? nombreLs(nombre) : nombre) + ":\n" : "";
          if (o.l && !puede(nodo, "x")) {
            // Carpeta que deja ver los nombres (r) pero no entrar (x): ls no puede consultar los detalles de nada.
            ents.forEach(e => io.err("ls: cannot access " + q1(unir(nombre, e.nombre)) + ": Permission denied\n"));
            cod = Math.max(cod, 1);
            partes.push(titulo + "total 0\n" + ents.map(e => (e.nodo.t === "d" ? "d" : "-") + "????????? ? ? ? ?            ? " + e.nombre + "\n").join(""));
            return;
          }
          partes.push(titulo + formato(ents, true));
          if (o.R) ents.forEach(e => { if (e.nodo.t === "d" && e.nombre !== "." && e.nombre !== "..") listar(unir(nombre, e.nombre), e.nodo, false); });
        };
        carpetas.sort((x, y) => cmp(x.nombre, y.nombre));
        if (o.r) carpetas.reverse();
        carpetas.forEach(c => listar(c.nombre, c.nodo, true));
        io.out(partes.join("\n"));
        return cod;
      },
      mkdir(a, io) {
        const p = opciones("mkdir", a, "pv", { parents: "p" }, io);
        if (p.mal) return 1;
        if (!p.r.length) { io.err("mkdir: missing operand\n" + INTENTA("mkdir")); return 1; }
        let cod = 0;
        p.r.forEach(ruta => {
          const fallo = m => { io.err("mkdir: cannot create directory " + q2(ruta) + ": " + m + "\n"); cod = 1; };
          if (p.o.p) {
            let n = ruta[0] === "/" ? S.raiz : S.cwdNodo;
            if (!colgada(n)) return fallo(ERR.ENOENT);
            const tramos = ruta.split("/").filter(Boolean);
            for (let k = 0; k < tramos.length; k++) {
              const tramo = tramos[k];
              if (tramo === ".") continue;
              if (tramo === "..") { n = n.padre || n; continue; }
              let h = n.h.get(tramo);
              if (!h) {
                if (!puede(n, "w") || !puede(n, "x")) return fallo(ERR.EACCES);
                h = nodoNuevo(n, tramo, "d", 0o755, quien());
                if (p.o.v) io.out("mkdir: created directory " + q1((ruta[0] === "/" ? "/" : "") + tramos.slice(0, k + 1).join("/")) + "\n");
              }
              else if (h.t !== "d") {
                if (k === tramos.length - 1) return fallo("File exists");
                io.err("mkdir: cannot create directory " + q2((ruta[0] === "/" ? "/" : "") + tramos.slice(0, k + 1).join("/")) + ": " + ERR.ENOTDIR + "\n");
                cod = 1;
                return;
              }
              n = h;
            }
            return;
          }
          const x = resolver(ruta);
          if (x.nodo) return fallo("File exists");
          if (!x.padre) return fallo(ERR[x.err]);
          if (!puede(x.padre, "w")) return fallo(ERR.EACCES);
          nodoNuevo(x.padre, x.nombre, "d", 0o755, quien());
          if (p.o.v) io.out("mkdir: created directory " + q1(ruta) + "\n");
        });
        return cod;
      },
      touch(a, io) {
        const p = opciones("touch", a, "acm", {}, io);
        if (p.mal) return 1;
        if (!p.r.length) { io.err("touch: missing file operand\n" + INTENTA("touch")); return 1; }
        let cod = 0;
        p.r.forEach(ruta => {
          const x = resolver(ruta);
          const fallo = m => { io.err("touch: cannot touch " + q1(ruta) + ": " + m + "\n"); cod = 1; };
          if (x.nodo) { if (!puede(x.nodo, "w") && x.nodo.u !== quien()) return fallo(ERR.EACCES); tocar(x.nodo); return; }
          if (!x.padre) return fallo(ERR[x.err]);
          if (p.o.c) return;   // -c: si no existe, no lo crea
          if (/\/$/.test(ruta)) { io.err("touch: setting times of " + q1(ruta) + ": " + ERR.ENOENT + "\n"); cod = 1; return; }
          if (!puede(x.padre, "w")) return fallo(ERR.EACCES);
          nodoNuevo(x.padre, x.nombre, "f", 0o644, quien());
        });
        return cod;
      },
      cp(a, io) { return copiarOMover("cp", a, io); },
      mv(a, io) { return copiarOMover("mv", a, io); },
      rm(a, io) {
        const p = opciones("rm", a, "rRfiv", { recursive: "r", force: "f", "no-preserve-root": "N" }, io);
        if (p.mal) return 1;
        const o = p.o, rec = o.r || o.R;
        if (!p.r.length) { if (o.f) return 0; io.err("rm: missing operand\n" + INTENTA("rm")); return 1; }
        if (o.i && !o.f) { io.err(NOTA("rm -i pregunta antes de borrar cada cosa y aquí no se puede contestar, así que no se borró nada.")); return 1; }
        let cod = 0;
        const fallo = (texto, m) => { io.err("rm: cannot remove " + q1(texto) + ": " + m + "\n"); cod = 1; };
        // Borra de adentro hacia afuera, como rm: lo que no se puede quitar se queda en su lugar y se avisa.
        const quitar = (nodo, padre, texto) => {
          if (nodo.t === "d" && nodo.h.size) {
            if (!puede(nodo, "r") || !puede(nodo, "x")) { fallo(texto, ERR.EACCES); return false; }
            let vacia = true;
            [...nodo.h.values()].sort((u, v) => comparador("C")(u.n, v.n)).forEach(h => { if (!quitar(h, nodo, unir(texto, h.n))) vacia = false; });
            if (!vacia) return false;
          }
          if (!puede(padre, "w") || !puede(padre, "x")) { fallo(texto, ERR.EACCES); return false; }
          padre.h.delete(nodo.n);
          tocar(padre);
          if (o.v) io.out((nodo.t === "d" ? "removed directory " : "removed ") + q1(texto) + "\n");
          return true;
        };
        p.r.forEach(ruta => {
          if (rec && /(^|\/)\.\.?\/*$/.test(ruta)) { io.err("rm: refusing to remove '.' or '..' directory: skipping " + q1(ruta) + "\n"); cod = 1; return; }
          const x = resolver(ruta);
          if (x.err) { if (!(o.f && x.err === "ENOENT")) fallo(ruta, ERR[x.err]); return; }
          if (x.nodo.t === "d" && !rec) return fallo(ruta, ERR.EISDIR);
          if (x.nodo === S.raiz) {
            io.err(o.N ? NOTA("la terminal de práctica no borra la raíz completa. En un Linux real, sudo rm -rf --no-preserve-root / destruye el sistema entero: no lo ejecutes nunca.")
              : "rm: it is dangerous to operate recursively on '/'\nrm: use --no-preserve-root to override this failsafe\n");
            cod = 1;
            return;
          }
          if (S.interactivo && !S.guion && !o.f && x.nodo.t !== "d" && !puede(x.nodo, "w")) {
            io.err(NOTA("rm preguntaría antes de borrar " + ruta + " porque está protegido contra escritura, y aquí no se puede contestar. Si de verdad quieres borrarlo: rm -f " + ruta));
            cod = 1;
            return;
          }
          quitar(x.nodo, x.padre, ruta.length > 1 ? ruta.replace(/\/+$/, "") : ruta);
        });
        return cod;
      },
      rmdir(a, io) {
        const p = opciones("rmdir", a, "pv", { parents: "p" }, io);
        if (p.mal) return 1;
        if (!p.r.length) { io.err("rmdir: missing operand\n" + INTENTA("rmdir")); return 1; }
        let cod = 0;
        p.r.forEach(dada => {
          // Con -p, después de a/b/c sigue con a/b y con a.
          for (let ruta = dada, primera = true; ; primera = false) {
            const x = resolver(ruta);
            const e = x.err ? ERR[x.err] : x.nodo.t !== "d" ? ERR.ENOTDIR : /(^|\/)\.\/*$/.test(ruta) ? "Invalid argument" : x.nodo.h.size ? "Directory not empty" : !puede(x.padre, "w") ? ERR.EACCES : null;
            if (e) { io.err("rmdir: failed to remove " + (primera ? "" : "directory ") + q1(ruta) + ": " + e + "\n"); cod = 1; return; }
            if (p.o.v) io.out("rmdir: removing directory, " + q1(ruta) + "\n");
            borrarNodo(x);
            const sin = ruta.replace(/\/+$/, ""), corte = sin.lastIndexOf("/");
            if (!p.o.p || corte <= 0) return;
            ruta = sin.slice(0, corte);
          }
        });
        return cod;
      },
      cat(a, io) {
        const p = opciones("cat", a, "n", { number: "n" }, io);
        if (p.mal) return 1;
        if (!p.r.length) { if (esperaTeclado("cat", io)) return 0; p.r.push("-"); }
        let cod = 0, num = 0;
        p.r.forEach(f => {
          const t = leer(f, io, m => "cat: " + f + ": " + m + "\n");
          if (t === null) { cod = 1; return; }
          if (io.destino && f !== "-" && resolver(f).nodo === io.destino && t !== "") { io.err("cat: " + f + ": input file is output file\n"); cod = 1; return; }
          io.out(p.o.n ? renglones(t).map(l => String(++num).padStart(6) + "\t" + l + "\n").join("") : t);
        });
        return cod;
      },
      head(a, io) { return puntas("head", a, io); },
      tail(a, io) { return puntas("tail", a, io); },
      less(a, io) { return paginar("less", a, io); },
      more(a, io) { return paginar("more", a, io); },
      wc(a, io) {
        const p = opciones("wc", a, "lwcmL", { lines: "l", words: "w", bytes: "c", chars: "m", "max-line-length": "L" }, io);
        if (p.mal) return 1;
        const o = p.o, todo = !(o.l || o.w || o.c || o.m || o.L);
        if (!p.r.length && esperaTeclado("wc", io)) return 0;
        const entradas = p.r.length ? p.r : [null];
        const cuantos = todo ? 3 : (o.l ? 1 : 0) + (o.w ? 1 : 0) + (o.m ? 1 : 0) + (o.c ? 1 : 0) + (o.L ? 1 : 0);
        // El ancho de las columnas sale del tamaño total de los archivos, antes de leerlos.
        let suma = 0, minimo = p.r.length ? 1 : 7;
        p.r.forEach(f => { const x = f === "-" ? null : resolver(f); if (f === "-" || (x.nodo && x.nodo.t === "d")) minimo = 7; else if (x.nodo) suma += tam(x.nodo); });
        const ancho = entradas.length === 1 && cuantos === 1 ? 1 : Math.max(String(suma).length, minimo);
        // Cada fila es [renglones, palabras, letras, bytes, renglón más largo, nombre]; wc las imprime siempre en ese orden.
        const fila = f => {
          const cols = [];
          if (todo || o.l) cols.push(f[0]);
          if (todo || o.w) cols.push(f[1]);
          if (o.m) cols.push(f[2]);
          if (todo || o.c) cols.push(f[3]);
          if (o.L) cols.push(f[4]);
          io.out(cols.map(c => String(c).padStart(ancho)).join(" ") + (f[5] === null ? "" : " " + f[5]) + "\n");
        };
        // «año» son 3 letras y 4 bytes: la ñ ocupa dos.
        const letras = t => { let n = 0; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); if (c < 0xDC00 || c > 0xDFFF) n++; } return n; };
        let cod = 0;
        const tot = [0, 0, 0, 0, 0];
        entradas.forEach(f => {
          const t = f === null ? (io.in || "") : leer(f, io, m => "wc: " + f + ": " + m + "\n");
          if (t === null) { cod = 1; const x = resolver(f); if (x.nodo && x.nodo.t === "d") fila([0, 0, 0, 0, 0, f]); return; }
          const v = [(t.match(/\n/g) || []).length, (t.match(/\S+/g) || []).length, letras(t), bytes(t), renglones(t).reduce((m, l) => Math.max(m, letras(l)), 0)];
          v.forEach((x, i) => { tot[i] = i === 4 ? Math.max(tot[i], x) : tot[i] + x; });
          fila(v.concat(f));
        });
        if (entradas.length > 1) fila(tot.concat("total"));
        return cod;
      },
      sort(a, io) {
        const p = opciones("sort", a, "nrufb", { reverse: "r", unique: "u", "numeric-sort": "n", "ignore-case": "f" }, io);
        if (p.mal) return 2;
        const o = p.o;
        if (!p.r.length && esperaTeclado("sort", io)) return 0;
        let lineas = [], cod = 0;
        (p.r.length ? p.r : ["-"]).forEach(f => {
          const t = leer(f, io, m => "sort: cannot read: " + f + ": " + m + "\n");
          if (t === null) cod = 2; else lineas = lineas.concat(renglones(t));
        });
        if (cod) return cod;
        const num = s => { const m = /^\s*-?\d+(?:\.\d+)?/.exec(s); return m ? parseFloat(m[0]) : 0; };
        const clave = (x, y) => (o.n ? num(x) - num(y) : o.f ? cmp(x.toUpperCase(), y.toUpperCase()) : cmp(x, y));
        const signo = o.r ? -1 : 1;
        lineas.sort((x, y) => signo * (clave(x, y) || (o.u ? 0 : (o.n || o.f) ? cmp(x, y) : 0)));
        if (o.u) lineas = lineas.filter((l, i) => i === 0 || clave(l, lineas[i - 1]) !== 0);
        io.out(lineas.map(l => l + "\n").join(""));
        return 0;
      },
      uniq(a, io) {
        const p = opciones("uniq", a, "cdui", { count: "c", repeated: "d", unique: "u", "ignore-case": "i" }, io);
        if (p.mal) return 1;
        const o = p.o;
        if (!p.r.length && esperaTeclado("uniq", io)) return 0;
        const t = leer(p.r.length ? p.r[0] : "-", io, m => "uniq: " + p.r[0] + ": " + m + "\n");
        if (t === null) return 1;
        const grupos = [];
        renglones(t).forEach(l => {
          const g = grupos[grupos.length - 1];
          if (g && (o.i ? g.l.toLowerCase() === l.toLowerCase() : g.l === l)) g.n++; else grupos.push({ l, n: 1 });
        });
        io.out(grupos.filter(g => (o.d ? g.n > 1 : o.u ? g.n === 1 : true)).map(g => (o.c ? String(g.n).padStart(7) + " " : "") + g.l + "\n").join(""));
        return 0;
      },
      grep(a, io) {
        const p = opciones("grep", a, "invcrRlwEFqhHs", { "ignore-case": "i", "line-number": "n", "invert-match": "v", count: "c", recursive: "r", "files-with-matches": "l", "word-regexp": "w", "extended-regexp": "E", "fixed-strings": "F" }, io, null, "Usage: grep [OPTION]... PATTERNS [FILE]...\n");
        if (p.mal) return 2;
        const o = p.o, rec = o.r || o.R;
        if (!p.r.length) { io.err("Usage: grep [OPTION]... PATTERNS [FILE]...\n" + INTENTA("grep")); return 2; }
        const patron = p.r[0];
        let ops = p.r.slice(1);
        let re;
        try { re = reDeGrep(patron, o); }
        catch (e) { io.err(e instanceof NoSoportado ? notaDe(e) : "grep: " + (e instanceof ErrorBash ? e.mensaje : "Invalid regular expression") + "\n"); return 2; }
        re.avisos.forEach(x => io.err("grep: warning: " + x + "\n"));
        if (!ops.length && !rec && esperaTeclado("grep", io)) return 0;
        const implicito = !ops.length && rec;
        if (!ops.length) ops = [rec ? "." : "-"];
        let cod = 1, falla = false;
        const archivos = [];
        const juntar = (nombre, nodo) => {
          if (nodo.t === "d") { [...nodo.h.keys()].sort(comparador("C")).forEach(h => juntar(implicito && nombre === "." ? h : unir(nombre, h), nodo.h.get(h))); return; }
          archivos.push({ nombre, texto: puede(nodo, "r") ? (nodo.nulo ? "" : nodo.c) : null });
        };
        ops.forEach(f => {
          if (f === "-") { archivos.push({ nombre: "(standard input)", texto: io.in || "" }); return; }
          const x = resolver(f);
          if (x.err) { if (!o.s) archivos.push({ aviso: "grep: " + f + ": " + ERR[x.err] + "\n" }); falla = true; return; }
          if (x.nodo.t === "d" && !rec) { archivos.push({ aviso: "grep: " + f + ": Is a directory\n" }); falla = true; return; }
          juntar(f, x.nodo);
        });
        // Con más de un archivo pedido (aunque alguno no exista), cada renglón lleva delante el nombre de su archivo.
        const conNombre = !o.h && (o.H || ops.length > 1 || (rec && ops.some(f => { const x = resolver(f); return x.nodo && x.nodo.t === "d"; })));
        archivos.forEach(f => {
          if (f.aviso) { io.err(f.aviso); return; }
          if (f.texto === null) { io.err("grep: " + f.nombre + ": Permission denied\n"); falla = true; return; }
          let n = 0;
          const pre = conNombre ? f.nombre + ":" : "";
          renglones(f.texto).forEach((l, i) => {
            if (re.test(l) === !!o.v) return;
            n++;
            if (!o.c && !o.l && !o.q) io.out(pre + (o.n ? (i + 1) + ":" : "") + l + "\n");
          });
          if (n) cod = 0;
          if (o.c && !o.q) io.out(pre + n + "\n");
          else if (o.l && n && !o.q) io.out(f.nombre + "\n");
        });
        return falla ? 2 : cod;
      },
      find(a, io) {
        const rutas = [];
        let i = 0;
        while (i < a.length && a[i][0] !== "-" && !FIND_REALES.has(a[i])) rutas.push(a[i++]);
        if (!rutas.length) rutas.push(".");
        const pruebas = [];
        let maxProf = Infinity;
        for (; i < a.length; i++) {
          const x = a[i];
          if (x === "-name" || x === "-iname") {
            const v = a[++i];
            if (v === undefined) { io.err("find: missing argument to `" + x + "'\n"); return 1; }
            if (a[i + 1] !== undefined && a[i + 1][0] !== "-") {
              io.err("find: paths must precede expression: `" + a[i + 1] + "'\nfind: possible unquoted pattern after predicate `" + x + "'?\n");
              return 1;
            }
            const re = new RegExp(reDeTramo(marcar(v)).source, x === "-iname" ? "i" : "");
            pruebas.push(e => re.test(e.base));
          } else if (x === "-type") {
            const v = a[++i];
            if (v === undefined || !/^[fdlbcps]$/.test(v)) { io.err(v === undefined ? "find: missing argument to `-type'\n" : "find: Unknown argument to -type: " + v + "\n"); return 1; }
            pruebas.push(e => e.nodo.t === v);   // aquí solo hay archivos (f) y carpetas (d): con l, b, c, p o s no sale nada
          } else if (x === "-maxdepth") {
            const v = a[++i];
            if (v === undefined) { io.err("find: missing argument to `-maxdepth'\n"); return 1; }
            if (!/^\d+$/.test(v)) { io.err("find: Expected a positive decimal integer argument to -maxdepth, but got " + q2(v) + "\n"); return 1; }
            maxProf = +v;
          }
          else if (x === "-print") { /* es lo que ya hace */ }
          else if (FIND_REALES.has(x)) { io.err(NOTA("find " + x + " existe en un Linux real, pero aquí find solo tiene -name, -iname, -type y -maxdepth.")); return 1; }
          else if (x[0] !== "-") { io.err("find: paths must precede expression: `" + x + "'\n"); return 1; }
          else { io.err("find: unknown predicate `" + x + "'\n"); return 1; }
        }
        let cod = 0;
        const andar = (ruta, nodo, prof) => {
          const e = { base: ruta === "/" ? "/" : base(ruta), nodo };
          if (pruebas.every(f => f(e))) io.out(ruta + "\n");
          if (nodo.t !== "d" || prof >= maxProf) return;
          if (!puede(nodo, "r") || !puede(nodo, "x")) { io.err("find: " + q2(ruta) + ": Permission denied\n"); cod = 1; return; }
          [...nodo.h.keys()].sort(comparador("C")).forEach(h => andar(unir(ruta, h), nodo.h.get(h), prof + 1));
        };
        rutas.forEach(r => {
          const x = resolver(r);
          if (x.err) { io.err("find: " + q2(r) + ": " + ERR[x.err] + "\n"); cod = 1; return; }
          andar(r, x.nodo, 0);
        });
        return cod;
      },
      echo(a, io) {
        let n = false, e = false;
        while (a.length && /^-[neE]+$/.test(a[0])) { if (a[0].indexOf("n") >= 0) n = true; if (a[0].indexOf("e") >= 0) e = true; a = a.slice(1); }
        let t = a.join(" ");
        if (e) t = t.replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\\\/g, "\\");
        io.out(t + (n ? "" : "\n"));
        return 0;
      },
      printf(a, io) {
        if (!a.length) { io.err(pref() + ": printf: usage: printf [-v var] format [arguments]\n"); return 2; }
        let k = 1, s = "";
        const formato = a[0].replace(/\\n/g, "\n").replace(/\\t/g, "\t");
        // Como en bash: si sobran argumentos, el formato se vuelve a usar con los que quedan.
        do {
          const antes = k;
          s += formato.replace(/%[sd]/g, () => (a[k] === undefined ? "" : a[k++])).replace(/%%/g, "%");
          if (k === antes) break;
        } while (k < a.length && s.length < 100000);
        io.out(s);
        return 0;
      },
      whoami(a, io) {
        if (a.length) { io.err("whoami: extra operand " + q2(a[0]) + "\n" + INTENTA("whoami")); return 1; }
        io.out(quien() + "\n");
        return 0;
      },
      hostname(a, io) { io.out(EQUIPO + "\n"); return 0; },
      id(a, io) {
        const p = opciones("id", a, "ugGn", { user: "u", group: "g", groups: "G", name: "n" }, io);
        if (p.mal) return 1;
        const cuenta = p.r[0] || (S.root ? "root" : USUARIO);
        if (cuenta !== "root" && cuenta !== USUARIO) { io.err("id: \u2018" + cuenta + "\u2019: no such user\n"); return 1; }
        const r = cuenta === "root";
        if (p.o.u || p.o.g) io.out((p.o.n ? cuenta : r ? "0" : "1000") + "\n");
        else if (p.o.G) io.out((p.o.n ? (r ? "root" : "ana sudo") : (r ? "0" : "1000 27")) + "\n");
        else if (p.o.n) { io.err("id: cannot print only names or real IDs in default format\n"); return 1; }
        else io.out(r ? "uid=0(root) gid=0(root) groups=0(root)\n" : "uid=1000(ana) gid=1000(ana) groups=1000(ana),27(sudo)\n");
        return 0;
      },
      groups(a, io) {
        const u = a.length ? a[0] : quien();
        if (u !== USUARIO && u !== "root") { io.err("groups: \u2018" + u + "\u2019: no such user\n"); return 1; }
        io.out((a.length ? u + " : " : "") + (u === "root" ? "root" : USUARIO + " sudo") + "\n");
        return 0;
      },
      date(a, io) {
        const d = new Date(ahora()), dos = x => String(x).padStart(2, "0");
        const v = { Y: d.getFullYear(), m: dos(d.getMonth() + 1), d: dos(d.getDate()), H: dos(d.getHours()), M: dos(d.getMinutes()), S: dos(d.getSeconds()),
          a: DIAS[d.getDay()], b: MESES[d.getMonth()], e: String(d.getDate()).padStart(2, " "), y: dos(d.getFullYear() % 100) };
        v.F = v.Y + "-" + v.m + "-" + v.d; v.T = v.H + ":" + v.M + ":" + v.S; v.R = v.H + ":" + v.M;
        Object.assign(v, { A: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d.getDay()], h: v.b, s: Math.floor(d.getTime() / 1000), I: dos(d.getHours() % 12 || 12), p: d.getHours() < 12 ? "AM" : "PM", Z: "CST", n: "\n", t: "\t",
          B: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][d.getMonth()], D: v.m + "/" + v.d + "/" + v.y, u: d.getDay() || 7,
          j: String(Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(d.getFullYear(), 0, 1)) / 86400000) + 1).padStart(3, "0") });
        const f = a.find(x => x[0] === "+");
        let falta = a.find(x => x[0] !== "+") === undefined ? null : "eso";
        const texto = f ? f.slice(1).replace(/%([A-Za-z%])/g, (t, c) => (c === "%" ? "%" : v[c] === undefined ? (falta = falta || t) : v[c])) : v.a + " " + v.d + " " + v.b + " " + v.Y + " " + v.I + ":" + v.M + ":" + v.S + " " + v.p + " CST";
        if (falta) { io.err(NOTA("de date aquí solo están  date  y  date +FORMATO  con los códigos más comunes, por ejemplo: date +%Y-%m-%d  o  date \"+%A %d de %B\".")); return 1; }
        io.out(texto + "\n");
        return 0;
      },
      uname(a, io) {
        const campos = { s: "Linux", n: EQUIPO, r: "6.8.0-45-generic", v: "#45-Ubuntu SMP PREEMPT_DYNAMIC Fri Aug 30 12:02:04 UTC 2024", m: "x86_64", p: "x86_64", i: "x86_64", o: "GNU/Linux" };
        const sobra = a.find(x => x[0] !== "-"), letras = a.join("").replace(/-/g, "") || "s", mala = a.some(x => /^--/.test(x)) ? "-" : letras.replace(/[asnrvmpio]/g, "")[0];
        if (sobra !== undefined || mala) { io.err(sobra !== undefined ? "uname: extra operand " + q2(sobra) + "\n" + INTENTA("uname") : "uname: invalid option -- '" + mala + "'\n" + INTENTA("uname")); return 1; }
        io.out("snrvmpio".split("").filter(c => letras.indexOf("a") >= 0 || letras.indexOf(c) >= 0).map(c => campos[c]).join(" ") + "\n");
        return 0;
      },
      uptime(a, io) { io.out(" 10:15:02 up 2 days,  3:41,  1 user,  load average: 0.08, 0.12, 0.09\n"); return 0; },
      clear() { if (S.senal) { S.senal.limpiar = true; S.senal.salida = ""; } return 0; },
      history(a, io) {
        if (a[0] === "-c") { S.hist = []; return 0; }
        let desde = 0;
        if (a.length) {
          if (a[0][0] === "-") { io.err(pref() + ": history: " + a[0] + ": invalid option\nhistory: usage: history [-c] [-d offset] [n] or history -anrw [filename] or history -ps arg [arg...]\n"); return 2; }
          if (!/^\d+$/.test(a[0])) { io.err(pref() + ": history: " + a[0] + ": numeric argument required\n"); return 1; }
          desde = Math.max(0, S.hist.length - Number(a[0]));
        }
        io.out(S.hist.slice(desde).map((h, i) => String(desde + i + 1).padStart(5) + "  " + h + "\n").join(""));
        return 0;
      },
      which(a, io) {
        let cod = a.length ? 0 : 1;
        a.forEach(c => { if (estaInstalado(c)) io.out(rutaPrograma(c) + "\n"); else cod = 1; });
        return cod;
      },
      man(a, io) {
        if (!a.length) { io.err("What manual page do you want?\nFor example, try 'man man'.\n"); return 1; }
        if (!MANUAL[a[0]]) {
          const existe = Object.prototype.hasOwnProperty.call(CMD, a[0]) || SIN_RED[a[0]] || INTERNOS.has(a[0]) || AUSENTES.has(a[0]);
          io.err(existe ? NOTA("el manual resumido de la terminal de práctica no tiene página para " + a[0] + ". En un Linux real, man " + a[0] + " sí la muestra" + (INTERNOS.has(a[0]) || SOLO_SHELL.has(a[0]) ? " (o help " + a[0] + ", porque es parte de bash)." : ".")) : "No manual entry for " + a[0] + "\n");
          return 16;
        }
        return mostrar("man " + a[0], manual(a[0]), io);
      },
      chmod(a, io) {
        let rec = false;
        const r = a.filter(x => { if (x === "-R" || x === "--recursive") { rec = true; return false; } return true; });
        if (!r.length) { io.err("chmod: missing operand\n" + INTENTA("chmod")); return 1; }
        if (r.length < 2) { io.err("chmod: missing operand after " + q2(r[0]) + "\n" + INTENTA("chmod")); return 1; }
        const aplicar = modoChmod(r[0]);
        if (!aplicar) { io.err("chmod: invalid mode: " + q2(r[0]) + "\n" + INTENTA("chmod")); return 1; }
        let cod = 0;
        const cambiar = n => { n.m = aplicar(n); if (rec && n.t === "d") n.h.forEach(cambiar); };
        r.slice(1).forEach(f => {
          const x = resolver(f);
          if (x.err) { io.err("chmod: cannot access " + q1(f) + ": " + ERR[x.err] + "\n"); cod = 1; return; }
          if (!S.root && x.nodo.u !== USUARIO) { io.err("chmod: changing permissions of " + q1(f) + ": Operation not permitted\n"); cod = 1; return; }
          cambiar(x.nodo);
        });
        return cod;
      },
      chown(a, io) {
        const r = a.filter(x => x !== "-R");
        if (r.length < 2) { io.err("chown: missing operand" + (r.length ? " after " + q2(r[0]) : "") + "\n" + INTENTA("chown")); return 1; }
        const partes = r[0].split(":");
        let cod = 0;
        r.slice(1).forEach(f => {
          const x = resolver(f);
          if (x.err) { io.err("chown: cannot access " + q1(f) + ": " + ERR[x.err] + "\n"); cod = 1; return; }
          if (!S.root) { io.err("chown: changing ownership of " + q1(f) + ": Operation not permitted\n"); cod = 1; return; }
          if (partes[0]) x.nodo.u = partes[0];
          if (partes[1]) x.nodo.g = partes[1];
        });
        return cod;
      },
      sudo(a, io) {
        if (!a.length) { io.err("usage: sudo -h | -K | -k | -V\nusage: sudo [-u user] command\n"); return 1; }
        if (a[0] === "su" || a[0] === "-i" || a[0] === "-s") { io.err(NOTA("aquí no se abre una sesión de administrador. Pon sudo delante de cada comando que lo necesite.")); return 1; }
        if (a[0][0] === "-") { io.err(NOTA("de sudo, aquí solo está la forma  sudo comando  (sin opciones).")); return 1; }
        // cd y compañía son parte de bash, no programas; y un programa que no existe tampoco lo encuentra sudo.
        if (SOLO_SHELL.has(a[0]) || (a[0].indexOf("/") < 0 && !estaInstalado(a[0]) && !/^(pip|pip3|vim)$/.test(a[0]))) { io.err("sudo: " + a[0] + ": command not found\n"); return 1; }
        if (a[0].indexOf("/") >= 0) {   // sudo ./script: si no existe o no tiene permiso de ejecución, sudo dice que no lo encuentra
          const x = resolver(a[0]);
          if (x.err || x.nodo.t === "d" || (x.nodo.m & 0o111) === 0) { io.err("sudo: " + a[0] + ": command not found\n"); return 1; }
        }
        const antes = S.root;
        S.root = true;
        try { return despachar(a, io); } finally { S.root = antes; }
      },
      apt(a, io) { return apt(a, io); },
      "apt-get"(a, io) { return apt(a, io); },
      tar(a, io) { return tar(a, io); },
      tree(a, io) {
        const p = opciones("tree", a, "adL", {}, io, "L");
        if (p.mal) return 1;
        const hondo = p.o.L === undefined ? Infinity : /^\d+$/.test(p.o.L) ? +p.o.L : 0;
        if (hondo < 1) { io.err("tree: Invalid level, must be greater than 0.\n"); return 1; }
        let nd = 0, nf = 0, s = "", cod = 0;
        const visibles = nodo => [...nodo.h.values()].filter(h => (p.o.a || h.n[0] !== ".") && (!p.o.d || h.t === "d")).sort((u, v) => cmp(u.n, v.n));
        (p.r.length ? p.r : ["."]).forEach(r => {
          const x = resolver(r);
          if (x.err) { s += r + "  [error opening dir]\n"; cod = 2; return; }
          // Un archivo, o una carpeta que no se puede leer: tree lo anota como archivo.
          if (x.nodo.t !== "d" || !puede(x.nodo, "r")) { s += r + "  [error opening dir]\n"; nf++; return; }
          s += colorear(r, x.nodo) + "\n";
          if (visibles(x.nodo).length) nd++;   // tree 2.1 cuenta la carpeta de partida, salvo que no muestre nada
          const andar = (nodo, sangria, nivel) => {
            const hijos = visibles(nodo);
            hijos.forEach((h, i) => {
              const ultimo = i === hijos.length - 1, cerrada = h.t === "d" && !puede(h, "r");
              s += sangria + (ultimo ? "\u2514\u2500\u2500 " : "\u251C\u2500\u2500 ") + colorear(h.n, h) + (cerrada ? "  [error opening dir]" : "") + "\n";
              if (h.t === "d") { nd++; if (!cerrada && nivel < hondo) andar(h, sangria + (ultimo ? "    " : "\u2502\u00A0\u00A0 "), nivel + 1); } else nf++;
            });
          };
          andar(x.nodo, "", 1);
        });
        io.out(s + "\n" + nd + (nd === 1 ? " directory" : " directories") + (p.o.d ? "" : ", " + nf + (nf === 1 ? " file" : " files")) + "\n");
        return cod;
      },
      cowsay(a, io) {
        const t = a.length ? a.join(" ") : (io.in || "").trim() || "muu";
        io.out(" " + "_".repeat(t.length + 2) + "\n< " + t + " >\n " + "-".repeat(t.length + 2) + "\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||\n");
        return 0;
      },
      sl(a, io) { io.out("      ====        ________                ___________\n  _D _|  |_______/        \\__I_I_____===__|_________|\n   |(_)---  |   H\\________/ |   |        =|___ ___|\n   /     |  |   H  |  |     |   |         ||_| |_||\n  |      |  |   H  |__--------------------| [___] |\n  | ________|___H__/__|_____/[][]~\\_______|       |\n  |/ |   |-----------I_____I [][] []  D   |=======|__\n" + NOTA("pasó el tren. Quisiste escribir ls.")); return 0; },
      df(a, io) {
        const p = opciones("df", a, "hk", { "human-readable": "h" }, io);
        if (p.mal) return 1;
        const filas = p.o.h
          ? ["Filesystem      Size  Used Avail Use% Mounted on", "tmpfs           794M  1.6M  793M   1% /run", "/dev/sda2        98G   21G   73G  23% /", "tmpfs           3.9G     0  3.9G   0% /dev/shm", "/dev/sda1       511M  6.1M  505M   2% /boot/efi"]
          : ["Filesystem     1K-blocks     Used Available Use% Mounted on", "tmpfs             812404     1600    810804   1% /run", "/dev/sda2      102626232 21654872  75712096  23% /", "tmpfs            4062012        0   4062012   0% /dev/shm", "/dev/sda1         523244     6220    517024   2% /boot/efi"];
        if (!p.r.length) { io.out(filas.join("\n") + "\n"); return 0; }
        // Con una ruta, df muestra solo el disco donde vive (aquí, todo lo que se puede tocar está en /).
        let cod = 0, s = filas[0] + "\n";
        p.r.forEach(r => {
          const x = resolver(r);
          if (x.err) { io.err("df: " + r + ": " + ERR[x.err] + "\n"); cod = 1; } else s += filas[2] + "\n";
        });
        if (s !== filas[0] + "\n") io.out(s);
        return cod;
      },
      free(a, io) {
        const p = opciones("free", a, "hmgkb", { human: "h", mebi: "m", gibi: "g", kibi: "k", bytes: "b" }, io);
        if (p.mal) return 1;
        const CAB = "               total        used        free      shared  buff/cache   available\n";
        if (p.o.h) { io.out(CAB + "Mem:           7.7Gi       2.1Gi       3.4Gi       312Mi       2.2Gi       5.2Gi\nSwap:          2.0Gi          0B       2.0Gi\n"); return 0; }
        // En kibibytes, como los da free sin opciones; -m, -g y -b solo cambian la unidad.
        const div = p.o.b ? 1 / 1024 : p.o.g ? 1048576 : p.o.m ? 1024 : 1;
        const fila = (rotulo, kib) => rotulo + kib.map((k, i) => String(Math.floor(k / div)).padStart(i === 0 ? 20 - rotulo.length : 12)).join("") + "\n";
        io.out(CAB + fila("Mem:", [8124024, 2214300, 3561180, 319488, 2348544, 5480212]) + fila("Swap:", [2097148, 0, 2097148]));
        return 0;
      },
      du(a, io) {
        const p = opciones("du", a, "shac", { summarize: "s", "human-readable": "h" }, io);
        if (p.mal) return 1;
        let cod = 0, total = 0;
        (p.r.length ? p.r : ["."]).forEach(r => {
          const x = resolver(r);
          if (x.err) { io.err("du: cannot access " + q1(r) + ": " + ERR[x.err] + "\n"); cod = 1; return; }
          const fmt = k => (p.o.h ? humano(k * 1024) : String(k));
          const pesar = (nodo, ruta, raiz) => {
            let k = bloques(nodo);
            if (nodo.t === "d") [...nodo.h.keys()].sort(comparador("C")).forEach(h => { k += pesar(nodo.h.get(h), unir(ruta, h), false); });
            if (raiz || (nodo.t === "d" && !p.o.s) || (p.o.a && !p.o.s)) io.out(fmt(k) + "\t" + ruta + "\n");
            return k;
          };
          total += pesar(x.nodo, r, true);
        });
        if (p.o.c) io.out((p.o.h ? humano(total * 1024) : String(total)) + "\ttotal\n");
        return cod;
      },
      ps(a, io) {
        io.out(a.length && /a|e/.test(a.join(""))
          ? "USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\nroot           1  0.0  0.1 167744 11520 ?        Ss   08:02   0:01 /sbin/init\nroot         412  0.0  0.2  66116 17280 ?        S<s  08:02   0:00 /usr/lib/systemd/systemd-journald\nana         1987  0.0  0.1  20408 11136 ?        Ss   09:58   0:00 /usr/lib/systemd/systemd --user\nana         2041  0.0  0.0  11264  5248 pts/0    Ss   10:01   0:00 bash\n" +
            S.procs.map(p => "ana" + String(p.pid).padStart(13) + "  0.0  0.0   8264  1920 pts/0    S    10:14   0:00 " + p.cmd + "\n").join("") +
            "ana" + String(2300 + (S.trabajos + 1) * 17 + 5).padStart(13) + "  0.0  0.0  12672  3456 pts/0    R+   10:15   0:00 ps aux\n"
          : "    PID TTY          TIME CMD\n   2041 pts/0    00:00:00 bash\n" + S.procs.map(p => String(p.pid).padStart(7) + " pts/0    00:00:00 " + p.cmd.split(" ")[0] + "\n").join("") +
            String(2300 + (S.trabajos + 1) * 17 + 5).padStart(7) + " pts/0    00:00:00 ps\n");
        return 0;
      },
      jobs(a, io) {
        io.out(S.procs.map((p, i) => "[" + p.n + "]" + (i === S.procs.length - 1 ? "+" : i === S.procs.length - 2 ? "-" : " ") + "  " + "Running".padEnd(24) + p.cmd + " &\n").join(""));
        return 0;
      },
      fg(a, io) {
        if (!S.procs.length) { io.err(pref() + ": fg: current: no such job\n"); return 1; }
        const p = S.procs.pop();
        io.out(p.cmd + "\n" + NOTA("el programa pasó a primer plano. En un Linux real la terminal quedaría ocupada hasta que termine o presiones Ctrl+C; aquí termina solo."));
        return 0;
      },
      top(a, io, nombre) { io.err(NOTA((nombre || "top") + " se actualiza en vivo y aquí no hay procesos de verdad. En un Linux real se sale con q. Prueba ps aux para ver una lista.")); return 1; },
      kill(a, io) {
        // kill -s KILL 2317 y kill -n 9 2317 son lo mismo que kill -9 2317.
        const pids = [];
        let senal = "TERM";
        for (let i = 0; i < a.length; i++) {
          if ((a[i] === "-s" || a[i] === "-n") && a[i + 1] !== undefined) senal = a[++i];
          else if (a[i][0] === "-") senal = a[i].slice(1);
          else pids.push(a[i]);
        }
        if (a[0] === "-l" || a[0] === "-L") { io.err(NOTA("kill -l lista todas las señales (son más de 60). Las dos que usa el curso: 15, TERM (pedir que termine; es la de kill a secas) y 9, KILL (terminar a la fuerza).")); return 0; }
        if (!pids.length) { io.err("kill: usage: kill [-s sigspec | -n signum | -sigspec] pid | jobspec ... or kill -l [sigspec]\n"); return 2; }
        const fuerza = /^(9|KILL|SIGKILL)$/i.test(senal);
        let cod = 0;
        pids.forEach(p => {
          const i = S.procs.findIndex(x => String(x.pid) === p || "%" + x.n === p);
          if (i >= 0) {
            // La marca es la que tenía el trabajo: + el más reciente, - el anterior.
            const marca = i === S.procs.length - 1 ? "+" : i === S.procs.length - 2 ? "-" : " ";
            const x = S.procs.splice(i, 1)[0];
            io.out("[" + x.n + "]" + marca + "  " + (fuerza ? "Killed" : "Terminated").padEnd(24) + x.cmd + "\n");
          }
          else if (p[0] === "%") { io.err(pref() + ": kill: " + p + ": no such job\n"); cod = 1; }
          else if (!/^-?\d+$/.test(p)) { io.err(pref() + ": kill: " + p + ": arguments must be process or job IDs\n"); cod = 1; }
          else if (p === "2041" && !fuerza) { /* bash no hace caso a la señal de terminar */ }
          else if (p === "2041" || p === "1987") { io.err(NOTA("ese proceso es tu propia sesión: en un Linux real, terminarlo cerraría esta terminal. Aquí se queda abierta.")); cod = 1; }
          else if (p === "1" || p === "412") {
            if (S.root) { io.err(NOTA("ese es un proceso del sistema: terminarlo en un Linux real lo dejaría inservible. Aquí no se toca.")); cod = 1; }
            else { io.err(pref() + ": kill: (" + p + ") - Operation not permitted\n"); cod = 1; }
          }
          else { io.err(pref() + ": kill: (" + p + ") - No such process\n"); cod = 1; }
        });
        return cod;
      },
      ip(a, io) {
        if (!a.length || !/^a(d(d(r(ess?)?)?)?)?$/.test(a[0])) { io.err(NOTA("de ip, aquí solo está  ip a  (muestra las direcciones de red del equipo).")); return 1; }
        io.out("1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000\n    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00\n    inet 127.0.0.1/8 scope host lo\n       valid_lft forever preferred_lft forever\n" +
          "2: enp0s3: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000\n    link/ether 08:00:27:4e:66:a1 brd ff:ff:ff:ff:ff:ff\n    inet 192.168.1.23/24 brd 192.168.1.255 scope global dynamic enp0s3\n       valid_lft 86012sec preferred_lft 86012sec\n" +
          NOTA("direcciones de ejemplo. La de tu red es la que sigue a inet en la segunda tarjeta."));
        return 0;
      },
      ping(a, io) {
        const p = opciones("ping", a, "c", {}, io, "c");
        if (p.mal) return 2;
        if (!p.r.length) { io.err("ping: usage error: Destination address required\n"); return 2; }
        const n = Math.max(1, Math.min(parseInt(p.o.c, 10) || 4, 8)), sitio = p.r[0], ip = "93.184.216.34";
        let s = "PING " + sitio + " (" + ip + ") 56(84) bytes of data.\n";
        for (let i = 1; i <= n; i++) s += "64 bytes from " + ip + ": icmp_seq=" + i + " ttl=56 time=" + (10.8 + ((i * 7) % 10) / 10).toFixed(1) + " ms\n";
        s += "\n--- " + sitio + " ping statistics ---\n" + n + " packets transmitted, " + n + " received, 0% packet loss, time " + ((n - 1) * 1001) + "ms\nrtt min/avg/max/mdev = 10.8/11.3/11.9/0.4 ms\n";
        io.out(s + NOTA("respuesta de ejemplo: aquí no hay red." + (p.o.c ? "" : " Sin -c, en un Linux real seguiría hasta que presiones Ctrl+C.")));
        return 0;
      },
      python3(a, io) {
        if (a[0] === "--version" || a[0] === "-V") { io.out("Python 3.12.3\n"); return 0; }
        if (!a.length) { io.err(NOTA("el intérprete interactivo de Python (>>>) no está aquí. Ejecuta un archivo: python3 hola.py")); return 1; }
        if (a[0] === "-c") {
          if (a[1] === undefined) { io.err("Argument expected for the -c option\nusage: python3 [option] ... [-c cmd | -m mod | file | -] [arg] ...\nTry `python -h' for more information.\n"); return 2; }
          return python(a[1], io);
        }
        if (a[0] === "-m") { io.err(NOTA("python3 -m (para usar módulos como venv o pip) no está en la terminal de práctica. En un Linux real, python3 -m venv .venv crea un entorno virtual para instalar librerías con pip.")); return 1; }
        const x = resolver(a[0]);
        if (x.err || x.nodo.t === "d") { io.err("python3: can't open file '" + (a[0][0] === "/" ? a[0] : unir(S.cwd, a[0])) + "': [Errno " + (x.err ? "2] No such file or directory" : "21] Is a directory") + "\n"); return 2; }
        return python(x.nodo.c, io);
      },
      bash(a, io, nombre) {
        if (!a.length) { io.err(NOTA("ya estás dentro de bash. Para ejecutar un script: " + nombre + " archivo.sh")); return 0; }
        if (a[0] === "-c") { if (a[1] === undefined) { io.err("bash: -c: option requires an argument\n"); return 2; } return correrGuion(a[1], "bash", a.slice(2), io, false); }
        const x = resolver(a[0]);
        if (x.err) { io.err(nombre + ": " + a[0] + ": " + ERR[x.err] + "\n"); return 127; }
        if (x.nodo.t === "d") { io.err(a[0] + ": " + a[0] + ": Is a directory\n"); return 126; }
        if (!puede(x.nodo, "r")) { io.err(nombre + ": " + a[0] + ": Permission denied\n"); return 126; }
        return correrGuion(x.nodo.c, a[0], a.slice(1), io, false);
      },
      source(a, io, nombre) {
        const yo = nombre === "." ? "." : "source";
        if (!a.length) { io.err(pref() + ": " + yo + ": filename argument required\n" + yo + ": usage: " + yo + " filename [arguments]\n"); return 2; }
        const t = leer(a[0], io, m => pref() + ": " + a[0] + ": " + m + "\n");
        return t === null ? 1 : correrGuion(t, a[0], a.slice(1), io, true);
      },
      nano(a, io) {
        if (!S.interactivo || !S.senal) { io.err(NOTA("nano necesita la pantalla del juego.")); return 0; }
        if (!a.length) { io.err(NOTA("escribe el nombre del archivo: nano notas.txt")); return 1; }
        const x = resolver(a[0]);
        if (x.nodo && x.nodo.t === "d") { io.err(NOTA("\"" + a[0] + "\" es una carpeta. nano abre archivos.")); return 1; }
        if (!x.nodo && !x.padre) { io.err(NOTA("la carpeta de \"" + a[0] + "\" no existe.")); return 1; }
        S.senal.abrir = { tipo: "nano", ruta: a[0], texto: x.nodo ? x.nodo.c : "", nuevo: !x.nodo, comoRoot: S.root, soloLectura: x.nodo ? !puede(x.nodo, "w") : !puede(x.padre, "w") };
        return 0;
      },
      export(a, io) {
        a.forEach(x => { const m = /^([A-Za-z_][A-Za-z0-9_]*)(?:=([\s\S]*))?$/.exec(x); if (m) { S.exp.add(m[1]); if (m[2] !== undefined) S.vars[m[1]] = m[2]; } else io.err(pref() + ": export: `" + x + "': not a valid identifier\n"); });
        return 0;
      },
      unset(a) { a.forEach(x => { delete S.vars[x]; S.exp.delete(x); }); return 0; },
      env(a, io) { io.out([...S.exp].filter(k => S.vars[k] !== undefined).map(k => k + "=" + S.vars[k] + "\n").join("") + "PWD=" + S.cwd + "\n"); return 0; },
      true() { return 0; },
      false() { return 1; },
      ":"() { return 0; },
      sleep(a, io) {
        if (!a.length) { io.err("sleep: missing operand\n" + INTENTA("sleep")); return 1; }
        const malo = a.find(x => !/^\d+(\.\d+)?[smhd]?$/.test(x));
        if (malo !== undefined) { io.err("sleep: invalid time interval " + q2(malo) + "\n" + INTENTA("sleep")); return 1; }
        if (S.interactivo && !S.guion && io.tty) io.err(NOTA("sleep " + (a[0] || "") + " dejaría la terminal ocupada ese tiempo (Ctrl+C lo detiene). Aquí termina al instante; con & al final se queda en segundo plano."));
        return 0;
      },
      exit(a) { throw new Salida(a.length ? (parseInt(a[0], 10) || 0) & 255 : S.ult); },
      break(a, io) { return corte("break", io); },
      continue(a, io) { return corte("continue", io); },
      seq(a, io) {
        if (!a.length) { io.err("seq: missing operand\n" + INTENTA("seq")); return 1; }
        const malo = a.find(x => x.trim() === "" || isNaN(Number(x)));
        if (malo !== undefined) { io.err("seq: invalid floating point argument: \u2018" + malo + "\u2019\n" + INTENTA("seq")); return 1; }
        const n = a.map(Number);
        const ini = n.length > 1 ? n[0] : 1, fin = n[n.length - 1], paso = n.length > 2 ? n[1] : 1;
        // Tantos decimales como el argumento que más tenga (0.1 0.1 0.5 da 0.1 … 0.5, no 0.30000000000000004).
        const dec = Math.max.apply(null, a.map(x => (x.split(".")[1] || "").length));
        let s = "";
        for (let k = 0; k < 100000 && paso !== 0; k++) {
          const v = ini + k * paso;
          if (paso > 0 ? v > fin + 1e-9 : v < fin - 1e-9) break;
          s += (dec ? v.toFixed(dec) : String(Math.round(v))) + "\n";
        }
        io.out(s);
        return 0;
      },
      tee(a, io) {
        const p = opciones("tee", a, "a", { append: "a" }, io);
        if (p.mal) return 1;
        const t = io.in || "";
        let cod = 0;
        p.r.forEach(f => {
          const x = resolver(f);
          if ((x.err && !x.padre) || (x.nodo && x.nodo.t === "d") || (x.nodo ? !puede(x.nodo, "w") : !puede(x.padre, "w"))) {
            io.err("tee: " + f + ": " + (x.nodo && x.nodo.t === "d" ? ERR.EISDIR : x.err && !x.padre ? ERR[x.err] : ERR.EACCES) + "\n"); cod = 1; return;
          }
          const n = x.nodo || nodoNuevo(x.padre, x.nombre, "f", 0o644, quien());
          n.c = (p.o.a ? n.c : "") + t; tocar(n);
        });
        io.out(t);
        if (io.in === null) io.err(NOTA("tee sin una tubería delante se queda esperando lo que escribas. En una terminal real se sale con Ctrl+D o Ctrl+C."));
        return cod;
      },
      tac(a, io) {
        if (!a.length && esperaTeclado("tac", io)) return 0;
        const t = leer(a.length ? a[0] : "-", io, m => "tac: failed to open " + q1(a[0]) + " for reading: " + m + "\n");
        if (t === null) return 1;
        io.out((t.match(/[^\n]*\n|[^\n]+$/g) || []).reverse().join(""));
        return 0;
      },
      basename(a, io) { if (!a.length) { io.err("basename: missing operand\n" + INTENTA("basename")); return 1; } io.out(base(a[0]) + "\n"); return 0; },
      test(a) { return prueba(a) ? 0 : 1; },
      "["(a, io) {
        if (a[a.length - 1] !== "]") { io.err(pref() + ": [: missing `]'\n"); return 2; }
        return prueba(a.slice(0, -1)) ? 0 : 1;
      },
      read: noDisponible("read", "Sirve para que un script le pregunte algo a la persona."),
      vim: noDisponible("vim", "Si un día entras a vim sin querer: tecla Esc, luego :q! y Enter."),
      vi: noDisponible("vi", "Si un día entras a vi sin querer: tecla Esc, luego :q! y Enter."),
      alias(a, io) {
        const ver = k => "alias " + k + "='" + S.alias[k].replace(/'/g, "'\\''") + "'\n";
        if (!a.length) { io.out(Object.keys(S.alias).sort().map(ver).join("")); return 0; }
        let cod = 0;
        a.forEach(x => {
          const i = x.indexOf("=");
          if (i > 0) {
            const k = x.slice(0, i);
            if (/[\s\/$`=|&;()<>'"\\]/.test(k)) { io.err(pref() + ": alias: `" + k + "': invalid alias name\n"); cod = 1; }
            else S.alias[k] = x.slice(i + 1);
          }
          else if (Object.prototype.hasOwnProperty.call(S.alias, x)) io.out(ver(x));
          else { io.err(pref() + ": alias: " + x + ": not found\n"); cod = 1; }
        });
        return cod;
      },
      unalias(a, io) {
        if (!a.length) { io.err("unalias: usage: unalias [-a] name [name ...]\n"); return 2; }
        let cod = 0;
        a.forEach(x => {
          if (x === "-a") S.alias = Object.create(null);
          else if (Object.prototype.hasOwnProperty.call(S.alias, x)) delete S.alias[x];
          else { io.err(pref() + ": unalias: " + x + ": not found\n"); cod = 1; }
        });
        return cod;
      },
      // type dice qué es un nombre: un alias, una palabra de bash, un comando interno o un programa.
      type(a, io) {
        let cod = 0;
        a.forEach(c => {
          if (S.interactivo && Object.prototype.hasOwnProperty.call(S.alias, c)) io.out(c + " is aliased to `" + S.alias[c] + "'\n");
          else if (/^(if|then|else|elif|fi|for|while|until|do|done|in|case|esac|function|time|\{|\}|!|\[\[|\]\])$/.test(c)) io.out(c + " is a shell keyword\n");
          else if (SOLO_SHELL.has(c) || /^(echo|pwd|printf|test|\[|true|false|:|kill)$/.test(c)) io.out(c + " is a shell builtin\n");
          else if (estaInstalado(c)) io.out(c + " is " + (S.recordados.has(c) ? "hashed (" + rutaPrograma(c) + ")" : rutaPrograma(c)) + "\n");
          else { io.err(pref() + ": type: " + c + ": not found\n"); cod = 1; }
        });
        return cod;
      },
      help(a, io) {
        if (!a.length) { io.err(NOTA("en un Linux real, help lista los comandos internos de bash (cd, echo, history...). Aquí, para saber cómo se usa un comando, escribe su nombre con --help (ls --help) o con man delante (man ls). El índice completo está en la sección Chuletas.")); return 0; }
        if (MANUAL[a[0]]) { io.out(ayuda(a[0])); return 0; }
        io.err(pref() + ": help: no help topics match `" + a[0] + "'.  Try `help help' or `man -k " + a[0] + "' or `info " + a[0] + "'.\n");
        return 1;
      },
      whatis(a, io) {
        if (!a.length) { io.err("whatis what?\n"); return 1; }
        let cod = 0;
        a.forEach(c => {
          if (MANUAL[c]) io.out((c + " (1)").padEnd(20) + " - " + MANUAL[c][0] + "\n");
          else { io.err(c + ": nothing appropriate.\n"); cod = 16; }
        });
        return cod;
      },
      lsb_release(a, io) {
        const letras = a.join("").replace(/-/g, ""), corto = letras.indexOf("s") >= 0, todo = letras.indexOf("a") >= 0;
        const dato = (l, rotulo, valor) => (todo || letras.indexOf(l) >= 0 ? (corto ? "" : rotulo + ":\t") + valor + "\n" : "");
        io.err("No LSB modules are available.\n");
        io.out(dato("i", "Distributor ID", "Ubuntu") + dato("d", "Description", "Ubuntu 24.04.1 LTS") + dato("r", "Release", "24.04") + dato("c", "Codename", "noble"));
        return 0;
      },
      su(a, io) { io.err(NOTA("aquí no se abre una sesión de otro usuario. Pon sudo delante de cada comando que necesite al administrador.")); return 1; },
      passwd(a, io) { io.err(NOTA("passwd cambia tu contraseña. En la terminal de práctica no hay contraseñas.")); return 1; },
      reboot(a, io) { io.err(NOTA("en un Linux real eso reiniciaría el equipo. Aquí no hay nada que reiniciar.")); return 0; },
      shutdown(a, io) { io.err(NOTA("en un Linux real eso apagaría el equipo. Aquí no hay nada que apagar.")); return 0; },
      logout(a, io) { io.err(pref() + ": logout: not login shell: use `exit'\n"); return 1; },
      ln: noDisponible("ln", "En un Linux real crea enlaces a archivos."),
      sed: noDisponible("sed", "Es un editor de texto por comandos; queda para después del curso."),
      awk: noDisponible("awk", "Es un lenguaje para procesar columnas de texto; queda para después del curso."),
      cut: noDisponible("cut", "Corta columnas de un texto; queda para después del curso."),
      pip: noDisponible("pip", "En un Linux real instala librerías de Python."),
      pip3: noDisponible("pip3", "En un Linux real instala librerías de Python."),
    };
    CMD.sh = CMD.bash;
    CMD["."] = CMD.source;
    CMD.htop = CMD.top;
    // dir existe en Linux: es ls, siempre en columnas y sin colores.
    CMD.dir = (a, io) => { const color = S.color; S.color = false; try { return CMD.ls(a, { in: io.in, out: io.out, err: io.err, tty: true }); } finally { S.color = color; } };
    CMD.poweroff = CMD.shutdown;
    CMD.zip = noDisponible("zip", "Para empaquetar aquí usa tar.");
    CMD.unzip = noDisponible("unzip", "Para desempaquetar aquí usa tar.");

    function corte(tipo, io) {
      if (S.ciclos > 0) throw new Corte(tipo);
      io.err(pref() + ": " + tipo + ": only meaningful in a `for', `while', or `until' loop\n");
      return 0;
    }
    function mostrar(titulo, texto, io) {
      if (S.interactivo && S.senal && io.tty) { S.senal.abrir = { tipo: "paginador", titulo, texto }; return 0; }
      io.out(texto);
      return 0;
    }
    function paginar(nombre, a, io) {
      const r = a.filter(x => x[0] !== "-" || x === "-");
      if (!r.length) {
        if (io.in === null) { io.err("Missing filename (\"" + nombre + " --help\" for help)\n"); return 1; }
        return mostrar(nombre, io.in, io);
      }
      const t = leer(r[0], io, (m, e) => (e === "EISDIR" ? r[0] + " is a directory\n" : r[0] + ": " + m + "\n"));
      return t === null ? 1 : mostrar(r[0], t, io);
    }
    function puntas(nombre, a, io) {
      let n = 10, desde = false, menos = false, sigue = false, titulos = null;
      const r = [];
      const numero = v => {
        const m = /^([+-]?)(\d+)$/.exec(v || "");
        if (!m) { io.err(nombre + ": invalid number of lines: " + q2(v === undefined ? "" : v) + "\n"); return false; }
        n = +m[2]; desde = nombre === "tail" && m[1] === "+"; menos = nombre === "head" && m[1] === "-";
        return true;
      };
      for (let i = 0; i < a.length; i++) {
        const x = a[i];
        let m;
        if (x === "-n" || x === "--lines") {
          if (a[i + 1] === undefined) { io.err(nombre + ": option requires an argument -- 'n'\n" + INTENTA(nombre)); return 1; }
          if (!numero(a[++i])) return 1;
        } else if ((m = /^-n(.+)$/.exec(x)) || (m = /^--lines=(.+)$/.exec(x))) { if (!numero(m[1])) return 1; }
        else if ((m = /^-(\d+)$/.exec(x))) n = +m[1];
        else if (x === "-f" && nombre === "tail") sigue = true;
        else if (x === "-q" || x === "--quiet" || x === "--silent") titulos = false;
        else if (x === "-v" || x === "--verbose") titulos = true;
        else if (x[0] === "-" && x !== "-") {
          const real = /^(-[cz]|--bytes|--zero-terminated|--version)/.test(x) || (nombre === "tail" && /^(-[Fs]|--follow|--retry|--pid|--sleep-interval)/.test(x));
          io.err(real ? sinOpcion(nombre, x[1] === "-" ? x.replace(/=.*$/, "") : x.slice(0, 2)) : nombre + ": invalid option -- '" + x[1] + "'\n" + INTENTA(nombre));
          return 1;
        }
        else r.push(x);
      }
      if (!r.length) { if (esperaTeclado(nombre, io)) return 0; r.push("-"); }
      let cod = 0, primero = true;
      r.forEach(f => {
        const t = leer(f, io, (m, e) => nombre + (e === "EISDIR" ? ": error reading " + q1(f) + ": " : ": cannot open " + q1(f) + " for reading: ") + m + "\n");
        if (t === null) { cod = 1; return; }
        const l = renglones(t);
        const elegidos = nombre === "head" ? (menos ? l.slice(0, Math.max(0, l.length - n)) : l.slice(0, n)) : desde ? l.slice(Math.max(0, n - 1)) : n === 0 ? [] : l.slice(-n);
        const completo = t === "" || t.slice(-1) === "\n";
        const llegaAlFinal = nombre === "head" ? elegidos.length === l.length : true;
        let s = elegidos.join("\n");
        if (elegidos.length && (completo || !llegaAlFinal)) s += "\n";
        if (titulos === null ? r.length > 1 : titulos) { io.out((primero ? "" : "\n") + "==> " + (f === "-" ? "standard input" : f) + " <==\n"); }
        primero = false;
        io.out(s);
      });
      if (sigue && !cod) io.err(NOTA("tail -f se quedaría aquí esperando renglones nuevos. En un Linux real se sale con Ctrl+C."));
      return cod;
    }
    // Traduce un patrón de grep (básico, o extendido con -E) a una expresión regular de JavaScript.
    // Los mensajes y los casos raros siguen a GNU grep 3.11, comprobados en un Ubuntu real.
    function reDeGrep(patron, o) {
      let s = "", hondo = 0, previo = "";   // previo: "" al empezar una expresión; "atomo" después de algo; "cuant" después de * + ? {n}
      const avisos = [];
      // a** es a*, a++ es a+ y las mezclas (a+*, a?*) valen como a*.
      const cuant = q => {
        if (previo === "cuant") { if (s.slice(-1) !== q) s = s.replace(/(\{[\d,]*\}|[*+?])$/, "*"); return; }
        s += q; previo = "cuant";
      };
      for (let i = 0; i < patron.length; i++) {
        const c = patron[i];
        if (o.F) { s += escaparRe(c); continue; }
        if (c === "\\" && i + 1 < patron.length) {
          const d = patron[++i];
          if (!o.E) {
            if (d === "(") { s += "("; hondo++; previo = ""; continue; }
            if (d === ")") { if (!hondo) throw new ErrorBash("Unmatched ) or \\)"); s += ")"; hondo--; previo = "atomo"; continue; }
            if (d === "|") { s += "|"; previo = ""; continue; }
            if (d === "+" || d === "?") { if (previo === "") { s += "\\" + d; previo = "atomo"; } else cuant(d); continue; }
            if (d === "{") {
              const j = patron.indexOf("\\}", i + 1), cuerpo = j < 0 ? "" : patron.slice(i + 1, j);
              if (j < 0) throw new ErrorBash("Unmatched \\{");
              if (!/^\d+(,\d*)?$/.test(cuerpo)) throw new ErrorBash("Invalid content of \\{\\}");
              s += "{" + cuerpo + "}"; i = j + 1; previo = "cuant";
              continue;
            }
          }
          if (d === "<" || d === ">") s += "\\b";
          else if ("wWsSbB".indexOf(d) >= 0) s += "\\" + d;
          else s += escaparRe(d);
          previo = "atomo";
          continue;
        }
        if (c === "[") {
          if (i === patron.length - 1) throw new ErrorBash("Invalid regular expression");
          let j = i + 1;
          if (patron[j] === "^") j++;
          if (patron[j] === "]") j++;
          while (j < patron.length && patron[j] !== "]") {
            const fin = patron.slice(j, j + 2) === "[:" ? patron.indexOf(":]", j + 2) : -1;
            j = fin >= 0 ? fin + 2 : j + 1;
          }
          if (j >= patron.length) throw new ErrorBash("Unmatched [, [^, [:, [., or [=");
          const niega = patron[i + 1] === "^";
          let cuerpo = patron.slice(i + (niega ? 2 : 1), j);
          // Un rango al revés ([z-a]) es un error; un ] pegado al corchete que abre es un ] de verdad.
          const rangos = cuerpo.replace(/\[:[a-z]+:\]/g, "").match(/[^-]-[^-]/g) || [];
          if (rangos.some(r => r[0] > r[2])) throw new ErrorBash("Invalid range end");
          cuerpo = cuerpo.replace(/\\/g, "\\\\");
          if (cuerpo[0] === "]") cuerpo = "\\]" + cuerpo.slice(1);
          s += "[" + (niega ? "^" : "") + cuerpo.replace(/\[:alpha:\]/g, "A-Za-z").replace(/\[:digit:\]/g, "0-9").replace(/\[:alnum:\]/g, "A-Za-z0-9")
            .replace(/\[:upper:\]/g, "A-Z").replace(/\[:lower:\]/g, "a-z").replace(/\[:space:\]/g, "\\s") + "]";
          i = j;
          previo = "atomo";
          continue;
        }
        if (o.E) {
          if (c === "(") { s += "("; hondo++; previo = ""; continue; }
          if (c === ")") { if (hondo) { s += ")"; hondo--; } else s += "\\)"; previo = "atomo"; continue; }   // un ) suelto es un paréntesis de verdad
          if (c === "|") { s += "|"; previo = ""; continue; }
          if (c === "*" || c === "+" || c === "?") {
            if (previo === "") avisos.push(c + " at start of expression");   // GNU lo ignora y avisa
            else cuant(c);
            continue;
          }
          if (c === "{") {
            const m = previo === "" ? null : /^\{\d+(,\d*)?\}/.exec(patron.slice(i));
            if (m) { s += m[0]; i += m[0].length - 1; previo = "cuant"; } else { s += "\\{"; previo = "atomo"; }
            continue;
          }
          if (c === "}") { s += "\\}"; previo = "atomo"; continue; }
        } else {
          if ("(){}|+?".indexOf(c) >= 0) { s += "\\" + c; previo = "atomo"; continue; }
          if (c === "*") { if (previo === "") { s += "\\*"; previo = "atomo"; } else cuant("*"); continue; }   // al principio, el * es un asterisco
        }
        if (c === "^") { s += "^"; previo = ""; continue; }
        s += c === "/" ? "\\/" : c;
        previo = "atomo";
      }
      if (hondo) throw new ErrorBash("Unmatched ( or \\(");
      const LETRA = "A-Za-z0-9_\\u00AA\\u00B5\\u00BA\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u024F";   // «comi» no es una palabra completa dentro de «comió»
      if (/\([^)]*[*+][^)]*\)[*+{]/.test(s)) throw new NoSoportado("ese patrón de grep (una repetición dentro de otra)");
      if (o.w) s = "(?:^|[^" + LETRA + "])(?:" + s + ")(?![" + LETRA + "])";
      const re = new RegExp(s, o.i ? "i" : "");
      re.avisos = avisos;
      return re;
    }
    function modoChmod(modo) {
      if (/^[0-7]{1,4}$/.test(modo)) { const v = parseInt(modo, 8) & 0o1777; return () => v; }
      const clausulas = modo.split(",");
      if (!clausulas.every(c => /^[ugoa]*(?:[-+=][rwxX]*)+$/.test(c))) return null;
      return n => {
        let m = n.m;
        clausulas.forEach(c => {
          const quienes = /^[ugoa]*/.exec(c)[0];
          let masc = 0;
          for (const q of quienes) masc |= q === "u" ? 0o700 : q === "g" ? 0o070 : q === "o" ? 0o007 : 0o777;
          const sinQuien = quienes === "";
          if (sinQuien) masc = 0o777;
          (c.slice(quienes.length).match(/[-+=][rwxX]*/g) || []).forEach(op => {
            let bits = 0;
            for (const l of op.slice(1)) bits |= l === "r" ? 0o444 : l === "w" ? 0o222 : l === "x" ? 0o111 : (n.t === "d" || (m & 0o111)) ? 0o111 : 0;
            let efecto = bits & masc;
            if (sinQuien) efecto &= ~0o022;   // sin "quién", el umask protege la escritura de grupo y otros
            if (op[0] === "+") m |= efecto; else if (op[0] === "-") m &= ~efecto; else m = (m & ~masc) | efecto;
          });
        });
        return m;
      };
    }
    function prueba(a) {
      if (a[0] === "!") return !prueba(a.slice(1));
      const nodo = r => { const x = resolver(r); return x.nodo || null; };
      if (a.length === 0) return false;
      if (a.length === 1) return a[0] !== "";
      if (a.length === 2) {
        const n = nodo(a[1]);
        switch (a[0]) {
          case "-e": return !!n;
          case "-f": return !!n && n.t === "f";
          case "-d": return !!n && n.t === "d";
          case "-r": return !!n && puede(n, "r");
          case "-w": return !!n && puede(n, "w");
          case "-x": return !!n && puede(n, "x");
          case "-s": return !!n && tam(n) > 0;
          case "-z": return a[1] === "";
          case "-n": return a[1] !== "";
        }
        return false;
      }
      const x = a[0], y = a[2], nx = parseInt(x, 10), ny = parseInt(y, 10);
      switch (a[1]) {
        case "=": case "==": return x === y;
        case "!=": return x !== y;
        case "-eq": return nx === ny;
        case "-ne": return nx !== ny;
        case "-lt": return nx < ny;
        case "-le": return nx <= ny;
        case "-gt": return nx > ny;
        case "-ge": return nx >= ny;
      }
      return false;
    }
    // Foto de un subárbol, separada del original. La carpeta donde va a caer la copia (si está dentro
    // del origen) queda marcada: al llegar a ella, cp se da cuenta de que se está copiando dentro de sí misma.
    const foto = (n, cae) => (n.t === "d"
      ? { t: "d", m: n.m, fin: n === cae, h: [...n.h.values()].sort((u, v) => comparador("C")(u.n, v.n)).map(h => [h.n, foto(h, cae)]) }
      : { t: "f", m: n.m, c: n.c, tar: n.tar, gz: n.gz });
    // Pega una foto dentro de padre. Mezcla con una carpeta que ya exista. Devuelve false si se topó consigo misma.
    function pegar(f, padre, nombre) {
      let n = nombre === null ? padre : padre.h.get(nombre);
      if (f.t !== "d") {
        if (!n) n = nodoNuevo(padre, nombre, "f", f.m, quien());
        n.c = f.c;
        if (f.tar) { n.tar = f.tar; n.gz = f.gz; } else { delete n.tar; delete n.gz; }
        tocar(n);
        return true;
      }
      if (!n) n = nodoNuevo(padre, nombre, "d", f.m, quien());
      for (const par of f.h) { if (!pegar(par[1], n, par[0])) return false; }   // como cp: al toparse consigo misma deja lo que faltaba
      return !f.fin;
    }
    function copiarOMover(nombre, a, io) {
      const p = opciones(nombre, a, nombre === "cp" ? "rRafivpn" : "fivn", { recursive: "r", force: "f", interactive: "i", "no-clobber": "n" }, io);
      if (p.mal) return 1;
      const rec = p.o.r || p.o.R || p.o.a, r = p.r;
      if (!r.length) { io.err(nombre + ": missing file operand\n" + INTENTA(nombre)); return 1; }
      if (r.length === 1) { io.err(nombre + ": missing destination file operand after " + q1(r[0]) + "\n" + INTENTA(nombre)); return 1; }
      const destino = r[r.length - 1], origenes = r.slice(0, -1), d = resolver(destino);
      const aCarpeta = !!d.nodo && d.nodo.t === "d";
      if (origenes.length > 1 && !aCarpeta) { io.err(nombre + ": target " + q1(destino) + ": " + (d.nodo ? ERR.ENOTDIR : ERR[d.err || "ENOENT"]) + "\n"); return 1; }
      let cod = 0;
      if (nombre === "cp" && p.o.n) io.err("cp: warning: behavior of -n is non-portable and may change in future; use --update=none instead\n");
      origenes.forEach(origen => {
        const mal = m => { io.err(nombre + ": " + m + "\n"); cod = 1; };
        const o = resolver(origen);
        if (o.err) return mal("cannot stat " + q1(origen) + ": " + ERR[o.err]);
        const esDir = o.nodo.t === "d";
        if (nombre === "cp" && esDir && !rec) return mal("-r not specified; omitting directory " + q1(origen));
        // Un destino con barra final dice "esto es una carpeta": si no existe, un archivo no puede caer ahí.
        if (!d.nodo && d.padre && /\/$/.test(destino) && !esDir) {
          return mal((nombre === "cp" ? "cannot create regular file " + q1(destino) : "cannot move " + q1(origen) + " to " + q1(destino)) + ": " + ERR.ENOTDIR);
        }
        const corto = base(origen), punto = corto === "." || corto === "..";   // carpeta/. quiere decir "lo que hay dentro"
        const fin = aCarpeta ? unir(destino, corto) : destino;
        const f = !aCarpeta ? d : punto ? { nodo: d.nodo, padre: d.nodo.padre || d.nodo, nombre: d.nodo.n } : { nodo: d.nodo.h.get(corto), padre: d.nodo, nombre: corto };
        const queNoPudo = nombre === "cp" ? "cannot create " + (esDir ? "directory " : "regular file ") + q1(fin) : "cannot move " + q1(origen) + " to " + q1(fin);
        if (!f.padre) return mal(queNoPudo + ": " + ERR[d.err || "ENOENT"]);
        if (nombre === "mv" && punto) return mal("cannot move " + q1(origen) + " to " + q1(fin) + ": Device or resource busy");
        if (f.nodo === o.nodo && !(nombre === "cp" && punto && aCarpeta && d.nodo !== o.nodo)) return mal(q1(origen) + " and " + q1(fin) + " are the same file");
        if (f.nodo && f.nodo.t === "d" && !esDir) return mal("cannot overwrite directory " + q1(fin) + " with non-directory" + (nombre === "cp" ? " " + q1(origen) : ""));
        if (f.nodo && f.nodo.t !== "d" && esDir) return mal("cannot overwrite non-directory " + q1(fin) + " with directory " + q1(origen));
        if (nombre === "cp" && !puede(o.nodo, "r")) return mal("cannot open " + q1(origen) + " for reading: " + ERR.EACCES);
        const dondeCae = aCarpeta ? d.nodo : f.padre;
        if (!puede(dondeCae, "w") || (nombre === "mv" && !puede(o.padre, "w"))) return mal(queNoPudo + ": " + ERR.EACCES);
        if (f.nodo && f.nodo.t !== "d" && p.o.n) { if (nombre === "mv") mal("not replacing " + q1(fin)); return; }   // -n: no pisa lo que ya existe
        if (f.nodo && f.nodo.t !== "d" && p.o.i) {
          io.err(NOTA(nombre + " -i preguntaría antes de sobrescribir " + fin + " y aquí no se puede contestar, así que no se tocó."));
          cod = 1;
          return;
        }
        if (nombre === "mv") {
          if (esDir && dentroDe(dondeCae, o.nodo)) return mal("cannot move " + q1(origen) + " to a subdirectory of itself, " + q1(fin));
          if (f.nodo && f.nodo.t === "d" && f.nodo.h.size) return mal("cannot move " + q1(origen) + " to " + q1(fin) + ": Directory not empty");
          o.padre.h.delete(o.nombre); tocar(o.padre);
          o.nodo.n = f.nombre; o.nodo.padre = f.padre;
          f.padre.h.set(f.nombre, o.nodo); tocar(f.padre);
          if (dentroDe(S.cwdNodo, o.nodo)) S.cwd = rutaDe(S.cwdNodo);
          if (p.o.v) io.out("renamed " + q1(origen) + " -> " + q1(fin) + "\n");
          return;
        }
        if (f.nodo && !esDir && !puede(f.nodo, "w")) return mal("cannot create regular file " + q1(fin) + ": " + ERR.EACCES);
        const imagen = foto(o.nodo, esDir && dentroDe(dondeCae, o.nodo) ? dondeCae : null);
        const completa = punto && aCarpeta ? pegar(imagen, d.nodo, null) : pegar(imagen, f.padre, f.nombre);
        if (!completa) mal("cannot copy a directory, " + q1(origen) + ", into itself, " + q1(fin));
        if (p.o.v) {
          const lista = (f, de, a) => { io.out(q1(de) + " -> " + q1(a) + "\n"); if (f.t === "d" && !f.fin) f.h.forEach(par => lista(par[1], unir(de, par[0]), unir(a, par[0]))); };
          lista(imagen, origen, fin);
        }
      });
      return cod;
    }
    function apt(a, io) {
      const sub = a[0], resto = a.slice(1).filter(x => x[0] !== "-");
      const LEE = "Reading package lists... Done\nBuilding dependency tree... Done\nReading state information... Done\n";
      const sinPermiso = () => { io.err("E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\nE: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?\n"); return 100; };
      if (!sub) { io.out("apt 2.7.14 (amd64)\nUsage: apt [options] command\n\nMost used commands:\n  update - update list of available packages\n  install - install packages\n  remove - remove packages\n  search - search in package descriptions\n  upgrade - upgrade the system by installing/upgrading packages\n"); return 0; }
      if (sub === "update") {
        if (!S.root) { io.err("Reading package lists... Done\nE: Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)\nE: Unable to lock directory /var/lib/apt/lists/\n"); return 100; }
        S.aptAlDia = true;
        io.out("Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease\nGet:2 http://archive.ubuntu.com/ubuntu noble-updates InRelease [126 kB]\nGet:3 http://security.ubuntu.com/ubuntu noble-security InRelease [126 kB]\nFetched 252 kB in 1s (311 kB/s)\n" + LEE + "All packages are up to date.\n");
        return 0;
      }
      if (sub === "upgrade") {
        if (!S.root) return sinPermiso();
        io.out(LEE + "Calculating upgrade... Done\n0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.\n");
        return 0;
      }
      if (sub === "search") {
        const q = (resto[0] || "").toLowerCase();
        io.out("Sorting... Done\nFull Text Search... Done\n" + Object.keys(PAQUETES).filter(k => k.indexOf(q) >= 0 || PAQUETES[k][3].toLowerCase().indexOf(q) >= 0)
          .map(k => k + "/noble " + PAQUETES[k][0] + " amd64" + (S.inst.has(k) ? " [installed]" : "") + "\n  " + PAQUETES[k][3] + "\n\n").join(""));
        return 0;
      }
      if (sub === "list") {
        io.out("Listing... Done\n" + ["bash", "coreutils", "nano", "python3", "sudo", "tar"].concat([...S.inst]).sort().map(k => k + "/noble,now " + (PAQUETES[k] ? PAQUETES[k][0] : "1.0") + " amd64 [installed]\n").join(""));
        return 0;
      }
      if (sub === "install" || sub === "remove" || sub === "purge") {
        if (!resto.length) { io.out(LEE + "0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.\n"); return 0; }
        if (!S.root) return sinPermiso();
        const desconocido = resto.find(k => !PAQUETES[k]);
        if (desconocido) {
          io.out(LEE);
          io.err("E: Unable to locate package " + desconocido + "\n" + NOTA("en la terminal de práctica solo existen estos paquetes: " + Object.keys(PAQUETES).join(", ") + ". En un Linux real hay miles; ahí ese mensaje quiere decir que el nombre está mal escrito o que falta sudo apt update."));
          return 100;
        }
        let s = LEE;
        // Tamaños como los escribe apt: kB con un decimal o con coma de millares, MB de 10 000 kB en adelante.
        const enKb = x => { const m = /^([\d.,]+) (kB|MB)$/.exec(x); return parseFloat(m[1].replace(/,/g, "")) * (m[2] === "MB" ? 1000 : 1); };
        const tam = n => n >= 10000 ? (n / 1000).toFixed(1) + " MB" : n >= 1000 ? Math.round(n).toString().replace(/(\d)(\d{3})$/, "$1,$2") + " kB" : n >= 100 ? Math.round(n) + " kB" : n.toFixed(1) + " kB";
        const suma = (lista, i) => lista.length === 1 ? PAQUETES[lista[0]][i] : tam(lista.reduce((n, k) => n + enKb(PAQUETES[k][i]), 0));
        const arq = k => (k === "cowsay" ? "all" : "amd64");
        const BASE = "(Reading database ... 74938 files and directories currently installed.)\n", MANUALES = "Processing triggers for man-db (2.12.0-4build2) ...\n";
        if (sub === "install") {
          const nuevos = resto.filter((k, i) => !S.inst.has(k) && resto.indexOf(k) === i);
          resto.filter(k => S.inst.has(k)).forEach(k => { s += k + " is already the newest version (" + PAQUETES[k][0] + ").\n"; });
          if (nuevos.length) {
            const total = suma(nuevos, 1);
            s += "The following NEW packages will be installed:\n  " + nuevos.join(" ") + "\n0 upgraded, " + nuevos.length + " newly installed, 0 to remove and 0 not upgraded.\n" +
              "Need to get " + total + " of archives.\nAfter this operation, " + suma(nuevos, 2) + " of additional disk space will be used.\n";
            nuevos.forEach((k, i) => {
              const v = PAQUETES[k];
              s += "Get:" + (i + 1) + " http://archive.ubuntu.com/ubuntu noble/" + (/^(tree|cowsay|sl)$/.test(k) ? "universe" : "main") + " amd64 " + k + " " + arq(k) + " " + v[0] + " [" + v[1] + "]\n";
            });
            s += "Fetched " + total + " in 1s (" + total + "/s)\n";
            nuevos.forEach((k, i) => {
              const v = PAQUETES[k];
              s += "Selecting previously unselected package " + k + ".\n" + (i === 0 ? BASE : "") + "Preparing to unpack .../" + (nuevos.length > 1 ? i + "-" : "") + k + "_" + v[0].replace(/^\d+:/, "") + "_" + arq(k) + ".deb ...\nUnpacking " + k + " (" + v[0] + ") ...\n";
            });
            nuevos.forEach(k => {
              s += "Setting up " + k + " (" + PAQUETES[k][0] + ") ...\n";
              S.inst.add(k);
              ["/usr/bin", "/bin"].forEach(r => { const bin = resolver(r); if (bin.nodo && !bin.nodo.h.has(k)) nodoNuevo(bin.nodo, k, "f", 0o755, "root"); });
            });
            s += MANUALES;
          } else s += "0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.\n";
        } else {
          const puestos = resto.filter((k, i) => S.inst.has(k) && resto.indexOf(k) === i);
          resto.filter(k => !S.inst.has(k)).forEach(k => { s += "Package '" + k + "' is not installed, so not removed\n"; });
          if (puestos.length) {
            s += "The following packages will be REMOVED:\n  " + puestos.join(" ") + "\n0 upgraded, 0 newly installed, " + puestos.length + " to remove and 0 not upgraded.\n" +
              "After this operation, " + suma(puestos, 2) + " disk space will be freed.\n" + BASE;
            puestos.forEach(k => { s += "Removing " + k + " (" + PAQUETES[k][0] + ") ...\n"; S.inst.delete(k); ["/usr/bin", "/bin"].forEach(r => { const bin = resolver(r); if (bin.nodo) bin.nodo.h.delete(k); }); });
            s += MANUALES;
          } else s += "0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.\n";
        }
        io.out(s);
        return 0;
      }
      io.err("E: Invalid operation " + sub + "\n");
      return 100;
    }
    function tar(a, io) {
      let letras = "", archivo = null, enCarpeta = null;
      const miembros = [];
      const LARGAS = { "--create": "c", "--extract": "x", "--get": "x", "--list": "t", "--gzip": "z", "--gunzip": "z", "--verbose": "v" };
      for (let i = 0; i < a.length; i++) {
        const x = a[i];
        if (x.slice(0, 2) === "--" && x.length > 2) {
          const m = /^--(file|directory)(?:=([\s\S]*))?$/.exec(x);
          if (m) {
            const valor = m[2] !== undefined ? m[2] : a[++i];
            if (m[1] === "file") { letras += "f"; archivo = valor; } else { letras += "C"; enCarpeta = valor; }
          }
          else if (LARGAS[x]) letras += LARGAS[x];
          else { io.err("tar: unrecognized option '" + x + "'\nTry 'tar --help' or 'tar --usage' for more information.\n"); return 64; }
          continue;
        }
        if (i === 0 || (x[0] === "-" && x.length > 1)) {
          const l = x.replace(/^-/, "");
          letras += l;
          if (l.indexOf("f") >= 0) archivo = a[++i];
          if (l.indexOf("C") >= 0) enCarpeta = a[++i];
        } else miembros.push(x);
      }
      const modo = ["c", "x", "t"].filter(m => letras.indexOf(m) >= 0);
      if (modo.length !== 1) { io.err("tar: You must specify one of the '-Acdtrux', '--delete' or '--test-label' options\nTry 'tar --help' or 'tar --usage' for more information.\n"); return 2; }
      if (!archivo) { io.err(NOTA("falta la opción f con el nombre del paquete, por ejemplo: tar -czf respaldo.tar.gz carpeta")); return 2; }
      const v = letras.indexOf("v") >= 0;
      if (modo[0] === "c") {
        if (!miembros.length) { io.err("tar: Cowardly refusing to create an empty archive\nTry 'tar --help' or 'tar --usage' for more information.\n"); return 2; }
        const entradas = [];
        let falla = false, aviso = false;
        const agregar = (ruta, nodo) => {
          let nombre = ruta;
          const sobra = /^(\/+|(\.\.\/)+)/.exec(nombre);
          if (sobra) { nombre = nombre.slice(sobra[0].length); if (!aviso) { io.err("tar: Removing leading `" + (sobra[0][0] === "/" ? "/" : sobra[0]) + "' from member names\n"); aviso = true; } }
          if (nombre === "") return;
          if (nodo.t === "d") {
            nombre = nombre.replace(/\/+$/, "") + "/";
            entradas.push({ ruta: nombre, t: "d", m: nodo.m });
            [...nodo.h.keys()].sort(comparador("C")).forEach(h => agregar(unir(ruta.replace(/\/+$/, ""), h), nodo.h.get(h)));
          } else entradas.push({ ruta: nombre, t: "f", m: nodo.m, c: nodo.c });
        };
        const d = resolver(archivo);
        if ((d.err && !d.padre) || (d.nodo && d.nodo.t === "d") || (d.nodo ? !puede(d.nodo, "w") : !puede(d.padre, "w"))) {
          io.err("tar (child): " + archivo + ": Cannot open: " + (d.nodo && d.nodo.t === "d" ? ERR.EISDIR : d.err && !d.padre ? ERR[d.err] : ERR.EACCES) + "\ntar (child): Error is not recoverable: exiting now\n");
          return 2;
        }
        miembros.forEach(m => {
          const x = resolver(m);
          if (x.err) { io.err("tar: " + m + ": Cannot stat: " + ERR[x.err] + "\n"); falla = true; return; }
          agregar(m, x.nodo);
        });
        const n = d.nodo || nodoNuevo(d.padre, d.nombre, "f", 0o644, quien());
        n.tar = entradas;
        n.gz = letras.indexOf("z") >= 0;
        n.c = "(paquete tar con " + entradas.length + (entradas.length === 1 ? " elemento" : " elementos") + "; su contenido real son datos comprimidos)\n";
        tocar(n);
        if (v) io.out(entradas.map(e => e.ruta + "\n").join(""));
        if (falla) { io.err("tar: Exiting with failure status due to previous errors\n"); return 2; }
        return 0;
      }
      const x = resolver(archivo);
      if (x.err || x.nodo.t === "d") {
        const motivo = archivo + ": Cannot open: " + (x.err ? ERR[x.err] : ERR.EISDIR) + "\n";
        io.err(letras.indexOf("z") >= 0 ? "tar (child): " + motivo + "tar (child): Error is not recoverable: exiting now\ntar: Child returned status 2\ntar: Error is not recoverable: exiting now\n"
          : "tar: " + motivo + "tar: Error is not recoverable: exiting now\n");
        return 2;
      }
      if (!x.nodo.tar || (letras.indexOf("z") >= 0 && !x.nodo.gz)) {
        io.err(letras.indexOf("z") >= 0 ? "\ngzip: stdin: not in gzip format\ntar: Child returned status 1\ntar: Error is not recoverable: exiting now\n" : "tar: This does not look like a tar archive\ntar: Exiting with failure status due to previous errors\n");
        return 2;
      }
      // Nombres después del paquete: solo esos miembros. Uno que no esté es un error (y no un destino, como en cp).
      const pedidos = miembros.map(m => m.replace(/\/+$/, ""));
      const esDe = (e, m) => e.ruta === m || e.ruta === m + "/" || e.ruta.indexOf(m + "/") === 0;
      const elegidas = pedidos.length ? x.nodo.tar.filter(e => pedidos.some(m => esDe(e, m))) : x.nodo.tar;
      const ausentes = pedidos.filter(m => !x.nodo.tar.some(e => esDe(e, m)));
      const quejas = () => { ausentes.forEach(m => io.err("tar: " + m + ": Not found in archive\n")); if (ausentes.length) io.err("tar: Exiting with failure status due to previous errors\n"); };
      if (modo[0] === "t") {
        quejas();
        io.out(elegidas.map(e => (v ? (e.t === "d" ? "d" : "-") + "rwxrwxrwx".split("").map((c, i) => ((e.m >> (8 - i)) & 1 ? c : "-")).join("") + " ana/ana " + String(e.t === "d" ? 0 : bytes(e.c)).padStart(9) + " 2026-03-03 10:15 " : "") + e.ruta + "\n").join(""));
        return ausentes.length ? 2 : 0;
      }
      let raizDestino = S.cwdNodo;
      if (enCarpeta) {
        const c = resolver(enCarpeta);
        if (c.err || c.nodo.t !== "d") { io.err("tar: " + enCarpeta + ": Cannot open: " + ERR[c.err || "ENOTDIR"] + "\ntar: Error is not recoverable: exiting now\n"); return 2; }
        raizDestino = c.nodo;
      }
      let cod = ausentes.length ? 2 : 0;
      elegidas.forEach(e => {
        let n = raizDestino;
        const partes = e.ruta.split("/").filter(t => t !== "" && t !== "." && t !== "..");
        for (let i = 0; i < partes.length; i++) {
          const ultimo = i === partes.length - 1;
          let h = n.h.get(partes[i]);
          if (!h) {
            if (!puede(n, "w")) { io.err("tar: " + e.ruta + ": Cannot open: Permission denied\n"); cod = 2; return; }
            h = nodoNuevo(n, partes[i], ultimo && e.t === "f" ? "f" : "d", ultimo ? e.m : 0o755, quien());
          }
          if (ultimo && e.t === "f" && h.t === "f") { h.c = e.c; h.m = e.m; tocar(h); }
          n = h;
        }
        if (v) io.out(e.ruta + "\n");
      });
      if (ausentes.length) quejas(); else if (cod) io.err("tar: Exiting with failure status due to previous errors\n");
      return cod;
    }

    /* ----- lo que usa la página ----- */
    const sinColor = s => s.replace(/\u0001.|\u0002/g, "");
    // Como bash: si la primera palabra de un comando es un alias, se cambia por su valor antes de interpretar el renglón.
    // (Solo en lo que se escribe en la terminal; dentro de un script los alias no cuentan.)
    function conAlias(linea) {
      if (!Object.keys(S.alias).length) return linea;
      const SIGUE = /^(then|do|else|elif|if|while|until|!|\{)$/;
      let res = "", i = 0, inicio = true;
      while (i < linea.length) {
        const c = linea[i];
        if (inicio) {
          if (/\s/.test(c)) { res += c; i++; continue; }
          const m = /^[^\s;|&()<>'"\\$`#=]+(?=$|[\s;|&()<>])/.exec(linea.slice(i));
          if (m && SIGUE.test(m[0])) { res += m[0]; i += m[0].length; continue; }
          inicio = false;
          if (m && Object.prototype.hasOwnProperty.call(S.alias, m[0])) { res += S.alias[m[0]]; i += m[0].length; continue; }
        }
        if (c === "'") { const j = linea.indexOf("'", i + 1), fin = j < 0 ? linea.length : j + 1; res += linea.slice(i, fin); i = fin; continue; }
        if (c === '"') { let j = i + 1; while (j < linea.length && linea[j] !== '"') j += linea[j] === "\\" ? 2 : 1; res += linea.slice(i, j + 1); i = j + 1; continue; }
        if (c === "\\") { res += linea.slice(i, i + 2); i += 2; continue; }
        if (c === "#" && (i === 0 || /\s/.test(linea[i - 1]))) { const j = linea.indexOf("\n", i); if (j < 0) { res += linea.slice(i); break; } res += linea.slice(i, j); i = j; continue; }
        if (c === ";" || c === "|" || c === "&" || c === "(" || c === "\n") inicio = true;
        res += c; i++;
      }
      return res;
    }
    function ejecutar(entrada) {
      const r = { salida: "", codigo: 0, limpiar: false, abrir: null, salir: false, continua: false };
      let texto = S.pendiente !== null ? S.pendiente + "\n" + entrada : entrada;
      // Una barra invertida al final del renglón quiere decir «sigue en el siguiente»: bash muestra > y espera.
      if (S.interactivo && /(?:^|[^\\])(?:\\\\)*\\$/.test(texto)) { S.pendiente = texto; r.continua = true; return r; }
      // En una terminal, bash trata el signo ! de forma especial: !! repite el comando anterior y
      // !texto busca en el historial. Dentro de comillas simples no pasa nada; dentro de dobles, sí.
      if (S.pendiente === null && S.interactivo && texto.indexOf("!") >= 0) {
        let res = "", comilla = "", cambio = false, falla = null;
        for (let i = 0; i < texto.length && !falla; i++) {
          const c = texto[i], d = texto[i + 1];
          if (c === "\\" && comilla !== "'") { res += c + (d || ""); i++; }
          else if ((c === "'" || c === '"') && (comilla === "" || comilla === c)) { comilla = comilla ? "" : c; res += c; }
          // Como en bash: un # que empieza palabra, fuera de comillas, corta la búsqueda en el historial (lo demás es comentario).
          else if (c === "#" && comilla === "" && (i === 0 || /[\s;&|()<>]/.test(texto[i - 1]))) { res += texto.slice(i); break; }
          else if (c === "!" && comilla !== "'" && d !== undefined && !/[\s=("]/.test(d)) {
            // !! es el último comando; !5, el número 5 de history; !-2, el penúltimo; !ls, el último que empieza con ls; !$, su último argumento.
            const ref = /^!(?:!|\$|-?\d+|[^\s"';&|<>()!$]+)/.exec(texto.slice(i)), h = S.hist, t = ref ? ref[0].slice(1) : "";
            const hallado = !ref ? undefined : t === "!" ? h[h.length - 1] : t === "$" ? (h.length ? h[h.length - 1].trim().split(/\s+/).pop() : undefined)
              : /^-\d+$/.test(t) ? h[h.length + +t] : /^\d+$/.test(t) ? h[+t - 1] : h.slice().reverse().find(x => x.indexOf(t) === 0);
            if (hallado === undefined) falla = /^![^\s"']*/.exec(texto.slice(i))[0];
            else { res += hallado; i += ref[0].length - 1; cambio = true; }
          } else res += c;
        }
        if (falla) { r.salida = "bash: " + falla + ": event not found\n"; r.codigo = S.ult = 1; S.ultimaSalida = r.salida; S.usados = new Set(); return r; }
        if (cambio) { texto = res; r.salida += texto + "\n"; }
      }
      let arbol;
      try { arbol = analizar(S.interactivo ? conAlias(texto) : texto); }
      catch (e) {
        const nota = e instanceof NoSoportado ? notaDe(e) : null;
        if (!nota && !(e instanceof ErrorSintaxis)) throw e;
        if (!nota && e.incompleto && S.interactivo) { S.pendiente = texto; r.continua = true; return r; }
        S.pendiente = null;
        if (texto.trim() !== "") S.hist.push(unRenglon(texto));
        r.salida += nota || "bash: " + e.message + "\n";
        r.codigo = S.ult = 2;
        S.ultimaSalida = r.salida; S.usados = new Set();
        return r;
      }
      S.pendiente = null;
      if (texto.trim() === "") return r;
      // Un comando de varios renglones se guarda en uno solo, con ; donde hace falta (no después de do, then, | ...).
      // El ~/.bashrc de Ubuntu trae HISTCONTROL=ignoreboth: no se guarda un comando igual al anterior ni uno que empieza con espacio.
      const paraHist = unRenglon(texto);
      if (!S.interactivo || (!/^\s/.test(paraHist) && S.hist[S.hist.length - 1] !== paraHist)) S.hist.push(paraHist);
      S.usados = new Set(); S.vueltas = 0; S.pasos = 0; S.ciclos = 0; S.senal = r; S.prof = 0; S.ultimaLinea = texto;
      const escribe = s => { r.salida += s; if (r.salida.length > 200000) throw new Limite(); };
      const io = { in: null, out: escribe, err: escribe, tty: true };
      try { r.codigo = correrLista(arbol, io); }
      catch (e) {
        if (e instanceof Salida) { r.codigo = e.codigo; r.salir = true; }
        else if (e instanceof Limite) {
          if (r.salida.length > 200000) r.salida = r.salida.slice(0, 200000).replace(/[^\n]*$/, "");
          r.salida += NOTA("se detuvo: el comando no terminaba o producía demasiado texto. En un Linux real se detiene con Ctrl+C.");
          r.codigo = 130;
        }
        else if (e instanceof Corte) { r.salida += "bash: " + e.tipo + ": only meaningful in a `for', `while', or `until' loop\n"; r.codigo = 0; }
        else if (e instanceof NoSoportado) { r.salida += notaDe(e); r.codigo = 2; }
        else if (e instanceof ErrorBash) { r.salida += "bash: " + e.mensaje + "\n"; r.codigo = 1; }
        else throw e;
      }
      S.ult = r.codigo;
      S.senal = null;
      S.ultimaSalida = sinColor(r.salida);
      return r;
    }
    // Un comando de varios renglones se guarda en uno solo: con ; donde hace falta (no después de do, then, | …),
    // sin la barra invertida de continuación y sin meter un ; dentro de un texto entre comillas.
    function unRenglon(texto) {
      let res = "", comilla = "";
      for (let i = 0; i < texto.length; i++) {
        const c = texto[i];
        if (c === "\\" && comilla !== "'") { if (texto[i + 1] === "\n") i++; else { res += c + (texto[i + 1] || ""); i++; } continue; }
        if ((c === "'" || c === '"') && (comilla === "" || comilla === c)) comilla = comilla ? "" : c;
        if (c !== "\n") { res += c; continue; }
        if (comilla) { res += " "; continue; }
        res = res.replace(/\s+$/, "");
        while (/[ \t]/.test(texto[i + 1] || "")) i++;
        res += /(?:^|\s)(?:do|then|else)$|[|&]$/.test(res) ? " " : "; ";
      }
      return res;
    }
    const rutaCorta = () => (S.cwd === CASA ? "~" : S.cwd.indexOf(CASA + "/") === 0 ? "~" + S.cwd.slice(CASA.length) : S.cwd);
    // Revisa un objetivo (campo meta de una pregunta) contra el estado actual. Tiene dos partes:
    // el resultado (qué archivos hay, qué se imprimió, dónde se terminó) y la forma (con qué comando se hizo).
    function revisar(meta, conForma) {
      const abs = p => (p[0] === "/" ? p : CASA + "/" + p);
      const nodo = p => { const antes = S.root; S.root = true; const x = resolver(abs(p)); S.root = antes; return x.nodo || null; };
      // Los espacios al final de un renglón no se ven y los deja el teclado del celular: no cuentan.
      // …ni los renglones vacíos del final (un Enter de más en nano), ni que falte el último salto: en pantalla no se ven.
      const sinColas = t => String(t).replace(/[ \t]+$/gm, "").replace(/\n+$/, "");
      // En lo que se imprime tampoco cuenta cómo se repartió en renglones: ls acomoda distinto según el ancho de la pantalla.
      const palabras = t => String(t).split(/\s+/).filter(Boolean).join(" ");
      // Para «contiene» tampoco cuentan los renglones vacíos: en nano es fácil dejar uno con un Enter de más.
      const compacto = t => sinColas(t).replace(/\n{2,}/g, "\n");
      const todos = (lista, f) => (lista || []).every(f);
      const pares = (obj, f) => Object.keys(obj || {}).every(k => f(nodo(k), obj[k]));
      const resultado = todos(meta.existe, p => !!nodo(p)) && todos(meta.noExiste, p => !nodo(p)) &&
        todos(meta.esDir, p => { const n = nodo(p); return !!n && n.t === "d"; }) &&
        todos(meta.esArchivo, p => { const n = nodo(p); return !!n && n.t === "f"; }) &&
        pares(meta.contenido, (n, v) => !!n && n.t === "f" && sinColas(n.c) === sinColas(v)) &&
        pares(meta.contiene, (n, v) => !!n && n.t === "f" && compacto(n.c).indexOf(compacto(v)) >= 0) &&
        pares(meta.modo, (n, v) => !!n && (n.m & 0o777).toString(8).padStart(3, "0") === String(v)) &&
        (meta.cwd === undefined || S.cwd === meta.cwd) &&
        (meta.salida === undefined || [].concat(meta.salida).some(v => palabras(S.ultimaSalida) === palabras(v))) &&   // una lista: vale cualquiera
        (meta.salidaContiene === undefined || S.ultimaSalida.indexOf(meta.salidaContiene) >= 0) &&
        todos(meta.instalado, c => S.inst.has(c));
      if (!resultado || !conForma) return resultado;
      // Si se pide usar un comando, tiene que haber terminado bien: un error que por casualidad traiga el texto no cuenta.
      const debeSalirBien = meta.exito === undefined ? !!meta.usa : meta.exito;
      return (!debeSalirBien || S.ult === 0) && todos(meta.usa, c => S.usados.has(c)) && todos(meta.hizo, c => S.vistos.has(c)) &&
        (meta.linea === undefined || new RegExp(meta.linea).test(S.ultimaLinea));
    }
    const cumple = meta => revisar(meta, true);
    // El resultado ya está, pero no se hizo como pide la tarea (por ejemplo, con echo en vez del comando pedido).
    // No aplica si el objetivo no trae ninguna condición de resultado, ni cuando lo impreso es un mensaje de error
    // que por casualidad trae el texto buscado.
    const DE_RESULTADO = ["existe", "noExiste", "esDir", "esArchivo", "contenido", "contiene", "modo", "cwd", "salida", "salidaContiene", "instalado"];
    const casi = meta => DE_RESULTADO.some(k => meta[k] !== undefined) &&
      !((meta.salida !== undefined || meta.salidaContiene !== undefined) && S.ult !== 0) &&
      !revisar(meta, true) && revisar(meta, false) && !!(meta.usa || meta.hizo || meta.linea || meta.exito);
    // Autocompletar con Tab: nombres de comandos al inicio y rutas en lo demás.
    function completar(texto) {
      // Dónde empieza la palabra que se está escribiendo. Dentro de unas comillas abiertas, los espacios no la cortan.
      let ini = 0, comilla = "";
      for (let i = 0; i < texto.length; i++) {
        const c = texto[i];
        if (comilla) { if (c === comilla) comilla = ""; else if (c === "\\" && comilla === '"') i++; }
        else if (c === "\\") i++;
        else if (c === "'" || c === '"') comilla = c;
        else if (/[\s|;&<>]/.test(c)) ini = i + 1;
      }
      const palabra = texto.slice(ini), antes = texto.slice(0, ini);
      if (comilla && palabra[0] !== comilla) return { texto, opciones: [] };
      const limpia = comilla ? palabra.slice(1) : palabra.replace(/\\(.)/g, "$1");
      const esComando = !comilla && /(^\s*|[|;&]\s*|^\s*sudo\s+)$/.test(antes) && limpia.indexOf("/") < 0;
      // Después de cd o rmdir solo tiene sentido ofrecer carpetas (así completa bash en Ubuntu).
      const orden = (/(?:^|[|;&])\s*(?:sudo\s+)?([^\s|;&]+)\s[^|;&]*$/.exec(antes) || [])[1], soloCarpetas = orden === "cd" || orden === "rmdir";
      let candidatos;
      if (esComando) {
        candidatos = Object.keys(CMD).filter(c => /^[a-z]/.test(c) && typeof CMD[c] === "function" && (!PAQUETES[c] || S.inst.has(c)) && c.indexOf(limpia) === 0).sort().map(c => ({ t: c, fin: " " }));
      } else {
        const corte = limpia.lastIndexOf("/"), dir = corte >= 0 ? limpia.slice(0, corte + 1) : "", pre = limpia.slice(corte + 1);
        const x = resolver(dir === "" ? "." : dir.replace(/^~(?=\/)/, CASA));
        if (x.err || x.nodo.t !== "d" || !puede(x.nodo, "r")) return { texto, opciones: [] };
        candidatos = [...x.nodo.h.values()].filter(h => h.n.indexOf(pre) === 0 && (pre[0] === "." || h.n[0] !== ".") && (!soloCarpetas || h.t === "d")).sort((u, v) => cmp(u.n, v.n))
          .map(h => ({ t: dir + h.n, fin: h.t === "d" ? "/" : " ", n: h.n + (h.t === "d" ? "/" : "") }));
      }
      if (!candidatos.length) return { texto, opciones: [] };
      // Entre comillas el nombre va tal cual; fuera, con una barra invertida delante de cada carácter especial.
      const esc = s => (comilla ? s : s.replace(/([ '"$&()*;<>?\[\\`|!])/g, "\\$1").replace(/^(#|~(?!\/))/, "\\$1"));
      const pon = s => antes + comilla + esc(s);
      if (candidatos.length === 1) return { texto: pon(candidatos[0].t) + (candidatos[0].fin === "/" ? "/" : comilla + " "), opciones: [] };
      let comun = candidatos[0].t;
      candidatos.forEach(c => { while (c.t.indexOf(comun) !== 0) comun = comun.slice(0, -1); });
      return { texto: pon(comun), opciones: comun.length > limpia.length ? [] : candidatos.map(c => c.n || c.t) };
    }
    function guardar(ruta, texto, comoRoot) {
      const antes = S.root;
      S.root = !!comoRoot;   // nano abierto con sudo guarda como administrador
      try {
        const x = resolver(ruta);
        if (x.nodo && x.nodo.t === "d") return false;
        if (!x.nodo && !x.padre) return false;
        if (x.nodo ? !puede(x.nodo, "w") : !puede(x.padre, "w")) return false;
        const n = x.nodo || nodoNuevo(x.padre, x.nombre, "f", 0o644, quien());
        n.c = texto;
        delete n.tar;
        tocar(n);
        return true;
      } finally { S.root = antes; }
    }

    construir();
    return {
      ejecutar, cumple, casi, completar, guardar,
      prompt: () => (S.pendiente !== null ? "> " : USUARIO + "@" + EQUIPO + ":" + rutaCorta() + "$ "),
      ruta: rutaCorta,
      cwd: () => S.cwd,
      historial: () => S.hist.slice(),
      cancelar: () => { S.pendiente = null; },
      columnas: n => { S.columnas = Math.max(20, n | 0); },
      comandos: () => Object.keys(CMD).filter(c => /^[a-z]/.test(c) && typeof CMD[c] === "function").sort(),
      // Para las pruebas: qué comandos usó el último renglón, qué hay instalado y cómo quedó una ruta.
      usados: () => [...S.usados],
      instalados: () => [...S.inst],
      estado: ruta => {
        const antes = S.root; S.root = true;
        const x = resolver(ruta[0] === "/" ? ruta : CASA + "/" + ruta);
        S.root = antes;
        return x.nodo ? { t: x.nodo.t, m: (x.nodo.m & 0o777).toString(8).padStart(3, "0"), c: x.nodo.t === "f" ? x.nodo.c : null } : null;
      },
    };
  }

  global.PASO_TERMINAL = {
    crear, sinColor: s => String(s).replace(/\u0001.|\u0002/g, ""), C1, C0, USUARIO, EQUIPO, CASA,
    // El manual resumido, para el índice de comandos de la pestaña Chuletas.
    manual: () => Object.keys(MANUAL).sort().map(k => ({ nombre: k, que: MANUAL[k][0], uso: MANUAL[k][1], opciones: MANUAL[k][2], ejemplos: MANUAL[k][3] })),
  };
})(typeof window !== "undefined" ? window : this);
