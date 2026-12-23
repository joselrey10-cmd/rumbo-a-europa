/*
  PINICRATCH · ENTREGAR UN RETO
  -----------------------------
  - pinicratch/?reto=B1 … B6 (6.º) o P1 … P4 (5.º) (desde la ficha del reto en Programa): barra con «Comprobar» y «Entregar a la profe».
    Comprobar = corrige el proyecto con pinicratch-rubricas.js y enseña qué falta en cada ruta.
    Entregar  = guarda el .sb3 en el Drive del cole (accion «guardarProyecto» del script) y envía la nota del indicador
                de programación (fila normal de Resultados, Personaje «Pinicratch»). El script solo la apunta si es mejor
                que la que ya tenía y si el profe no ha puesto la suya.
  - pinicratch/?abrir=profe: el panel del profe deja el proyecto en localStorage («pinicratch-abrir») y aquí se carga.
*/
(function () {
  "use strict";
  const RETOS = {
    B1: "El nombre de mi país cobra vida", B2: "Mi guía turístico", B3: "Entrevista para La Piña 3.0",
    B4: "La sintonía de Europa", B5: "EuroRuta 1: preparamos el equipaje", B6: "EuroRuta 2: ¡despegamos!",
    // 5.º · 3.er trimestre (js/pinicratch-retos5.js)
    P1: "Un nombre de país cobra vida", P2: "Pini saluda en otro idioma", P3: "Letras en fiesta", P4: "Postal animada de Europa"
  };
  const q = new URLSearchParams(location.search);
  const reto = (q.get("reto") || "").toUpperCase();
  const abrir = q.get("abrir");
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const leer = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  const destino = (id) => `Programación · ${/^P/.test(id) ? "Pinicratch" : "Scratch"} ${id} · ${RETOS[id]}`.slice(0, 60);

  function vm() { return window.pinicratchVM; }
  function cuandoVM(fn) {
    const listo = () => { const v = vm(); return v && v.runtime && v.runtime.targets && v.runtime.targets.length; };
    const esperar = () => { if (listo()) setTimeout(fn, 400); else setTimeout(esperar, 250); };
    if (vm()) esperar(); else window.addEventListener("pinicratch-vm", esperar, { once: true });
  }
  function proyecto() { return JSON.parse(vm().toJSON()); }

  /* ---------- Barra superior ---------- */
  function barra(html) {
    const b = document.createElement("div");
    b.className = "pc-barra"; b.innerHTML = html;
    document.body.appendChild(b);
    return b;
  }
  function panel(html) {
    let p = document.querySelector(".pc-panel");
    if (!p) { p = document.createElement("div"); p.className = "pc-panel"; p.setAttribute("role", "dialog"); document.body.appendChild(p); }
    p.innerHTML = `<button class="pc-cerrar" aria-label="Cerrar">✕</button>${html}`;
    p.hidden = false;
    p.querySelector(".pc-cerrar").onclick = () => { p.hidden = true; };
    return p;
  }
  function informe(r) {
    const rutas = r.rutas.map((ru) => `<div class="pc-ruta ${ru.completa ? "ok" : ""}"><b>${ru.completa ? "✓" : "○"} Ruta ${esc(ru.nombre.toLowerCase())}</b><ul>${ru.items.map((it) => `<li class="${it.ok ? "ok" : "no"}">${it.ok ? "✓" : "✗"} ${esc(it.texto)}</li>`).join("")}</ul></div>`).join("");
    return `<p class="pc-nota">Nota del indicador <b>${esc(r.indicador)}</b>: <span class="pc-num">${r.nota}</span>/5 <small>(${esc(r.ruta === "Sin completar" ? "ruta sencilla sin completar" : "ruta " + r.ruta.toLowerCase() + " completa")})</small></p>
      <p class="pc-ayuda">Las rutas se suman: sencilla completa = 3, con la intermedia = 4, con la avanzada = 5. Lo demás (idioma, licencias, trabajo en equipo…) lo valora tu profe.</p>${rutas}`;
  }

  /* ---------- Envío a la hoja ---------- */
  async function llamar(cuerpo) {
    const R = window.REGISTRO || {};
    if (!R.url) throw new Error("La web no tiene configurada la hoja de notas.");
    const r = await fetch(R.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(cuerpo) });
    return (await r.text()).trim();
  }
  function enBase64(buf) {
    const b = new Uint8Array(buf); let s = "";
    for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s);
  }
  async function entregar(btn) {
    const s = leer("rumbo-sesion-alumno");
    if (!s || !s.token) {
      panel(`<h3>Antes, entra en Rumbo a Europa</h3><p>Para entregar, abre <a href="../#programa" target="_blank">Rumbo a Europa</a>, entra con tu nombre y tu contraseña y vuelve a pulsar «Entregar». No cierres esta pestaña: no perderás tu proyecto.</p>`);
      return;
    }
    const r = window.PinicratchRubricas.corregir(reto, proyecto());
    btn.disabled = true;
    const p = panel(`<h3>Entregando…</h3><p>Guardando tu proyecto para tu profe. Espera un momento.</p>`);
    try {
      const sb3 = await vm().saveProjectSb3();
      const buf = await sb3.arrayBuffer();
      if (buf.byteLength > 20 * 1024 * 1024) throw new Error("El proyecto es demasiado grande (más de 20 MB). Quita sonidos o imágenes muy grandes.");
      const base = { token: s.token, usuario: s.usuario, nombre: s.nombre, clase: s.clase };
      let id = "";
      const t1 = await llamar(Object.assign({ accion: "guardarProyecto", reto, b64: enBase64(buf) }, base));
      let j1 = null; try { j1 = JSON.parse(t1); } catch (e) {}
      if (j1 && j1.sesion) throw new Error("Tu sesión ha caducado: vuelve a entrar en Rumbo a Europa con tu contraseña.");
      if (j1 && j1.ok) id = j1.id;
      // Hoja con el script antiguo (no conoce «guardarProyecto» y contesta «ok»): no se envía la nota para no pisar la del profe.
      if (!j1 && t1 === "ok") throw new Error("Tu profe todavía tiene que actualizar la hoja de notas para recibir entregas de Pinicratch. De momento, guarda tu proyecto con Archivo → Guardar en tu ordenador.");
      // Si la hoja todavía no sabe guardar proyectos, la nota se envía igual.
      const resumen = r.rutas.map((ru) => `${ru.nombre} ${ru.hechas}/${ru.items.length}`).join(", ");
      const t2 = await llamar(Object.assign({
        fecha: new Date().toISOString(), destino: destino(reto), ciudad: RETOS[reto].slice(0, 40), estrellas: "", bloques: r.bloques, intentos: "",
        personaje: "Pinicratch", programa: `Entrega Pinicratch · Ruta ${r.ruta.toLowerCase()} · ${resumen}${id ? " · Proyecto: " + id : ""}`.slice(0, 490),
        indicador: r.indicador, valoracion: r.nota
      }, base));
      if (t2 === "sesion" || /"sesion"\s*:\s*true/.test(t2)) throw new Error("Tu sesión ha caducado: vuelve a entrar en Rumbo a Europa con tu contraseña.");
      if (t2 !== "ok") throw new Error("La hoja no ha contestado bien. Vuelve a intentarlo en un momento.");
      p.innerHTML = "";
      panel(`<h3>✓ Entregado a tu profe</h3>${id ? "" : `<p class="pc-ayuda">Tu nota ha llegado, pero tu profe todavía no puede guardar el archivo. Guárdalo también con Archivo → Guardar en tu ordenador.</p>`}${informe(r)}
        <p class="pc-ayuda">Cuenta tu mejor entrega: puedes mejorarlo y volver a entregar. Si tu profe pone su nota, vale la suya. Vuelve a la ficha del reto en Rumbo a Europa para el billete de salida y «He terminado el reto».</p>`);
    } catch (e) {
      panel(`<h3>No se ha podido entregar</h3><p>${esc(e.message || "Comprueba la conexión y vuelve a intentarlo.")}</p><p class="pc-ayuda">Mientras tanto, guarda tu proyecto con Archivo → Guardar en tu ordenador.</p>`);
    } finally { btn.disabled = false; }
  }

  /* ---------- Modo reto ---------- */
  function modoReto() {
    const b = barra(`<span class="pc-tit"><b>Reto ${esc(reto)}</b> · ${esc(RETOS[reto])}</span>
      <button type="button" class="pc-btn sec" id="pc-comprobar">🔍 Comprobar</button>
      <button type="button" class="pc-btn sec" id="pc-pista">💡 Pista</button>
      <button type="button" class="pc-btn" id="pc-entregar">📤 Entregar a la profe</button>`);
    // Pistas (pinicratch-pistas.js): consejo al comprobar y 💡 en 3 niveles para la ruta que toca.
    const PP = () => window.PinicratchPistas;
    let nivel = 0, rutaPista = -1, ultimaNota = -1, sinAvanzar = 0;
    const bp = b.querySelector("#pc-pista");
    b.querySelector("#pc-comprobar").onclick = () => {
      if (!vm()) return;
      const r = window.PinicratchRubricas.corregir(reto, proyecto());
      const hechas = r.rutas.reduce((s, x) => s + x.hechas, 0);
      sinAvanzar = hechas <= ultimaNota ? sinAvanzar + 1 : 0; ultimaNota = Math.max(ultimaNota, hechas);
      bp.classList.toggle("parpadea", sinAvanzar >= 1 && !!PP() && !!PP().queFalta(r));
      panel(`<h3>¿Cómo va tu reto ${esc(reto)}?</h3>${PP() ? PP().consejo(reto, r) : ""}${informe(r)}`);
    };
    bp.onclick = () => {
      if (!vm() || !PP()) return;
      const r = window.PinicratchRubricas.corregir(reto, proyecto()), f = PP().queFalta(r);
      const k = f ? f.ruta : 3;
      if (k !== rutaPista) { rutaPista = k; nivel = 0; }
      nivel = Math.min(3, nivel + 1);
      bp.classList.remove("parpadea");
      bp.textContent = nivel < 3 && f ? `💡 Pista (${nivel + 1}/3)` : "💡 Pista";
      panel(PP().pista(reto, r, nivel));
    };
    b.querySelector("#pc-entregar").onclick = (e) => { if (vm()) entregar(e.currentTarget); };
    document.title = `Reto ${reto} · Pinicratch`;
  }

  /* ---------- Modo profe: abrir el proyecto entregado ---------- */
  function modoProfe() {
    const d = leer("pinicratch-abrir");
    if (!d || !d.b64) { barra(`<span class="pc-tit">No hay ningún proyecto para abrir. Vuelve al panel y pulsa «Abrir en Pinicratch».</span>`); return; }
    barra(`<span class="pc-tit">👀 <b>${esc(d.titulo || "Proyecto entregado")}</b></span>`);
    cuandoVM(() => {
      const bin = atob(d.b64), buf = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      vm().loadProject(buf.buffer).then(() => { try { localStorage.removeItem("pinicratch-abrir"); } catch (e) {} if (reto && window.PinicratchRubricas) { const r = window.PinicratchRubricas.corregir(reto, proyecto()); panel(`<h3>Corrección automática</h3>${informe(r)}`); } })
        .catch(() => panel(`<h3>No se ha podido abrir</h3><p>El archivo no parece un proyecto de Scratch o Pinicratch.</p>`));
    });
  }

  /* ---------- Modo fácil (adaptación curricular): ?facil=1 ---------- */
  function modoFacil() {
    document.body.classList.add("pc-facil");
    const b = barra(`<span class="pc-tit">🐿️ <b>Pinicratch fácil</b></span><button type="button" class="pc-btn sec" id="pc-ayuda">❓ ¿Cómo se hace?</button>`);
    const ayuda = () => panel(`<h3>¿Cómo se hace?</h3><ol class="pc-pasos">
        <li>Pulsa <b>Eventos</b> (amarillo) y arrastra <b>«al hacer clic en 🏁»</b> a la zona blanca.</li>
        <li>Pulsa <b>Movimiento</b> (azul) y engancha <b>«mover 10 pasos»</b> debajo.</li>
        <li>Pulsa la <b>bandera verde</b> 🏁 encima de Pini. ¡Pini se mueve!</li>
        <li>Prueba más: <b>Apariencia</b> (Pini habla, cambia de disfraz) y <b>Control</b> (repetir).</li></ol>
        <p class="pc-ayuda">Para guardar: Archivo → Guardar en tu ordenador.</p>`);
    b.querySelector("#pc-ayuda").onclick = ayuda;
    document.title = "Pinicratch fácil";
    try { if (!localStorage.getItem("pinicratch-facil-visto")) { ayuda(); localStorage.setItem("pinicratch-facil-visto", "1"); } } catch (e) { ayuda(); }
  }

  /* ---------- Guardado automático y recuperación (22-dic) ----------
     Si el alumno ha entrado en Rumbo a Europa, su proyecto se guarda solo cada 30 s (si ha cambiado) y al cambiar de pestaña,
     en el Drive del cole (acciones «borradorGuardar» / «borradorLeer» del script) y, si cabe, también en este navegador.
     Al abrir Pinicratch (en este u otro ordenador) se recupera el más reciente: borrador o, si no hay, su última entrega.
     Un borrador por alumno y reto (?reto=B1…, P1…; sin reto = LIBRE, modo fácil = FACIL). */
  const clave = reto && RETOS[reto] ? reto : (q.get("facil") === "1" ? "FACIL" : "LIBRE");
  const sesion = () => { const s = leer("rumbo-sesion-alumno"); return s && s.token ? s : null; };
  const claveLocal = (s) => `pinicratch-borrador-${String(s.usuario || "").toLowerCase()}-${clave}`;
  const hora = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleString("es-ES", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }); };
  let estadoEl = null, ultimoJSON = "", guardando = false, scriptSinBorradores = false;
  function estado(t) {
    if (!estadoEl) {
      let b = document.querySelector(".pc-barra");
      if (!b) b = barra(`<span class="pc-tit">🐿️ <b>Pinicratch</b></span>`);
      estadoEl = document.createElement("span"); estadoEl.className = "pc-guardado"; b.appendChild(estadoEl);
    }
    estadoEl.textContent = t;
  }
  function deB64(b64) { const bin = atob(b64), buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i); return buf.buffer; }
  async function guardarBorrador(forzar) {
    const s = sesion(); if (!s || !vm() || guardando) return;
    let js; try { js = vm().toJSON(); } catch (e) { return; }
    if (!forzar && js === ultimoJSON) return;
    guardando = true;
    try {
      const buf = await (await vm().saveProjectSb3()).arrayBuffer();
      if (buf.byteLength > 20 * 1024 * 1024) { estado("⚠️ Proyecto muy grande: guárdalo en tu ordenador"); return; }
      const b64 = enBase64(buf), fecha = new Date().toISOString();
      try { if (b64.length < 2.5 * 1024 * 1024) localStorage.setItem(claveLocal(s), JSON.stringify({ fecha, b64 })); } catch (e) {}
      if (scriptSinBorradores) { ultimoJSON = js; estado("💾 Guardado en este ordenador " + hora(fecha)); return; }
      estado("💾 Guardando…");
      const t = await llamar({ accion: "borradorGuardar", reto: clave, b64, token: s.token, usuario: s.usuario });
      let j = null; try { j = JSON.parse(t); } catch (e) {}
      if (j && j.ok) { ultimoJSON = js; estado("💾 Guardado " + hora(j.fecha || fecha)); }
      else if (j && j.sesion) estado("⚠️ Sin guardar: vuelve a entrar en Rumbo a Europa");
      else if (!j && t === "ok") { scriptSinBorradores = true; ultimoJSON = js; estado("💾 Guardado en este ordenador " + hora(fecha)); }
      else estado("⚠️ No se ha podido guardar; se reintentará");
    } catch (e) { estado("⚠️ Sin conexión; se reintentará"); }
    finally { guardando = false; }
  }
  async function recuperar() {
    const s = sesion(); if (!s) return;
    estado("🔄 Buscando tu proyecto…");
    let loc = leer(claveLocal(s)), nube = null;
    try {
      const t = await llamar({ accion: "borradorLeer", reto: clave, token: s.token, usuario: s.usuario });
      const j = JSON.parse(t);
      if (j && j.ok && j.b64) nube = j;
    } catch (e) { /* sin conexión o script antiguo */ }
    const elegido = nube && (!loc || new Date(nube.fecha) >= new Date(loc.fecha)) ? nube : loc && loc.b64 ? loc : null;
    if (!elegido) { ultimoJSON = vm().toJSON(); estado("💾 Tu proyecto se guardará solo"); return; }
    try {
      await vm().loadProject(deB64(elegido.b64));
      ultimoJSON = vm().toJSON();
      estado(`✓ Recuperado (${elegido.tipo === "entrega" ? "tu última entrega" : "guardado"} ${hora(elegido.fecha)})`);
    } catch (e) { estado("⚠️ No se ha podido recuperar tu proyecto"); }
  }
  function autoguardado() {
    if (abrir === "profe" || !sesion()) return;
    cuandoVM(async () => {
      await recuperar();
      setInterval(() => guardarBorrador(false), 30000);
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") guardarBorrador(false); });
    });
  }

  function iniciar() {
    if (abrir === "profe") { modoProfe(); return; }
    if (q.get("facil") === "1") modoFacil();
    else if (RETOS[reto]) modoReto();
    autoguardado();
  }
  // La corrección vive en otro archivo; se carga aquí para no tocar index.html al recompilar.
  const sc = document.createElement("script");
  sc.src = "pinicratch-rubricas.js";
  const sp = document.createElement("script"); sp.src = "pinicratch-pistas.js"; document.head.appendChild(sp);
  sc.onload = () => { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar(); };
  document.head.appendChild(sc);
})();
