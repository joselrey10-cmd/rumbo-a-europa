/*
  PIENSA · EL TRABAJO DE CADA ALUMNO SE GUARDA Y SE RECUPERA EN CUALQUIER ORDENADOR (14-dic)
  -------------------------------------------------------------------------------------------
  Para las paradas de Piensa que no tienen un guardado hecho a medida (todas menos la ITV y facil.html).
  Se carga en piensa/<parada>.html JUSTO DESPUÉS de js/vista-alumno.js (antes del código de la actividad)
  y la página carga al final js/piensa-progreso.js, que es quien lo guarda en este ordenador y en la hoja
  (pestaña «Progreso Piensa», acciones progresoGuardar / progresoLeer del Apps Script: no hace falta cambiarlo).

  Cómo funciona:
  - El orden «al azar» de cada actividad es siempre el mismo para un mismo alumno (Math.random con semilla
    = usuario + parada). Así la página sale igual en cualquier ordenador.
  - Se apunta lo que hace el alumno (cada clic y lo que escribe en las cajas de texto).
  - Al abrir la actividad en otro ordenador se repite todo eso al momento: misiones, respuestas, sellos
    y vídeos marcados quedan como los dejó. La lectura inicial, si ya la había superado, queda abierta.
  - Mientras se consulta la hoja se ve «Recuperando tu trabajo…» para que no empiece de cero sin querer.
*/
(function () {
  "use strict";
  const parada = (location.pathname.split("/").pop() || "").replace(/\.html?$/i, "").replace(/[^a-z0-9-]/gi, "");
  if (!parada || window.PIENSA_ESTADO) return;

  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
  function usuario() {
    const s = leer("rumbo-sesion-alumno", null);
    if (s && s.usuario) return String(s.usuario).trim().toLowerCase();
    const a = (leer("rumbo-a-europa-v1", {}) || {}).alumno || {};
    return a.usuario ? String(a.usuario).trim().toLowerCase() : "sin-sesion";
  }

  // ---- 1. Azar con semilla (mismo orden de preguntas y fichas para cada alumno en cualquier ordenador) ----
  (function () {
    const txt = usuario() + ":" + parada;
    let h = 1779033703 ^ txt.length;
    for (let i = 0; i < txt.length; i++) { h = Math.imul(h ^ txt.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    Math.random = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  })();

  // ---- 2. Dónde está cada elemento: id del antepasado más cercano + posiciones ----
  function ruta(el) {
    const p = [];
    while (el && el !== document.body && el !== document.documentElement && !el.id) {
      const par = el.parentElement; if (!par) return null;
      p.unshift(Array.prototype.indexOf.call(par.children, el));
      el = par;
    }
    if (!el || el === document.documentElement) return null;
    return [el === document.body ? "" : el.id, p];
  }
  function nodo(id, p) {
    let el = id ? document.getElementById(id) : document.body;
    for (const i of p || []) { if (!el) return null; el = el.children[i]; }
    return el || null;
  }

  // Lo que no es trabajo del alumno (barras de la web, vídeos, lectura, enlaces, copiar informe…).
  const FUERA = "#salir-alumno, #lectura, #lect-aviso, #piensa-envio-aviso, #progreso-chip, #memoria-capa, #piensa-cerrada, #acceso-aviso, " +
    "#pv-capa, #ya-hecha, [id^='textos-'], [id^='vista-'], a[href], #copyBtn, #copyMsg, #alNombre, #alCurso";
  const fuera = (el) => !el || !el.closest || !!el.closest(FUERA);

  let log = [];            // [["c", id, [i…]], ["v", id, [i…], texto], ["vid", i, valor]]
  let aplicado = false;     // ya se ha repetido un avance en esta página

  const apuntar = () => { if (window.PiensaProgreso) window.PiensaProgreso.cambio(); };
  function clic(el) {
    if (fuera(el)) return;
    // Clic en una etiqueta de casilla: el navegador hace otro clic en la casilla, que es el que se apunta.
    const lab = el.closest("label");
    if (lab && lab.control && lab.control !== el && !el.closest("input,button,select,textarea")) return;
    const r = ruta(el); if (!r) return;
    log.push(["c", r[0], r[1]]);
    apuntar();
  }
  document.addEventListener("click", (e) => { if (e.isTrusted) clic(e.target); }, true);
  // 22-dic: casilla «Lo he visto» marcada sola al ver el vídeo entero (js/piensa-videos.js).
  document.addEventListener("piensa-clic-auto", (e) => { if (e.detail) clic(e.detail); });
  // Elementos que se activan con Intro o espacio sin ser botones (los botones ya generan un clic).
  document.addEventListener("keydown", (e) => {
    if (!e.isTrusted || (e.key !== "Enter" && e.key !== " ")) return;
    const t = e.target;
    if (!t || !t.closest || t.closest("button, input, select, textarea, a[href], summary")) return;
    if (t.getAttribute("tabindex") == null && t.getAttribute("role") !== "button") return;
    clic(t);
  }, true);
  function valor(e) {
    if (!e.isTrusted) return;
    const t = e.target;
    if (!t || !/^(TEXTAREA|SELECT|INPUT)$/.test(t.tagName) || fuera(t)) return;
    if (t.tagName === "INPUT" && /^(checkbox|radio|button|submit|file)$/i.test(t.type)) return;
    const r = ruta(t); if (!r) return;
    const u = log[log.length - 1];
    if (u && u[0] === "v" && u[1] === r[0] && JSON.stringify(u[2]) === JSON.stringify(r[1])) u[3] = t.value;
    else log.push(["v", r[0], r[1], t.value]);
    apuntar();
  }
  document.addEventListener("input", valor, true);
  document.addEventListener("change", valor, true);

  // ---- 3. Repetir lo que hizo ----
  function hacerClic(el) {
    if (typeof el.click === "function") el.click();
    else el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
  }
  function repetir(lista) {
    for (const x of lista) {
      try {
        if (x[0] === "c") { const el = nodo(x[1], x[2]); if (el) hacerClic(el); }
        else if (x[0] === "v") {
          const el = nodo(x[1], x[2]); if (!el) continue;
          el.value = x[3];
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        } else if (x[0] === "vid") vidAntiguo(x[1], x[2]);
      } catch (err) { console.warn("Piensa · no se pudo repetir un paso", x, err); }
    }
  }
  // Avance guardado con la versión anterior (Contraseñas, 14-dic: solo respuestas de los vídeos).
  function vidAntiguo(i, x) {
    if (typeof VIDS === "undefined" || !VIDS[i] || x == null) return;
    if (VIDS[i].ev) {
      const ta = document.getElementById("rs-" + i);
      if (ta) { ta.value = x; if (typeof evChecks !== "undefined" && evChecks[i]) evChecks[i](true); }
    } else {
      const c = document.getElementById("ck-" + i);
      if (c && !!x !== c.checked) hacerClic(c);
    }
  }

  const CLAVE_LECT = "rumbo-lectura-" + parada;
  const lectOk = () => { try { return sessionStorage.getItem(CLAVE_LECT) === "1"; } catch (e) { return false; } };

  function recoger() { return { v: 2, lect: lectOk(), log: log.slice() }; }

  function aplicar(s) {
    if (!s) return;
    let nuevo = [];
    if (s.v === 1 && s.vids) Object.keys(s.vids).forEach((i) => nuevo.push(["vid", +i, s.vids[i]]));
    else if (s.v === 2 && Array.isArray(s.log)) nuevo = s.log;
    else return;
    // La lectura ya superada: se abre y se vuelve a cargar la página para que las misiones estén abiertas.
    if ((s.lect || s.v === 1) && !lectOk()) {
      try { sessionStorage.setItem(CLAVE_LECT, "1"); location.reload(); return; } catch (e) {}
    }
    // Si lo que ya hay en pantalla es el principio de lo recuperado, se repite solo lo que falta.
    const mismoPrincipio = log.length <= nuevo.length && log.every((x, k) => JSON.stringify(x) === JSON.stringify(nuevo[k]));
    if ((aplicado || log.length) && !mismoPrincipio) { location.reload(); return; }
    const resto = nuevo.slice(log.length);
    log = nuevo.slice();
    aplicado = true;
    repetir(resto);
    if (typeof renderInforme === "function") { try { renderInforme(); } catch (e) {} }
  }

  window.PIENSA_ESTADO = { parada, recoger, aplicar };

  // ---- 4. «Recuperando tu trabajo…» mientras se consulta la hoja ----
  const s = leer("rumbo-sesion-alumno", null);
  if (s && s.token) {
    const capa = document.createElement("div");
    capa.id = "memoria-capa";
    capa.setAttribute("role", "status");
    capa.style.cssText = "position:fixed;inset:0;z-index:9800;display:flex;align-items:center;justify-content:center;background:rgba(20,34,90,.35);font:800 1.2rem/1.3 'Baloo 2','Trebuchet MS',system-ui,sans-serif";
    capa.innerHTML = '<div style="background:#fff;color:#14225a;border:3px solid #14225a;border-radius:16px;padding:18px 26px;box-shadow:0 8px 30px rgba(0,0,0,.25)">⏳ Recuperando tu trabajo…</div>';
    const quitar = () => { capa.remove(); };
    const poner = () => { if (document.body && !document.getElementById("memoria-capa")) document.body.appendChild(capa); };
    if (document.body) poner(); else document.addEventListener("DOMContentLoaded", poner);
    document.addEventListener("piensa-progreso-listo", quitar);
    setTimeout(quitar, 12000);
  }
})();
