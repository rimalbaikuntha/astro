/* ============================================================
   test/run.js — a tiny harness so the site's own .js files can
   be exercised without Node.  Run it with the JScript host that
   ships with Windows:

       cscript //Nologo //E:JScript test\run.js  <test-file> ...

   JScript is ES3 with pieces of ES5, so the few array and string
   methods the site relies on are shimmed here first.  Nothing in
   this file is served to a browser.
   ============================================================ */

/* ---------- ES5 shims JScript lacks ---------- */
if (!Array.prototype.forEach) {
  Array.prototype.forEach = function (fn, th) {
    for (var i = 0; i < this.length; i++) fn.call(th, this[i], i, this);
  };
}
if (!Array.prototype.map) {
  Array.prototype.map = function (fn, th) {
    var o = []; for (var i = 0; i < this.length; i++) o[i] = fn.call(th, this[i], i, this); return o;
  };
}
if (!Array.prototype.filter) {
  Array.prototype.filter = function (fn, th) {
    var o = []; for (var i = 0; i < this.length; i++) if (fn.call(th, this[i], i, this)) o.push(this[i]); return o;
  };
}
if (!Array.prototype.reduce) {
  Array.prototype.reduce = function (fn, acc) {
    var i = 0; if (arguments.length < 2) { acc = this[0]; i = 1; }
    for (; i < this.length; i++) acc = fn(acc, this[i], i, this); return acc;
  };
}
if (!Array.prototype.indexOf) {
  Array.prototype.indexOf = function (v) {
    for (var i = 0; i < this.length; i++) if (this[i] === v) return i; return -1;
  };
}
if (!Array.prototype.some) {
  Array.prototype.some = function (fn, th) {
    for (var i = 0; i < this.length; i++) if (fn.call(th, this[i], i, this)) return true; return false;
  };
}
if (!Array.prototype.every) {
  Array.prototype.every = function (fn, th) {
    for (var i = 0; i < this.length; i++) if (!fn.call(th, this[i], i, this)) return false; return true;
  };
}
if (!Array.isArray) { Array.isArray = function (v) { return Object.prototype.toString.call(v) === '[object Array]'; }; }
if (!String.prototype.trim) { String.prototype.trim = function () { return this.replace(/^\s+|\s+$/g, ''); }; }
if (!Date.now) { Date.now = function () { return new Date().getTime(); }; }
if (!Object.keys) {
  Object.keys = function (o) { var k = []; for (var p in o) if (o.hasOwnProperty(p)) k.push(p); return k; };
}
if (!Math.trunc) { Math.trunc = function (x) { return x < 0 ? Math.ceil(x) : Math.floor(x); }; }

/* ---------- a console, and a module loader ---------- */
var FSO = new ActiveXObject('Scripting.FileSystemObject');
var ROOT = FSO.GetParentFolderName(FSO.GetParentFolderName(WScript.ScriptFullName));

var console = {
  log: function () {
    var a = [];
    for (var i = 0; i < arguments.length; i++) a.push(String(arguments[i]));
    WScript.Echo(a.join(' '));
  }
};
console.error = console.log;

var window = this;          /* the site's modules close over `window` */

/* The site's files are UTF-8 and full of Devanagari, which
   FileSystemObject cannot decode; ADODB.Stream can. */
function read(rel) {
  var path = FSO.BuildPath(ROOT, rel.replace(/\//g, '\\'));
  if (!FSO.FileExists(path)) { throw new Error('no such file: ' + path); }
  var st = new ActiveXObject('ADODB.Stream');
  st.Type = 2; st.Charset = 'utf-8';
  st.Open(); st.LoadFromFile(path);
  var src = st.ReadText();
  st.Close();
  if (src.charCodeAt(0) === 0xFEFF) src = src.substring(1);
  return src;
}

function load(rel) { eval(read(rel)); }

/* ---------- assertions ---------- */
var FAILS = 0, CHECKS = 0;

function pad(s, n) { s = String(s); while (s.length < n) s += ' '; return s; }
function lpad(s, n) { s = String(s); while (s.length < n) s = ' ' + s; return s; }

function ok(label, cond, detail) {
  CHECKS++;
  if (!cond) FAILS++;
  console.log('  ' + (cond ? 'ok  ' : 'FAIL') + '  ' + pad(label, 40) + (detail || ''));
}

/* compares two angles in degrees, tolerance in arcseconds */
function near(label, got, want, tolArcsec) {
  var d = got - want;
  while (d > 180) d -= 360; while (d < -180) d += 360;
  d = Math.abs(d) * 3600;
  ok(label, d <= tolArcsec,
     'got ' + lpad(got.toFixed(6), 12) + '  want ' + lpad(want.toFixed(6), 12) +
     '  diff ' + lpad(d.toFixed(2), 8) + '"  tol ' + tolArcsec + '"');
}

function eq(label, got, want) {
  ok(label, got === want, 'got ' + got + '  want ' + want);
}

function head(t) { console.log(''); console.log('--- ' + t + ' ---'); }

/* ---------- run whatever was named on the command line ---------- */
var args = WScript.Arguments;
if (args.length === 0) { console.log('usage: run.js <test file> ...'); WScript.Quit(2); }
for (var a = 0; a < args.length; a++) {
  console.log('===== ' + args(a) + ' =====');
  load(args(a));
}

console.log('');
console.log(FAILS ? (FAILS + ' of ' + CHECKS + ' CHECKS FAILED')
                  : ('all ' + CHECKS + ' checks passed'));
WScript.Quit(FAILS ? 1 : 0);
