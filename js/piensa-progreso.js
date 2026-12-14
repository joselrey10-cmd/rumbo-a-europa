/*
  GUARDAR EL AVANCE DE CADA ALUMNO EN PIENSA (9-dic)
  Una actividad de Piensa que quiera guardar su avance define antes de cargar este archivo:
    window.PIENSA_ESTADO = { parada: "itv", recoger: () => objeto, aplicar: (objeto) => {...} }
  y llama a PiensaProgreso.cambio() cada vez que el alumno hace algo.

  - En este ordenador: localStorage «rumbo-progreso-<parada>:<usuario>». «Salir» no lo borra, y cada
    alumno solo ve el suyo (va con su usuario Educacyl).
  - En la hoja del profe: pestaña «Progreso Piensa» (acciones progresoGuardar / progresoLeer del Apps Script),
    para recuperarlo desde otro ordenador. Solo con la sesión del alumno abierta.
  Al abrir la actividad se recupera lo más reciente de los dos.
*/
(function () {
  "use strict";
  const C = window.PIENSA_ESTADO;
  if (!C || typeof C.recoger !== "function" || typeof C.aplicar !== "function") return;

  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
  const sesion = () => leer("rumbo-sesion-alumno", null);
  function usuario() {
    const s = sesion();
    if (s && s.usuario) return String(s.usuario).trim().toLowerCase();
    const a = (leer("rumbo-a-europa-v1", {}) || {}).alumno || {};
    return a.usuario ? String(a.usuario).trim().toLowerCase() : "";
  }
  const clave = () => "rumbo-progreso-" + C.parada + ":" + (usuario() || "sin-sesion");

  let aplicando = false, tmr = null, pendiente = false;

  function guardarLocal() {
    let st;
    try { st = C.recoger(); } catch (e) { return null; }
    st.t = Date.now();
    try { localStorage.setItem(clave(), JSON.stringify(st)); } catch (e) {}
    return st;
  }

  function aplicar(st) {
    aplicando = true;
    try { C.aplicar(st); } catch (e) { console.warn("Progreso Piensa:", e); }
    aplicando = false;
  }

  // ---- Aviso discreto «Avance guardado» ----
  let chip = null, chipT = null;
  function avisar(txt, malo) {
    if (!chip) {
      chip = document.createElement("div");
      chip.id = "progreso-chip";
      chip.setAttribute("role", "status");
      chip.style.cssText = "position:fixed;left:10px;bottom:10px;z-index:9400;padding:6px 12px;border-radius:999px;font:700 13px/1.2 system-ui,sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.18);transition:opacity .4s";
      document.body.appendChild(chip);
    }
    chip.textContent = txt;
    chip.style.background = malo ? "#fdeaea" : "#e6f4ec";
    chip.style.color = malo ? "#9e0c24" : "#17603a";
    chip.style.border = "2px solid " + (malo ? "#c8102e" : "#2f8f5b");
    chip.style.opacity = "1";
    clearTimeout(chipT);
    chipT = setTimeout(() => { chip.style.opacity = "0"; }, 2600);
  }

  async function subir(st, alSalir) {
    const s = sesion(), R = window.REGISTRO || {};
    if (!st || !s || !s.token || !R.url) return false;
    const body = JSON.stringify({ accion: "progresoGuardar", parada: C.parada, estado: JSON.stringify(st), usuario: s.usuario, token: s.token });
    try {
      const r = await fetch(R.url, { method: "POST", keepalive: !!alSalir && body.length < 60000, headers: { "Content-Type": "text/plain;charset=utf-8" }, body });
      if (alSalir) return true;
      const j = await r.json().catch(() => null);
      if (j && j.ok) { pendiente = false; avisar("💾 Avance guardado"); return true; }
      if (j && j.sesion) avisar("⚠️ Tu sesión ha caducado: tu avance se guarda solo en este ordenador", true);
    } catch (e) {}
    return false;
  }

  function cambio() {
    if (aplicando) return;
    const st = guardarLocal();
    if (!st) return;
    pendiente = true;
    clearTimeout(tmr);
    tmr = setTimeout(() => subir(leer(clave(), null)), 4000);
  }

  function ahora() {
    if (!pendiente) return;
    clearTimeout(tmr);
    pendiente = false;
    subir(guardarLocal(), true);
  }

  window.PiensaProgreso = { cambio, ahora };

  // Antes de salir de la página, cerrar la pestaña o pulsar «Salir», se envía lo último.
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") ahora(); });
  window.addEventListener("pagehide", ahora);
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("#salir-alumno button")) ahora(); }, true);

  // ---- Al abrir: primero lo de este ordenador, luego la hoja (si es más reciente) ----
  const local = leer(clave(), null);
  if (local) aplicar(local);

  // Aviso «piensa-progreso-listo» al terminar de consultar la hoja (js/piensa-memoria.js quita «Recuperando tu trabajo…»).
  const listo = () => { try { document.dispatchEvent(new Event("piensa-progreso-listo")); } catch (e) {} yaHecha(); };

  // 14-dic: actividad hecha antes de que se guardara el avance (o en otro ordenador sin avance guardado):
  // si no hay avance pero su llave ya está en la hoja (notas que el rincón Piensa ha traído), se le dice que no tiene que repetirla.
  function yaHecha() {
    if (leer(clave(), null) || typeof VAL_CFG === "undefined" || !VAL_CFG.pre || document.getElementById("ya-hecha")) return;
    const a = (leer("rumbo-a-europa-v1", {}) || {}).alumno || {}, s = sesion() || {};
    const curso = /6/.test(String(s.clase || a.clase || "")) ? "6" : "5", pre = "piensa-" + curso + "-" + VAL_CFG.pre + "|";
    const v = leer("rumbo-valoraciones-v1", {}) || {};
    const notas = Object.keys(v).filter((k) => k.indexOf(pre) === 0 && v[k] && v[k].nota !== "" && v[k].nota != null).map((k) => k.slice(pre.length) + ": " + String(v[k].nota).replace(".", ","));
    if (!notas.length) return;
    const caja = document.createElement("div");
    caja.id = "ya-hecha";
    caja.setAttribute("role", "status");
    caja.style.cssText = "position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:9450;max-width:min(620px,94vw);padding:14px 18px;border-radius:14px;background:#e6f4ec;color:#17603a;border:3px solid #2f8f5b;box-shadow:0 8px 28px rgba(0,0,0,.22);font:700 1.02rem/1.4 'Baloo 2','Trebuchet MS',system-ui,sans-serif";
    caja.innerHTML = "✅ <b>Ya hiciste esta actividad</b> y tus notas están guardadas para tu profe (" + notas.join(" · ") +
      "). <b>No tienes que repetirla.</b> Si quieres mejorar tu nota, puedes volver a hacerla: desde ahora se guarda todo lo que hagas." +
      '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><a href="../#piensa" style="background:#2f8f5b;color:#fff;border-radius:999px;padding:6px 14px;text-decoration:none">← Volver a Piensa</a>' +
      '<button type="button" style="cursor:pointer;border:2px solid #2f8f5b;background:#fff;color:#17603a;border-radius:999px;padding:5px 14px;font:inherit">Quiero repetirla</button></div>';
    caja.querySelector("button").addEventListener("click", () => caja.remove());
    document.body.appendChild(caja);
  }
  (async function () {
    const s = sesion(), R = window.REGISTRO || {};
    if (!s || !s.token || !R.url) { listo(); return; }
    try {
      const r = await fetch(R.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ accion: "progresoLeer", parada: C.parada, usuario: s.usuario, token: s.token }) });
      const j = await r.json();
      if (!j || !j.ok) { listo(); return; }
      let nube = null;
      try { nube = j.estado ? JSON.parse(j.estado) : null; } catch (e) {}
      const actual = leer(clave(), null);
      if (nube && (!actual || (nube.t || 0) > (actual.t || 0))) {
        try { localStorage.setItem(clave(), JSON.stringify(nube)); } catch (e) {}
        aplicar(nube);
        avisar("💾 Hemos recuperado tu avance");
      } else if (actual && (!nube || (actual.t || 0) > (nube.t || 0))) {
        subir(actual);
      }
    } catch (e) {}
    listo();
  })();
})();
