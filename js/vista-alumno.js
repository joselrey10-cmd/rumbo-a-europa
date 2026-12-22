/*
  VISTA DE ALUMNO (14-dic-2026, pedido del profe)
  -----------------------------------------------
  Desde el panel del profe, «👁 Vista de alumno» deja recorrer la web como la ve un alumno de un grupo
  (P5A, P5B, P6A, P6B), con o sin adaptación curricular, para ver cómo quedan las pantallas.
  - NO se envía nada a la hoja de Google: todas las llamadas al Apps Script se responden aquí mismo con
    datos vacíos (solo se deja pasar la de los textos editados, que es de solo lectura).
  - «🔓 Todo abierto» salta los candados (SA cerradas, orden de retos, Piensa una a una, códigos).
    «🔒 Como el alumnado» enseña solo lo que hoy tiene abierto el alumnado (js/sa-abiertas.js).
  - Al entrar se guarda una copia de lo que había en este navegador y se deja limpio; al pulsar
    «Salir de la vista» se recupera tal cual. Si se cierra el navegador sin salir, a las 4 horas se recupera solo.
  - Se carga el PRIMERO de todos los scripts en index.html y en piensa/*.html.
*/
window.VistaAlumno = (function () {
  "use strict";
  const ESTADO = "rumbo-vista-alumno";
  const COPIA = "rumbo-vista-copia";
  const PROG = "rumbo-vista-progreso";
  const HORAS = 4;
  const enPiensa = /\/piensa\//.test(location.pathname);
  const raiz = enPiensa ? "../index.html" : "index.html";
  const GRUPOS = ["P5A", "P5B", "P6A", "P6B"];
  // 22-dic: «nombresGrupo» ya no pasa: con la lista real del grupo, el desplegable borraba «Alumno de prueba»
  // (no está en la lista) y Programa pedía el nombre en vez de abrir la pantalla.
  const SOLO_LECTURA = ["textos"];
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const leerJSON = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  const ponerJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  /* ---------- Entrar y salir ---------- */
  function restaurar() {
    const copia = leerJSON(COPIA);
    try {
      localStorage.clear();
      if (copia) Object.keys(copia).forEach((k) => { try { localStorage.setItem(k, copia[k]); } catch (e) {} });
    } catch (e) {}
  }
  function entrar(clase, adaptado, todo) {
    clase = GRUPOS.indexOf(clase) >= 0 ? clase : "P5A";
    if (!leerJSON(ESTADO)) {
      // Copia de todo lo que hay en este navegador (se devuelve al salir).
      const copia = {};
      try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); copia[k] = localStorage.getItem(k); } } catch (e) {}
      try { localStorage.clear(); localStorage.setItem(COPIA, JSON.stringify(copia)); }
      catch (e) { restaurar(); alert("No se ha podido preparar la vista de alumno (el navegador no tiene sitio). Prueba en otra ventana."); return; }
    } else {
      // Cambiar de grupo o de adaptación: se empieza de cero, pero se conserva la copia original.
      const copia = localStorage.getItem(COPIA);
      try { localStorage.clear(); localStorage.setItem(COPIA, copia); } catch (e) {}
    }
    const nombre = adaptado ? "Alumno de prueba (ACI)" : "Alumno de prueba";
    const usuario = "vista.alumno";
    ponerJSON(ESTADO, { clase, adaptado: !!adaptado, todo: !!todo, hasta: Date.now() + HORAS * 3600e3 });
    ponerJSON("rumbo-sesion-alumno", { token: "vista-alumno", usuario, nombre, clase, adaptado: !!adaptado });
    try { localStorage.setItem("rumbo-sesion-requiere", "si"); } catch (e) {}
    ponerJSON("rumbo-a-europa-v1", { alumno: { nombre, usuario, clase } });
    ir("");
  }
  function salir() {
    restaurar();
    ir("profe");
  }

  // Vuelve a cargar la web principal (portada o #profe) para que ninguna pantalla conserve datos en memoria.
  function ir(hash) {
    if (enPiensa) { location.href = raiz + (hash ? "#" + hash : ""); return; }
    history.replaceState(null, "", location.pathname + location.search + (hash ? "#" + hash : ""));
    location.reload();
  }

  /* ---------- ¿Estamos en la vista? ---------- */
  let est = leerJSON(ESTADO);
  if (est && !(est.hasta > Date.now())) { restaurar(); est = null; }   // caducada: se devuelve todo
  const activa = !!est;
  if (activa) {
    window.VISTA_ALUMNO = true;
    window.VISTA_TODO = !!est.todo;
    if (est.todo) {
      // Candados de SA abiertos (aunque js/sa-abiertas.js los ponga después).
      const fijo = { SA_ABIERTAS: ["SA1", "SA2", "SA3"], EXTRATIC_ABIERTO: true, PIENSA_CERRADAS: [], PIENSA_TRIMESTRES_ABIERTOS: [1, 2, 3] };
      Object.keys(fijo).forEach((k) => { try { Object.defineProperty(window, k, { configurable: true, get: () => fijo[k], set: () => {} }); } catch (e) {} });
    }
    instalarFetch();
    // El panel del profe no funciona dentro de la vista: ir a #profe es salir de ella.
    if (location.hash === "#profe") salir();
    window.addEventListener("hashchange", () => { if (location.hash === "#profe") salir(); });
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", alCargar); else alCargar();
  }

  /* ---------- Respuestas falsas del Apps Script (nada llega a la hoja) ---------- */
  function progreso() { return leerJSON(PROG) || {}; }
  function estadoCadena(sec, total) {
    total = Number(total) || 10;
    const hechos = (progreso()[sec] || []).map(Number);
    if (est.todo) return { desbloqueado: total, completados: hechos, abiertos: Array.from({ length: total }, (_, i) => i) };
    let d = 0; while (hechos.indexOf(d) >= 0) d++;
    const r = { desbloqueado: d, completados: hechos };
    if (sec === "programa") {
      const ab = [];
      for (let i = 0; i < total; i++) if (i % 10 === 0 || hechos.indexOf(i) >= 0 || hechos.indexOf(i - 1) >= 0) ab.push(i);
      r.abiertos = ab;
    }
    return r;
  }
  function respuesta(c) {
    const a = c.accion || "";
    const s = leerJSON("rumbo-sesion-alumno") || {};
    switch (a) {
      case "alumnoSesion": return { ok: true, valida: true, requiere: true, alumno: { usuario: s.usuario, nombre: s.nombre, clase: s.clase, adaptado: !!s.adaptado } };
      case "alumnoEntrar": case "alumnoDirecto": return { ok: true, token: s.token, usuario: s.usuario, nombre: s.nombre, clase: s.clase, adaptado: !!s.adaptado };
      case "nombresGrupo": return { ok: true, nombres: [] };   // sin lista: se queda «Alumno de prueba» escrito
      case "comprobarAlumno": return { ok: true, enLista: false };
      case "alumnoResultados": return { ok: true, cab: [], fila: [], adaptado: !!s.adaptado };
      case "alumnoAvisos": return { ok: true, avisos: [] };
      case "autoevalEstado": return est.todo ? { ok: false } : { ok: true, etapas: [] };
      case "progresoLeer": return { ok: true, estado: "" };
      case "retoCadena": {
        const sec = c.secuencia, i = Number(c.indice);
        if (c.op === "completar" && sec) {
          const p = progreso(); p[sec] = p[sec] || [];
          if (p[sec].indexOf(i) < 0) p[sec].push(i);
          ponerJSON(PROG, p);
          return Object.assign({ ok: true, siguiente: i + 1 }, estadoCadena(sec, c.total));
        }
        if (c.op === "desbloquear") return { ok: true };
        return Object.assign({ ok: true }, estadoCadena(sec, c.total));
      }
      default: return { ok: true, vista: true };
    }
  }
  function instalarFetch() {
    const orig = window.fetch ? window.fetch.bind(window) : null;
    window.fetch = function (url, op) {
      const u = String(url && url.url ? url.url : url || "");
      if (!/script\.google(usercontent)?\.com/.test(u)) return orig ? orig(url, op) : Promise.reject(new Error("fetch"));
      let c = {};
      try { c = JSON.parse((op && op.body) || "{}") || {}; } catch (e) {}
      if (SOLO_LECTURA.indexOf(c.accion) >= 0 && orig) return orig(url, op);
      const texto = JSON.stringify(respuesta(c));
      return new Promise((ok) => setTimeout(() => ok(new Response(texto, { status: 200, headers: { "Content-Type": "application/json" } })), 120));
    };
    if (navigator.sendBeacon) {
      const b = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = (url, d) => (/script\.google/.test(String(url)) ? true : b(url, d));
    }
  }

  /* ---------- Barra «Vista de alumno · Salir» ---------- */
  function alCargar() {
    // El botón «Salir» del alumno (js/salir.js) también sale de la vista.
    const fijar = () => { if (window.SalirAlumno && !window.SalirAlumno._vista) { window.SalirAlumno.salir = salir; window.SalirAlumno._vista = true; } };
    fijar(); setTimeout(fijar, 500);
    const st = document.createElement("style");
    st.textContent = `#vista-barra{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:100000;display:flex;flex-wrap:wrap;align-items:center;gap:8px;
      background:#14225a;color:#fff;padding:8px 12px;border-radius:14px;box-shadow:0 6px 22px rgba(0,0,0,.35);font:600 .95rem/1.3 system-ui,sans-serif;max-width:calc(100vw - 24px)}
      #vista-barra b{color:#ffd54a}#vista-barra button,#vista-barra select{font:inherit;border:0;border-radius:10px;padding:6px 10px;cursor:pointer;background:#fff;color:#14225a}
      #vista-barra .vb-salir{background:#ff6b5a;color:#fff}#vista-barra .vb-min{background:transparent;color:#fff;padding:4px 6px}
      #vista-barra.min>:not(.vb-ojo):not(.vb-min){display:none}
      body{padding-bottom:70px}`;
    document.head.appendChild(st);
    const d = document.createElement("div"); d.id = "vista-barra"; d.setAttribute("role", "region"); d.setAttribute("aria-label", "Vista de alumno");
    d.innerHTML = `<span class="vb-ojo">👁 <b>Vista de alumno</b></span>
      <select class="vb-grupo" aria-label="Grupo">${GRUPOS.map((g) => `<option${g === est.clase ? " selected" : ""}>${g}</option>`).join("")}</select>
      <button type="button" class="vb-ac" aria-pressed="${!!est.adaptado}" title="Con o sin adaptación curricular">${est.adaptado ? "♿ Con adaptación" : "Sin adaptación"}</button>
      <button type="button" class="vb-todo" aria-pressed="${!!est.todo}" title="Abrir todo o ver solo lo que hoy tiene abierto el alumnado">${est.todo ? "🔓 Todo abierto" : "🔒 Como el alumnado"}</button>
      <span style="opacity:.8;font-weight:500">No se envía nada a la hoja</span>
      <button type="button" class="vb-salir">Salir de la vista</button>
      <button type="button" class="vb-min" title="Encoger o desplegar la barra">▾</button>`;
    document.body.appendChild(d);
    d.querySelector(".vb-grupo").onchange = (e) => entrar(e.target.value, est.adaptado, est.todo);
    d.querySelector(".vb-ac").onclick = () => entrar(est.clase, !est.adaptado, est.todo);
    d.querySelector(".vb-todo").onclick = () => entrar(est.clase, est.adaptado, !est.todo);
    d.querySelector(".vb-salir").onclick = salir;
    d.querySelector(".vb-min").onclick = (e) => { d.classList.toggle("min"); e.target.textContent = d.classList.contains("min") ? "▴" : "▾"; };
  }

  /* ---------- Ventana para elegir desde el panel del profe ---------- */
  function elegir(grupo) {
    let w = document.getElementById("vista-elegir");
    if (w) w.remove();
    w = document.createElement("dialog"); w.id = "vista-elegir";
    w.style.cssText = "border:0;border-radius:18px;padding:22px 24px;max-width:440px;font:500 1rem/1.5 system-ui,sans-serif;color:#14225a";
    w.innerHTML = `<form method="dialog">
      <h3 style="margin:0 0 6px">👁 Vista de alumno</h3>
      <p style="margin:0 0 14px">Recorre la web como la ve un alumno. <b>No se envía nada a la hoja</b> ni se tocan las notas.
        Al salir, este navegador vuelve a estar como antes.</p>
      <label style="display:block;margin-bottom:10px">Grupo
        <select name="g" style="font:inherit;margin-left:6px">${GRUPOS.map((g) => `<option${g === grupo ? " selected" : ""}>${g}</option>`).join("")}</select></label>
      <label style="display:block;margin-bottom:8px"><input type="checkbox" name="ac"> Con adaptación curricular (ACI)</label>
      <label style="display:block;margin-bottom:16px"><input type="checkbox" name="todo" checked> Abrir todo (saltar candados de SA y de orden)</label>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button value="no" class="btn sec">Cancelar</button><button value="si" class="btn">Entrar como alumno</button></div></form>`;
    document.body.appendChild(w);
    w.addEventListener("close", () => {
      if (w.returnValue === "si") { const f = w.querySelector("form"); entrar(f.g.value, f.ac.checked, f.todo.checked); }
      w.remove();
    });
    w.showModal();
  }

  return { activa: () => activa, elegir, entrar, salir, estado: () => est };
})();
