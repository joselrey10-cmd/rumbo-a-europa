/*
  PINICRAFT (5.º · Programa · 2.º trimestre)
  ------------------------------------------
  Pantalla de juego de las aventuras de js/pinicraft-niveles.js con el motor de js/pinicraft-motor.js.
  - En #programa añade, debajo de las aventuras de los países, el apartado «2.º trimestre»:
      5.º → PiniCraft Aventurero y PiniCraft: El viaje del héroe (10 pantallas cada una).
      6.º → los retos de Scratch (js/scratch-retos.js pinta su parte en el mismo apartado).
  - Rutas: #programa-pinicraft-<aventura>-<pantalla>  (p. ej. #programa-pinicraft-1-3).
  - Cada pantalla superada envía una fila a la hoja (Resultados) con su indicador, como las de los países:
      Actividad «Programación · PiniCraft Aventurero 3. Kinderdijk», Programa = los bloques usados.
  - El avance se guarda en este ordenador y se recupera de la hoja (alumnoResultados) al entrar con contraseña.
  - El viaje del héroe se abre al superar las 10 pantallas de Aventurero y hacer su autoevaluación (window.Autoeval).
  Los dibujos, los niveles y la historia son propios del cole: no se copia ningún juego comercial.
*/
(function () {
  "use strict";
  // Con adaptación curricular (js/adaptacion.js) se juega «PiniCraft fácil» (window.PINICRAFT_AC, 23-dic).
  const AC = !!window.ADAPTADO && !!(window.PINICRAFT_AC || []).length;
  const AVS = (AC ? window.PINICRAFT_AC : window.PINICRAFT) || [];
  const M = window.PiniCraftMotor;
  // El tema de la aventura («mar» en Viaje acuático) pasa a cada pantalla: cambia dibujos, textos de los bloques y avisos.
  [].concat(window.PINICRAFT || [], window.PINICRAFT_AC || []).forEach((av) => av.niveles.forEach((n) => { if (av.tema && !n.tema) n.tema = av.tema; }));
  let temaActual = "tierra";
  const enMar = () => temaActual === "mar";
  if (!AVS.length || !M) return;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const V = () => window.Valoraciones;
  const HASH = /^#programa-pinicraft-(\d+)-(\d+)$/;
  const LOCAL = "rumbo-pinicraft-v1";
  // Si se pone a true, PiniCraft solo se abre cuando el alumno ha terminado las 30 pantallas de los países.
  const ABRIR_TRAS_PAISES = false;

  /* ---------- Alumno, curso y avance ---------- */
  const alumno = () => (V() ? V().alumno() : { nombre: "", usuario: "", clase: "" });
  const curso = () => (V() ? V().curso() : "5º");
  const esQuinto = () => curso() === "5º";
  const quien = () => { const a = alumno(); return (a.usuario || a.nombre || "anonimo").toLowerCase(); };
  function leerLocal() { try { return JSON.parse(localStorage.getItem(LOCAL) || "{}") || {}; } catch (e) { return {}; } }
  function avance() { return leerLocal()[quien()] || {}; }
  function apuntar(clave, est) {
    const o = leerLocal(), u = quien();
    o[u] = o[u] || {};
    o[u][clave] = Math.max(o[u][clave] || 0, est);
    try { localStorage.setItem(LOCAL, JSON.stringify(o)); } catch (e) {}
  }
  const clave = (ai, i) => `${AVS[ai].id}-${i}`;
  const hoja = {};   // claves superadas según la hoja (sesión actual)
  const hecho = (ai, i) => !!avance()[clave(ai, i)] || !!hoja[clave(ai, i)];
  const todasHechas = (ai) => AVS[ai].niveles.every((_, i) => hecho(ai, i));
  function paisesHechos() {
    const N = window.PROG_NIVELES || [], RC = window.RetosCadena;
    let g = {}; try { g = (JSON.parse(localStorage.getItem("rumbo-a-europa-v1") || "{}") || {}).estrellas || {}; } catch (e) {}
    return N.length > 0 && N.every((_, i) => g[i] || (RC && RC.hecho && RC.hecho("programa", i)));
  }
  const aventuraAbierta = (ai) => !!window.VISTA_TODO || (!window.SA || window.SA.pinicraft(ai)) && (ai === 0 ? (!ABRIR_TRAS_PAISES || paisesHechos()) : todasHechas(ai - 1));
  const abierta = (ai, i) => !!window.VISTA_TODO || aventuraAbierta(ai) && (i === 0 || hecho(ai, i) || hecho(ai, i - 1));
  const destinoAv = (av, i) => `Programación · ${av.nombre.replace(/^PiniCraft: /, "")} ${i + 1}. ${av.niveles[i].lugar}`.slice(0, 60);
  const destino = (ai, i) => destinoAv(AVS[ai], i);
  const actividad = (ai, i) => `${AVS[ai].nombre} · ${AVS[ai].niveles[i].lugar}`;
  // ind de la pantalla (PiniCraft fácil) o el de la aventura.
  const indAv = (av, i) => ((av.niveles[i] || {}).ind) || (((window.INDICADOR_PINICRAFT || {})["5º"] || {})[av.id]) || av.indicador;
  const indicadorDe = (ai, i) => indAv(AVS[ai], i == null ? -1 : i);
  // Nota máxima del indicador según la aventura superada (window.TECHO_PINICRAFT de js/indicadores.js, sobre 5).
  const fmtN = (x) => String(x).replace(".", ",");
  function techoTxt(a) {
    const T = window.TECHO_PINICRAFT || {}, t = T[AVS[a] && AVS[a].id];
    if (!t || window.ADAPTADO) return "";
    return `Al superar esta aventura, tu nota de PiniCraft puede llegar hasta ${fmtN(t)} de 5 (un ${fmtN(t * 2)} sobre 10).`;
  }
  const etapa = (ai) => ({ etapa: "prog-" + AVS[ai].id, titulo: `Programa · ${AVS[ai].nombre}`, rincon: `Programa · ${AVS[ai].nombre}`.slice(0, 40), codigos: [...new Set(AVS[ai].niveles.map((_, i) => indicadorDe(ai, i)))] });

  // Actividades para «Mis notas», el Excel del alumno y las insignias (una por aventura).
  if (V() && V().añadirActividades) V().añadirActividades("prog", () => esQuinto() ? [].concat(...AVS.map((av, ai) => av.niveles.map((n, i) => ({
    clave: clave(ai, i), pantalla: "Programación", actividad: actividad(ai, i), destino: destino(ai, i), ciudad: n.lugar, tipo: "fijo", ref: indicadorDe(ai, i)
  })))) : []);
  // Para el panel del profe (js/profe.js, catalogo): las 20 pantallas como actividades de Programa de 5.º.
  const extraAnterior = window.PROG_EXTRA;
  window.PROG_EXTRA = function (c, a) {
    const L = extraAnterior ? extraAnterior(c, a) || [] : [];
    if (c !== "5º" || (a && a.adaptado === true)) return L;
    return L.concat(itemsPanel(window.PINICRAFT || []));
  };
  // Con adaptación curricular, el panel y las familias (js/profe.js catalogo) ven PiniCraft fácil.
  window.PROG_EXTRA_AC = (c) => c === "5º" ? itemsPanel(window.PINICRAFT_AC || []) : [];
  function itemsPanel(lista) {
    const L = [];
    lista.forEach((av, ai) => av.niveles.forEach((n, i) => L.push({ rincon: "prog", titulo: `${av.nombre.replace(/^PiniCraft: /, "")} ${i + 1}. ${n.lugar}`, destino: destinoAv(av, i), ciudad: n.lugar, inds: [indAv(av, i)], grupo: av.id, nombreGrupo: av.nombre, sa: "SA" + (((window.SA_DE || {}).pinicraft || [])[ai] || 2) })));
    return L;
  }

  /* ---------- Programas a medias: se guardan en este ordenador y en la hoja (22-dic, pedido del profe) ----------
     Cada pantalla guarda sus bloques tal como estén (aunque no estén terminados) en localStorage y, cada pocos
     segundos, en la pestaña «Progreso Piensa» de la hoja (acciones progresoGuardar / progresoLeer del Apps Script,
     que ya existen: no hay que cambiar el script). Una fila por alumno y aventura: parada «pinicraft-pc1», «-pc2», «-pc3».
     Al abrir una pantalla en cualquier ordenador salen sus bloques como los dejó (vale el guardado más reciente). */
  const BLQ = "rumbo-pinicraft-bloques-v1";
  const leerBlq = () => { try { return JSON.parse(localStorage.getItem(BLQ) || "{}") || {}; } catch (e) { return {}; } };
  const misBlq = () => leerBlq()[quien()] || {};
  function guardarBlqLocal(k, estado, t) {
    const o = leerBlq(), u = quien();
    o[u] = o[u] || {}; o[u][k] = { t: t || Date.now(), b: estado };
    try { localStorage.setItem(BLQ, JSON.stringify(o)); } catch (e) {}
  }
  const paradaDe = (a) => "pinicraft-" + AVS[a].id;
  const sesion = () => (window.Acceso && window.Acceso.sesion ? window.Acceso.sesion() : null);
  const leidasHoja = {};   // aventuras ya consultadas en la hoja en esta visita
  async function recuperarBloques(a) {
    const R0 = window.REGISTRO || {}, s = sesion();
    if (!R0.url || !s || !s.token || leidasHoja[a]) return;
    leidasHoja[a] = true;
    try {
      const pet = fetch(R0.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ accion: "progresoLeer", parada: paradaDe(a), usuario: s.usuario, token: s.token }) }).then((r) => r.text());
      const txt = await Promise.race([pet, espera(6000).then(() => "")]);
      const j = txt ? JSON.parse(txt) : null;
      if (!j || !j.ok || !j.estado) { if (!txt) leidasHoja[a] = false; return; }
      const nube = JSON.parse(j.estado) || {}, aqui = misBlq();
      Object.keys(nube).forEach((k) => { if (nube[k] && nube[k].b && (!aqui[k] || (aqui[k].t || 0) < (nube[k].t || 0))) guardarBlqLocal(k, nube[k].b, nube[k].t); });
    } catch (e) { leidasHoja[a] = false; /* sin conexión: vale lo de este ordenador */ }
  }
  let tLocal = 0, tNube = 0;
  function programarGuardado() {
    if (!ws || !nivel) return;
    const a = ai, k = clave(ai, ni), w = ws;
    clearTimeout(tLocal);
    tLocal = setTimeout(() => { if (w === ws) { try { guardarBlqLocal(k, window.Blockly.serialization.workspaces.save(w)); } catch (e) {} } }, 800);
    clearTimeout(tNube);
    tNube = setTimeout(() => subirBloques(a), 6000);
  }
  async function subirBloques(a) {
    const R0 = window.REGISTRO || {}, s = sesion();
    if (!R0.url || !s || !s.token) return;
    const mios = misBlq(), est = {};
    AVS[a].niveles.forEach((_, i) => { const k = clave(a, i); if (mios[k]) est[k] = mios[k]; });
    if (!Object.keys(est).length) return;
    try { await fetch(R0.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ accion: "progresoGuardar", parada: paradaDe(a), estado: JSON.stringify(est), usuario: s.usuario, token: s.token }) }); } catch (e) {}
  }
  // Al salir de la pantalla o cerrar la pestaña, lo pendiente se guarda ya.
  function guardarYa() {
    if (!ws || !nivel) return;
    try { guardarBlqLocal(clave(ai, ni), window.Blockly.serialization.workspaces.save(ws)); } catch (e) {}
    if (tNube) { clearTimeout(tNube); tNube = 0; subirBloques(ai); }
  }
  window.addEventListener("pagehide", guardarYa);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") guardarYa(); });

  /* ---------- Avance guardado en la hoja ---------- */
  let ultimaHoja = 0, pidiendo = null;
  async function recuperarHoja(forzar) {
    const R = window.REGISTRO || {}, s = window.Acceso && window.Acceso.sesion ? window.Acceso.sesion() : null;
    if (!R.url || !s || !s.token || !window.Profe || !window.Profe.notasDe) return;
    if (!forzar && Date.now() - ultimaHoja < 30000) return;
    if (pidiendo) return pidiendo;
    ultimaHoja = Date.now();
    pidiendo = (async () => {
      try {
        const r = await fetch(R.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ accion: "alumnoResultados", usuario: s.usuario, token: s.token }) });
        const j = JSON.parse(await r.text());
        if (!j || !j.ok) return;
        const notas = window.Profe.notasDe(j.cab || [], j.fila || [], curso());
        AVS.forEach((av, ai) => av.niveles.forEach((n, i) => {
          const col = destino(ai, i) + " · Ind. " + indicadorDe(ai, i);
          if (Number.isFinite(notas[col]) && notas[col] >= 3) {
            hoja[clave(ai, i)] = true;
            if (V()) V().registrar(clave(ai, i), { nota: notas[col], codigo: indicadorDe(ai, i), pantalla: "Programación", actividad: actividad(ai, i) }, true);
          }
        }));
        window.dispatchEvent(new Event("pinicraft-avance"));
      } catch (e) { /* sin conexión: vale lo de este ordenador */ }
    })().finally(() => { pidiendo = null; });
    return pidiendo;
  }

  /* ---------- Dibujos: suelos y casillas ---------- */
  const SUELOS = {
    hierba: { base: "#7cc04f", p: ["#6aae3f", "#8fd05e"] },
    prado: { base: "#86c75a", p: ["#74b54a", "#9ad66b"] },
    nieve: { base: "#eef4fb", p: ["#dde8f4", "#ffffff"] },
    roca: { base: "#6c6a70", p: ["#5d5b62", "#7a7880"] },
    arena: { base: "#e6cf98", p: ["#d8bf85", "#f0dcab"] },
    adoquin: { base: "#cfc6b6", p: ["#bdb3a1", "#ddd5c7"] },
    mar: { base: "#9fc4bd", p: ["#8db6ae", "#b3d3c8"] }   // arena del fondo del mar vista a través del agua
  };
  function pixeles(cols, semilla) {
    // Cuadraditos de color fijos (pseudoaleatorios) para que el suelo parezca de bloques.
    let s = semilla * 9301 + 49297, out = "";
    for (let k = 0; k < 7; k++) {
      s = (s * 9301 + 49297) % 233280; const x = Math.floor(s / 233280 * 8) * 5;
      s = (s * 9301 + 49297) % 233280; const y = Math.floor(s / 233280 * 8) * 5;
      out += `<rect x="${x}" y="${y}" width="5" height="5" fill="${cols[k % cols.length]}"/>`;
    }
    return out;
  }
  function suelo(tipo, xy) {
    const S = SUELOS[tipo] || SUELOS.hierba;
    let h = `<rect width="40" height="40" fill="${S.base}"/>${pixeles(S.p, xy)}`;
    if (tipo === "adoquin") h += `<path d="M0 13H40M0 27H40M13 0V13M30 13V27M8 27V40M26 27V40" stroke="#b3a893" stroke-width="1.2"/>`;
    return h;
  }
  // Surco, brote, tulipán y oveja (dibujos propios, 22-dic).
  const SURCO = `<rect x="4" y="6" width="32" height="28" rx="3" fill="#7a4f2a"/><path d="M6 13H34M6 20H34M6 27H34" stroke="#5c3a1d" stroke-width="2.5"/><path d="M6 11H34M6 18H34M6 25H34" stroke="#9a6a3e" stroke-width="1.2"/>`;
  const BROTE = `<path d="M20 30V18" stroke="#3f8f35" stroke-width="2.5"/><path d="M20 22Q12 20 12 13Q19 14 20 22ZM20 19Q27 17 28 10Q21 11 20 19Z" fill="#6cc04a" stroke="#3f8f35" stroke-width="1"/>`;
  const TULIPAN = `<path d="M20 31V18" stroke="#3f8f35" stroke-width="2.5"/><path d="M20 27Q13 25 14 20Q19 22 20 27Z" fill="#5aa83e"/><path d="M14 10L16 17Q20 21 24 17L26 10L23 13L20 8L17 13Z" fill="#e53935" stroke="#a52623" stroke-width="1"/>`;
  const OVEJA = (lana) => `<g transform="translate(20 21)">${lana ? `<g fill="#f6f3ea" stroke="#cfc8b6" stroke-width="1">${[[-8, -3], [0, -6], [8, -3], [-7, 4], [1, 5], [8, 4], [0, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6"/>`).join("")}</g>` : `<ellipse rx="11" ry="7" fill="#f2d3c4" stroke="#c99a86" stroke-width="1"/>`}<rect x="-8" y="8" width="3" height="6" fill="#3a3330"/><rect x="5" y="8" width="3" height="6" fill="#3a3330"/><ellipse cx="13" cy="-4" rx="5" ry="6" fill="#3a3330"/><circle cx="14.5" cy="-5" r="1.2" fill="#fff"/><path d="M9-8Q7-12 10-12" stroke="#3a3330" stroke-width="2" fill="none"/></g>`;
  // Trajes de Pini para cada aventura y su compañero (personajes inventados para PiniCraft, 22-dic).
  const TRAJES = {
    pc1: `<svg class="pc-traje" viewBox="0 0 40 40" aria-hidden="true"><path d="M9 9Q20 -1 31 9L33 12H7Z" fill="#a8743f" stroke="#5c3a1d" stroke-width="1.2"/><rect x="7" y="10" width="26" height="3" rx="1.5" fill="#5c3a1d"/><circle cx="20" cy="6" r="2.6" fill="#ffe27a" stroke="#b58900" stroke-width=".8"/></svg>`,
    pc2: `<svg class="pc-traje pc-traje-atras" viewBox="0 0 40 40" aria-hidden="true"><path d="M10 14Q20 10 30 14L36 38Q20 33 4 38Z" fill="#c0392b" stroke="#7b241c" stroke-width="1"/></svg><svg class="pc-traje" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="27" r="4.5" fill="#003399" stroke="#ffcc00" stroke-width="1"/><path transform="translate(20 27) scale(.22)" d="M0-13L3.8-4.2L13-4L5.8 2.2L8 11.5L0 6.3L-8 11.5L-5.8 2.2L-13-4L-3.8-4.2Z" fill="#ffcc00"/></svg>`,
    pc3: `<svg class="pc-traje" viewBox="0 0 40 40" aria-hidden="true"><rect x="9" y="11" width="22" height="9" rx="4.5" fill="#bdf2ff" fill-opacity=".55" stroke="#ff8a3d" stroke-width="2"/><path d="M31 15H34V4" stroke="#ffcc00" stroke-width="2.5" fill="none" stroke-linecap="round"/><g fill="none" stroke="#e8fbff" stroke-width="1"><circle cx="35" cy="1.5" r="1.4"/></g></svg>`
  };
  const COMPAS = {
    pc1: { nombre: "Rufo, el zorro explorador", svg: `<svg viewBox="0 0 40 40"><path d="M8 10L14 20H26L32 10L26 15H14Z" fill="#e07a2e"/><ellipse cx="20" cy="23" rx="10" ry="9" fill="#e07a2e"/><path d="M12 24Q20 34 28 24Q24 30 20 30Q16 30 12 24Z" fill="#fff"/><circle cx="16" cy="21" r="1.6" fill="#222"/><circle cx="24" cy="21" r="1.6" fill="#222"/><circle cx="20" cy="27" r="1.8" fill="#222"/></svg>` },
    pc2: { nombre: "Nébula, la lechuza de las estrellas", svg: `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="22" rx="12" ry="14" fill="#7a5a8a"/><path d="M8 10L13 15M32 10L27 15" stroke="#7a5a8a" stroke-width="4" stroke-linecap="round"/><circle cx="15" cy="18" r="5" fill="#fff"/><circle cx="25" cy="18" r="5" fill="#fff"/><circle cx="15" cy="18" r="2.2" fill="#14225a"/><circle cx="25" cy="18" r="2.2" fill="#14225a"/><path d="M18 23L20 27L22 23Z" fill="#ffcc00"/><path transform="translate(20 31) scale(.3)" d="M0-13L3.8-4.2L13-4L5.8 2.2L8 11.5L0 6.3L-8 11.5L-5.8 2.2L-13-4L-3.8-4.2Z" fill="#ffcc00"/></svg>` },
    pc3: { nombre: "Marea, la tortuga boba", svg: `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="22" rx="12" ry="9" fill="#8a6a3a"/><path d="M12 22H28M20 14V30M14 17L26 27M26 17L14 27" stroke="#6b4f26" stroke-width="1.4"/><ellipse cx="34" cy="20" rx="5" ry="4" fill="#9cbf7a"/><circle cx="35.5" cy="19" r="1" fill="#222"/><path d="M10 15L4 10M10 29L4 34M28 29L32 34" stroke="#9cbf7a" stroke-width="4" stroke-linecap="round"/></svg>` }
  };
  const PINA = `<g transform="translate(20 21)"><ellipse rx="8" ry="11" fill="#8a5426" stroke="#3d2410" stroke-width="1.5"/><path d="M-7-4H7M-8 2H8M-6 8H6M-4-9V9M4-9V9" stroke="#3d2410" stroke-width="1.2"/><path d="M-3-12L0-17L3-12Z" fill="#4c8a2f"/></g>`;
  const ESTRELLA = (op) => `<g transform="translate(20 20)" opacity="${op || 1}"><circle r="15" fill="#ffe680" opacity=".45"/><path d="M0-13L3.8-4.2L13-4L5.8 2.2L8 11.5L0 6.3L-8 11.5L-5.8 2.2L-13-4L-3.8-4.2Z" fill="#ffcc00" stroke="#b58900" stroke-width="1.5" stroke-linejoin="round"/></g>`;
  // Casillas bajo el mar (Viaje acuático): mismas letras, otros dibujos.
  const BURBUJAS = `<g fill="none" stroke="#e8fbff" stroke-width="1.2" opacity=".8"><circle cx="31" cy="9" r="2.2"/><circle cx="34" cy="16" r="1.4"/><circle cx="28" cy="4" r="1.2"/></g>`;
  function casillaMar(c, xy) {
    const fondo = suelo("mar", xy) + `<path d="M0 34q10-4 20 0t20 0V40H0Z" fill="#87ada5" opacity=".6"/>`;
    switch (c) {
      case "T": return fondo + `<path d="M12 38C8 28 16 22 11 12S14 2 15 2M20 38C24 28 17 20 22 11S20 2 21 1M28 38C25 30 32 24 28 15S31 6 31 4" stroke="#2f7d3a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M12 38C8 28 16 22 11 12M28 38C25 30 32 24 28 15" stroke="#58b04d" stroke-width="1.6" fill="none"/>`;
      case "R": return fondo + `<path d="M4 36L7 14L16 6L30 8L36 20L35 36Z" fill="#6f7f86"/><path d="M7 14L16 6L30 8L26 14Z" fill="#8a9aa1"/><circle cx="14" cy="24" r="2.5" fill="#d97a8f"/><circle cx="27" cy="28" r="2" fill="#f2c14e"/>`;
      case "A": return `<rect width="40" height="40" fill="#0d3557"/><ellipse cx="20" cy="20" rx="15" ry="13" fill="#071f36"/><ellipse cx="20" cy="21" rx="9" ry="7" fill="#020b16"/><path d="M5 20q2-8 8-11M35 20q-2-8-8-11" stroke="#2c6a92" stroke-width="2" fill="none"/>`;
      case "L": return `<rect width="40" height="40" fill="#3b3138"/><path d="M8 38L14 18H26L32 38Z" fill="#594a52"/><ellipse cx="20" cy="18" rx="6" ry="3" fill="#ff7a1a"/><g fill="none" stroke="#ffe0b3" stroke-width="1.4"><circle cx="20" cy="11" r="2.4"/><circle cx="16" cy="6" r="1.6"/><circle cx="24" cy="4" r="1.3"/></g>`;
      case "C": return fondo + `<rect x="5" y="5" width="30" height="30" fill="none" stroke="#1d5b73" stroke-width="2.5" stroke-dasharray="5 3"/><text x="20" y="25" text-anchor="middle" font-size="12" font-weight="800" fill="#1d5b73">+</text>`;
      case "M": case "=": case "K": return (c === "K" ? `<rect width="40" height="40" fill="#3b3138"/>` : c === "=" ? `<rect width="40" height="40" fill="#0d3557"/>` : fondo) + `<rect x="2" y="2" width="36" height="36" rx="3" fill="#3f9e93"/><rect x="2" y="2" width="36" height="36" rx="3" fill="none" stroke="#24665f" stroke-width="2"/><path d="M2 14H38M2 26H38M14 2V14M26 14V26M14 26V38" stroke="#2c7d74" stroke-width="1.6"/><rect x="6" y="5" width="6" height="5" fill="#7fd3c6"/>`;
      case "X": return fondo + `<path d="M8 38V24M8 26L3 18M8 28L13 16M20 38V12M20 18L14 8M20 22L27 10M32 38V22M32 26L37 16M32 30L27 20" stroke="#ef6f6c" stroke-width="4.5" stroke-linecap="round" fill="none"/><circle cx="20" cy="12" r="3" fill="#f7a072"/><circle cx="13" cy="16" r="2.5" fill="#f7a072"/>`;
      case "N": return fondo + `<g transform="translate(20 23)"><path d="M-13 2Q-12-12 0-12Q12-12 13 2Z" fill="#c9a7c7" stroke="#7b5a7a" stroke-width="1.4"/><path d="M-14 3Q0 12 14 3Q0 8-14 3Z" fill="#b48fb2" stroke="#7b5a7a" stroke-width="1.4"/><circle cx="0" cy="0" r="5" fill="#fffaf0" stroke="#d8cbb8"/><circle cx="-1.6" cy="-1.6" r="1.5" fill="#fff"/></g>`;
      case "E": return fondo + `<g transform="translate(20 21)"><path d="M0-14L4-4L14-3L6 3L9 13L0 7L-9 13L-6 3L-14-3L-4-4Z" fill="#ff8a3d" stroke="#b84d12" stroke-width="1.5" stroke-linejoin="round"/>${[[0, -7], [5, 1], [-5, 1], [3, 6], [-3, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#ffe0c2"/>`).join("")}</g>`;
      case "Q": return fondo + `<rect x="7" y="7" width="26" height="26" rx="13" fill="#d9c27a" stroke="#8a7638" stroke-width="2"/><rect x="12" y="12" width="16" height="16" rx="8" fill="#efdca0"/><text x="20" y="24.5" text-anchor="middle" font-size="11" fill="#8a7638">⚡</text>`;
      case "F": return fondo + [[10, 12, "#ff6fa8"], [28, 10, "#ffd166"], [18, 26, "#a37cff"], [32, 30, "#ff6fa8"]].map(([x, y, col]) => `<g transform="translate(${x} ${y})">${[0, 1, 2, 3, 4, 5].map((k) => `<line x1="0" y1="0" x2="${5 * Math.cos(k * 1.047)}" y2="${5 * Math.sin(k * 1.047)}" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`).join("")}</g>`).join("");
      case "S": return fondo + `<ellipse cx="20" cy="22" rx="13" ry="8" fill="#7d9b8f"/><ellipse cx="20" cy="22" rx="9" ry="5" fill="#6b8a7e"/>`;
      case "s": return fondo + `<ellipse cx="20" cy="30" rx="12" ry="5" fill="#7d9b8f"/>` + `<path d="M14 32q-3-12 0-24M20 32q2-14-1-27M26 32q3-11 1-22" stroke="#3f9a49" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      case "W": case "w": return fondo + `<g transform="translate(20 22)"><ellipse rx="13" ry="9" fill="#5f8f5a"/><path d="M-11-2Q0-14 11-2" fill="#7fb06b"/><circle cx="13" cy="-2" r="4" fill="#5f8f5a"/></g>`;
      case "G": return fondo + `<circle cx="20" cy="20" r="15" fill="#bdf2ff" opacity=".45"/><circle cx="20" cy="20" r="11" fill="none" stroke="#e8fbff" stroke-width="3"/><circle cx="20" cy="20" r="6" fill="#4cc3e6"/><circle cx="15" cy="15" r="2.5" fill="#fff"/>${[0, 1, 2, 3, 4, 5].map((k) => `<circle cx="${20 + 15 * Math.cos(k * 1.047)}" cy="${20 + 15 * Math.sin(k * 1.047)}" r="1.8" fill="#fff"/>`).join("")}`;
      default: return fondo + (xy % 5 === 0 ? BURBUJAS : "");
    }
  }
  function casilla(c, tipo, xy) {
    if (tipo === "mar") return casillaMar(c, xy);
    const fondo = suelo(tipo, xy);
    switch (c) {
      case "T": return fondo + (tipo === "nieve"
        ? `<rect x="5" y="5" width="30" height="30" rx="4" fill="#2f6b3c"/><rect x="9" y="9" width="22" height="22" rx="3" fill="#3f8a4d"/><rect x="8" y="6" width="10" height="5" fill="#fff"/><rect x="22" y="22" width="9" height="5" fill="#fff"/><rect x="18" y="16" width="5" height="5" fill="#fff"/>`
        : `<rect x="5" y="5" width="30" height="30" rx="4" fill="#2f6b2a"/><rect x="9" y="9" width="22" height="22" rx="3" fill="#3f8f35"/><rect x="14" y="14" width="12" height="12" rx="2" fill="#57ad45"/><rect x="11" y="11" width="5" height="5" fill="#2f6b2a"/>`);
      case "R": return fondo + `<rect x="4" y="4" width="32" height="32" rx="3" fill="#8d8c93"/><rect x="4" y="4" width="32" height="8" fill="#a9a8af"/><rect x="4" y="30" width="32" height="6" fill="#6d6c73"/><rect x="10" y="16" width="6" height="6" fill="#77767d"/><rect x="24" y="20" width="6" height="5" fill="#77767d"/>`;
      case "A": return `<rect width="40" height="40" fill="#3d8fd6"/><rect x="4" y="8" width="10" height="3" fill="#7ab9ee"/><rect x="22" y="18" width="12" height="3" fill="#7ab9ee"/><rect x="8" y="29" width="9" height="3" fill="#7ab9ee"/>`;
      case "L": return `<rect width="40" height="40" fill="#e2541b"/><rect x="5" y="6" width="9" height="5" fill="#ffb21f"/><rect x="22" y="15" width="11" height="5" fill="#ffd34d"/><rect x="9" y="26" width="10" height="5" fill="#ff8c1a"/><rect x="27" y="31" width="7" height="4" fill="#ffb21f"/>`;
      case "C": return fondo + `<rect x="5" y="5" width="30" height="30" fill="none" stroke="#7b4a1e" stroke-width="2.5" stroke-dasharray="5 3"/><text x="20" y="25" text-anchor="middle" font-size="12" font-weight="800" fill="#7b4a1e">+</text>`;
      case "M": return fondo + `<rect x="2" y="2" width="36" height="36" fill="#b5462d"/><path d="M2 11H38M2 20H38M2 29H38M12 2V11M28 2V11M20 11V20M8 20V29M30 20V29M16 29V38" stroke="#e2d3c0" stroke-width="2"/>`;
      case "=": return `<rect width="40" height="40" fill="#3d8fd6"/><rect x="2" y="2" width="36" height="36" fill="#a8743f"/><path d="M2 11H38M2 20H38M2 29H38" stroke="#6e4620" stroke-width="2"/><rect x="2" y="2" width="36" height="36" fill="none" stroke="#6e4620" stroke-width="2"/>`;
      case "K": return `<rect width="40" height="40" fill="#e2541b"/><rect x="2" y="2" width="36" height="36" fill="#3b3940"/><path d="M8 10L16 18L12 28M26 6L24 18L32 26" stroke="#ff8c1a" stroke-width="1.6" fill="none"/>`;
      case "X": return fondo + (tipo === "adoquin" || tipo === "arena"
        ? `<rect x="2" y="2" width="36" height="36" fill="#8e2f22"/><rect x="2" y="2" width="36" height="17" fill="#c0392b"/><rect x="2" y="21" width="36" height="17" fill="#a93226"/><path d="M2 8H38M2 14H38M2 27H38M2 33H38" stroke="#7b241c" stroke-width="1.2"/><rect x="2" y="18.5" width="36" height="3" fill="#5e1b13"/><rect x="27" y="5" width="6" height="7" fill="#6d6d6d"/>`
        : `<rect x="3" y="3" width="34" height="34" rx="6" fill="#2c5e25"/><rect x="7" y="7" width="8" height="8" fill="#3b7a31"/><rect x="22" y="12" width="9" height="9" fill="#3b7a31"/><rect x="11" y="24" width="10" height="8" fill="#3b7a31"/>`);
      case "N": return fondo + PINA;
      case "E": return fondo + ESTRELLA();
      case "Q": return fondo + `<rect x="7" y="7" width="26" height="26" rx="3" fill="#b9b9c1" stroke="#7d7d86" stroke-width="2"/><rect x="11" y="11" width="18" height="18" rx="2" fill="#d6d6dc"/><text x="20" y="25" text-anchor="middle" font-size="11" fill="#7d7d86">⚡</text>`;
      case "F": return fondo + `<circle cx="10" cy="11" r="3.4" fill="#e53935"/><circle cx="27" cy="9" r="3.4" fill="#fdd835"/><circle cx="18" cy="22" r="3.4" fill="#e53935"/><circle cx="31" cy="27" r="3.4" fill="#ab47bc"/><circle cx="8" cy="31" r="3.4" fill="#fdd835"/>`;
      case "S": return fondo + SURCO;
      case "s": return fondo + SURCO + (tipo === "prado" ? TULIPAN : BROTE);
      case "W": return fondo + OVEJA(true);
      case "w": return fondo + OVEJA(false);
      case "G": return fondo + `<circle cx="20" cy="20" r="15" fill="#14225a"/><circle cx="20" cy="20" r="11" fill="#3a63d8"/><circle cx="20" cy="20" r="6" fill="#9fc0ff"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<circle cx="${20 + 13 * Math.cos(k * Math.PI / 4)}" cy="${20 + 13 * Math.sin(k * Math.PI / 4)}" r="1.6" fill="#ffcc00"/>`).join("")}`;
      default: return fondo;
    }
  }

  /* ---------- Dibujos: fondos de Europa (paisajes y monumentos dibujados para el cole) ---------- */
  const cielo = (a, b) => `<defs><linearGradient id="pc-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="170" fill="url(#pc-cielo)"/>`;
  const montes = (col, pts) => `<polygon points="0,170 ${pts} 800,170" fill="${col}"/>`;
  const pino = (x, y, s, col) => `<polygon points="${x},${y - 30 * s} ${x - 11 * s},${y} ${x + 11 * s},${y}" fill="${col}"/><polygon points="${x},${y - 42 * s} ${x - 8 * s},${y - 18 * s} ${x + 8 * s},${y - 18 * s}" fill="${col}"/><rect x="${x - 2 * s}" y="${y}" width="${4 * s}" height="${6 * s}" fill="#5b3a1e"/>`;
  const bosque = (y, col, n, s) => Array.from({ length: n }, (_, k) => pino(20 + k * (780 / n) + (k % 2) * 12, y + (k % 3) * 4, s, col)).join("");
  const suelo0 = (col) => `<rect y="150" width="800" height="20" fill="${col}"/>`;
  const sol = (x, y, c) => `<circle cx="${x}" cy="${y}" r="18" fill="${c || "#ffe27a"}"/>`;
  const nubes = `<g fill="#fff" opacity=".85"><ellipse cx="140" cy="38" rx="34" ry="11"/><ellipse cx="165" cy="31" rx="20" ry="10"/><ellipse cx="560" cy="30" rx="30" ry="9"/><ellipse cx="585" cy="25" rx="18" ry="9"/></g>`;
  const estrellasCielo = Array.from({ length: 26 }, (_, k) => `<circle cx="${(k * 131) % 800}" cy="${(k * 47) % 90 + 6}" r="${k % 3 ? 1.2 : 1.8}" fill="#fff"/>`).join("");
  const molino = (x, y) => `<g transform="translate(${x} ${y})"><polygon points="-12,0 12,0 7,-46 -7,-46" fill="#6d4c33"/><polygon points="-9,-46 9,-46 0,-58" fill="#3d2b1f"/><g transform="translate(0 -48)"><rect x="-2" y="-40" width="4" height="80" fill="#f1e7d0" transform="rotate(25)"/><rect x="-2" y="-40" width="4" height="80" fill="#f1e7d0" transform="rotate(115)"/></g><rect x="-4" y="-12" width="8" height="12" fill="#2b1d14"/></g>`;
  // Fondos del Viaje acuático: arriba, la costa o el monumento que se ve sobre el agua; abajo, el mar.
  let idMar = 0;   // cada dibujo con sus propios degradados (en la lista hay muchos a la vez)
  const marino = (cieloA, cieloB, arriba, aguaA, aguaB, abajo) => { const k = ++idMar; return `<defs><linearGradient id="pc-mar-c${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cieloA}"/><stop offset="1" stop-color="${cieloB}"/></linearGradient><linearGradient id="pc-mar-a${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${aguaA}"/><stop offset="1" stop-color="${aguaB}"/></linearGradient></defs>` +
    `<rect width="800" height="60" fill="url(#pc-mar-c${k})"/>${arriba}<rect y="56" width="800" height="114" fill="url(#pc-mar-a${k})"/><path d="M0 56q25-6 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0" stroke="#e8fbff" stroke-width="2" fill="none" opacity=".7"/>` +
    `<g fill="#fff" opacity=".07">${[80, 240, 420, 610].map((x) => `<polygon points="${x},58 ${x + 40},58 ${x + 120},170 ${x + 50},170"/>`).join("")}</g>${abajo}` +
    `<g fill="none" stroke="#e8fbff" stroke-width="1.5" opacity=".6">${[[120, 140], [130, 124], [610, 130], [618, 112], [470, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${3 + (x % 3)}"/>`).join("")}</g>`; };
  const pez = (x, y, col, s, izq) => `<g transform="translate(${x} ${y}) scale(${izq ? -s : s} ${s})"><ellipse rx="12" ry="6" fill="${col}"/><polygon points="-10,0 -20,-7 -20,7" fill="${col}"/><circle cx="6" cy="-1.5" r="1.6" fill="#13253a"/></g>`;
  const arenaFondo = (col) => `<path d="M0 170V150q100-16 200-4t200-6t200 6t200-8V170Z" fill="${col}"/>`;
  const posidonia = (x0, n, col) => Array.from({ length: n }, (_, k) => `<path d="M${x0 + k * 9} 168q${(k % 2 ? 6 : -6)}-18 ${(k % 3) - 1}-${30 + (k % 4) * 6}" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join("");
  const FONDOS = {
    cabogata: () => marino("#8fd0f5", "#e9f6ff", `<polygon points="560,58 600,22 660,30 720,14 800,30 800,58" fill="#b5835a"/><rect x="640" y="0" width="12" height="26" fill="#f4f4f4"/><rect x="636" y="0" width="20" height="5" fill="#d94b3d"/><polygon points="0,58 70,40 160,48 230,58" fill="#c99a6a"/>`, "#2f9fd0", "#0e4f7a", arenaFondo("#d9c48e") + posidonia(80, 14, "#3c8a4a") + posidonia(520, 12, "#3c8a4a") + pez(330, 100, "#7a8a99", 1.4) + pez(400, 120, "#7a8a99", 1.1) + `<g transform="translate(250 150)"><ellipse rx="16" ry="10" fill="#c96a5a"/>${[-12, -6, 0, 6, 12].map((x) => `<path d="M${x} 6q${x / 2} 12 ${x} 18" stroke="#c96a5a" stroke-width="3" fill="none"/>`).join("")}<circle cx="-5" cy="-2" r="2" fill="#fff"/></g>`),
    cies: () => marino("#a3d3f2", "#f0f8ff", `<polygon points="80,58 160,26 240,40 320,58" fill="#5f7d5a"/><polygon points="420,58 500,30 580,38 640,58" fill="#5f7d5a"/><rect x="235" y="50" width="200" height="8" fill="#fbf4e2"/>`, "#2a8fb8", "#0b3f63", arenaFondo("#f1e9d2") + `<g fill="#56666e">${[[100, 150], [180, 138], [640, 146], [700, 132]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="34" ry="18"/>`).join("")}</g>` + pez(380, 96, "#e9c46a", 1.1) + pez(430, 110, "#e9c46a", 0.9) + pez(470, 98, "#e9c46a", 1)),
    azores: () => marino("#9fc9ea", "#eaf4fb", `<polygon points="520,58 600,10 680,58" fill="#3f5b48"/><polygon points="586,18 600,10 614,18" fill="#fff"/>`, "#1f74a8", "#082e4d", arenaFondo("#41505a") + `<g transform="translate(330 108)"><path d="M-130 0Q-60-34 40-14Q80-6 100 6Q60 26-40 22Q-110 20-130 0Z" fill="#33516b"/><path d="M-120 8Q-40 20 60 14" stroke="#8aa6b9" stroke-width="3" fill="none"/><path d="M100 6L130-14L124 10L130 30Z" fill="#33516b"/><circle cx="-90" cy="-2" r="3" fill="#0d1a26"/></g>` + pez(640, 140, "#9fb3c4", 1.2) + pez(680, 128, "#9fb3c4", 1)),
    formentera: () => marino("#a8dbf6", "#f4fbff", `<rect x="0" y="48" width="800" height="10" fill="#f6ecd0"/><g fill="#fff">${[90, 160, 230].map((x) => `<rect x="${x}" y="34" width="34" height="16"/>`).join("")}</g>`, "#45c0d8", "#0f6f8f", arenaFondo("#f3e7c4") + posidonia(10, 40, "#2f7d3a") + posidonia(400, 44, "#3f9a49") + pez(300, 90, "#3a86ff", 1) + pez(560, 100, "#3a86ff", 0.9, true)),
    bretana: () => marino("#a6c5da", "#e6eef4", `<polygon points="0,58 0,30 90,36 160,58" fill="#7b7f83"/><rect x="680" y="14" width="14" height="44" fill="#fff"/><rect x="680" y="24" width="14" height="6" fill="#222"/><rect x="680" y="38" width="14" height="6" fill="#222"/>`, "#2e7f8f", "#0c3a45", arenaFondo("#8a8f7a") + Array.from({ length: 18 }, (_, k) => `<path d="M${30 + k * 44} 170C${20 + k * 44} 130 ${50 + k * 44} 110 ${34 + k * 44} ${70 + (k % 3) * 8}" stroke="${k % 2 ? "#7a6a2a" : "#93802f"}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join("") + pez(400, 110, "#c0c8cf", 1.2, true)),
    capri: () => marino("#7fc4ef", "#e3f4ff", `<polygon points="200,58 230,8 260,58" fill="#9b8a76"/><polygon points="290,58 312,18 334,58" fill="#9b8a76"/><polygon points="480,58 600,20 800,30 800,58" fill="#7d8c62"/>`, "#1fb7ff", "#0a4fbf", `<path d="M0 170V60H800V170H600Q500 80 400 80Q300 80 200 170Z" fill="#06244d" opacity=".55"/>` + arenaFondo("#9ed0e8") + pez(380, 130, "#ffffff", 0.9) + pez(420, 140, "#ffffff", 0.7, true)),
    silfra: () => marino("#b9cde0", "#eef3f8", `<polygon points="0,58 0,34 120,40 260,58" fill="#54606a"/><polygon points="540,58 680,36 800,40 800,58" fill="#54606a"/><g fill="#fff"><ellipse cx="160" cy="36" rx="30" ry="6"/></g>`, "#68b8e0", "#123b5c", `<polygon points="0,60 300,60 340,170 0,170" fill="#3f4a52"/><polygon points="800,60 470,60 430,170 800,170" fill="#4a5660"/><text x="140" y="120" font-size="16" font-weight="800" fill="#c8d6e0" opacity=".8">AMÉRICA</text><text x="560" y="120" font-size="16" font-weight="800" fill="#c8d6e0" opacity=".8">EUROPA</text><path d="M380 60V170" stroke="#e8fbff" stroke-dasharray="6 6" opacity=".6"/>`),
    santorini: () => marino("#8fcaf2", "#fff1dc", `<polygon points="420,58 460,20 800,16 800,58" fill="#8a5a4a"/>${[470, 510, 550, 600, 650, 700, 750].map((x, k) => `<rect x="${x}" y="${12 + (k % 3) * 6}" width="30" height="18" fill="#fff"/>${k === 3 ? `<circle cx="${x + 15}" cy="10" r="10" fill="#2a5db0"/>` : ""}`).join("")}`, "#2a86c8", "#0a2f55", arenaFondo("#4a3f45") + `<g transform="translate(300 170)"><polygon points="-80,0 -20,-60 20,-60 80,0" fill="#3a3036"/><ellipse cx="0" cy="-60" rx="22" ry="6" fill="#ff7a1a"/></g><g fill="none" stroke="#ffe0b3" stroke-width="1.6">${[[300, 96], [290, 80], [312, 70], [298, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join("")}</g>` + pez(560, 110, "#f4a261", 1.1, true)),
    lofoten: () => marino("#1c2e52", "#5d6f9a", `<polygon points="0,58 80,14 160,40 240,4 330,58" fill="#2e3b4c"/><polygon points="72,20 80,14 88,20" fill="#fff"/><polygon points="232,10 240,4 248,10" fill="#fff"/>${[420, 470, 520].map((x) => `<rect x="${x}" y="38" width="36" height="20" fill="#b3261e"/><polygon points="${x - 4},38 ${x + 40},38 ${x + 18},26" fill="#5a1410"/>`).join("")}<path d="M0 16Q300-6 800 20" stroke="#5cf2a0" stroke-width="6" fill="none" opacity=".5"/>`, "#24547a", "#06182b", arenaFondo("#33414d") + Array.from({ length: 10 }, (_, k) => pez(380 + (k % 5) * 34, 90 + Math.floor(k / 5) * 22, "#a7b4bf", 0.8)).join("") + `<g transform="translate(160 120)"><path d="M-60 0Q-20-26 40-8Q60 0 70 8Q30 22-30 18Q-56 14-60 0Z" fill="#0d1117"/><ellipse cx="-30" cy="-4" rx="10" ry="5" fill="#fff"/><path d="M-6-14L4-38L12-12Z" fill="#0d1117"/><path d="M-20 12Q10 20 40 10" stroke="#fff" stroke-width="5" fill="none"/></g>`),
    gibraltar: () => marino("#8cc6ee", "#eef6ff", `<polygon points="80,58 150,10 200,14 260,58" fill="#9a9a8a"/><polygon points="560,58 620,32 700,28 800,40 800,58" fill="#b89a6a"/><text x="160" y="52" font-size="11" font-weight="800" fill="#fff">EUROPA</text><text x="640" y="54" font-size="11" font-weight="800" fill="#fff">ÁFRICA</text>`, "#2c8fd0", "#0a2c52", arenaFondo("#cdb88a") + `<path d="M0 100Q200 84 400 100T800 96" stroke="#bfe8ff" stroke-width="3" fill="none" opacity=".6" stroke-dasharray="10 8"/><polygon points="790,96 776,90 776,102" fill="#bfe8ff" opacity=".6"/>` + pez(300, 130, "#5b8fb9", 1.4) + pez(520, 120, "#5b8fb9", 1.2) + `<g transform="translate(420 80)"><path d="M-30 0Q0-14 30 0Q0 12-30 0Z" fill="#6c7a89"/><path d="M28 0L40-8L38 8Z" fill="#6c7a89"/><path d="M-4-8L2-18L8-8Z" fill="#6c7a89"/></g>`),
    irati: () => cielo("#9fd3f5", "#e7f6ff") + sol(690, 40) + nubes + montes("#7aa86b", "0,110 120,70 260,100 380,60 520,95 650,58 800,92") + montes("#4f8a46", "0,140 150,110 300,130 450,105 600,128 800,112") + bosque(150, "#2f6b2a", 20, 1) + suelo0("#4f8a46"),
    selvanegra: () => cielo("#a7cfe8", "#eaf5ec") + nubes + montes("#3e6b45", "0,100 140,75 300,95 460,70 620,92 800,72") + bosque(140, "#1f4a2a", 24, 1.1) + `<g transform="translate(560 150)"><rect x="-40" y="-36" width="80" height="36" fill="#c99a64"/><polygon points="-50,-36 50,-36 0,-72" fill="#6b3b1f"/><circle cx="0" cy="-48" r="9" fill="#fff" stroke="#3a2412" stroke-width="2"/><path d="M0-48V-54M0-48H5" stroke="#3a2412" stroke-width="2"/><rect x="-28" y="-26" width="12" height="12" fill="#fff6dc"/><rect x="16" y="-26" width="12" height="12" fill="#fff6dc"/></g>` + suelo0("#2f5d36"),
    kinderdijk: () => cielo("#8fc8f0", "#fdf3d8") + sol(110, 42) + nubes + `<rect y="118" width="800" height="52" fill="#7fbf55"/><rect y="132" width="800" height="12" fill="#3d8fd6"/>` + molino(220, 118) + molino(420, 116) + molino(620, 118) + `<g>${Array.from({ length: 40 }, (_, k) => `<circle cx="${k * 20 + 6}" cy="${156 + (k % 2) * 6}" r="4" fill="${["#e53935", "#fdd835", "#ab47bc", "#fb8c00"][k % 4]}"/>`).join("")}</g>`,
    alpes: () => cielo("#7fb8ea", "#e9f3ff") + sol(120, 38) + montes("#9db1c8", "0,120 120,80 230,105 330,70 460,110 800,95") + `<polygon points="470,170 560,30 590,22 650,170" fill="#7d8796"/><polygon points="540,62 560,30 590,22 605,60 585,52 570,64 555,56" fill="#fff"/>` + montes("#e8f0f8", "0,150 200,130 400,148 600,135 800,150") + `<g transform="translate(250 148)"><rect x="-22" y="-22" width="44" height="22" fill="#a0652e"/><polygon points="-30,-22 30,-22 0,-44" fill="#fff"/><rect x="-6" y="-14" width="12" height="14" fill="#5b3a1e"/></g>`,
    fiordo: () => cielo("#9ccbe8", "#e6f2f6") + nubes + `<polygon points="0,170 0,40 120,60 230,120 260,170" fill="#4b5d4e"/><polygon points="800,170 800,50 680,70 560,125 520,170" fill="#56695a"/><rect x="230" y="135" width="320" height="35" fill="#2f78b8"/><polygon points="380,140 430,140 420,150 390,150" fill="#c0392b"/><rect x="402" y="120" width="3" height="20" fill="#333"/><polygon points="405,122 425,134 405,134" fill="#fff"/>` + bosque(70, "#2e4d33", 6, 0.6),
    toscana: () => cielo("#f5c27a", "#fdeccf") + sol(650, 48, "#fff1b8") + montes("#b7a35a", "0,120 180,95 360,118 540,92 800,118") + montes("#8fa64a", "0,150 200,128 400,146 600,124 800,145") + [90, 130, 300, 340, 700, 740].map((x) => `<ellipse cx="${x}" cy="125" rx="7" ry="26" fill="#2f4f2a"/>`).join("") + `<g transform="translate(520 150) rotate(5)"><rect x="-16" y="-96" width="32" height="96" fill="#f3ead7" stroke="#b9a988"/>${[-80, -62, -44, -26].map((y) => `<rect x="-16" y="${y}" width="32" height="3" fill="#b9a988"/>`).join("")}<rect x="-12" y="-104" width="24" height="8" fill="#f3ead7" stroke="#b9a988"/></g>`,
    highlands: () => cielo("#9fb6c9", "#e1e9ef") + nubes + montes("#7c6a8e", "0,95 160,60 320,98 470,62 640,96 800,70") + montes("#5d8a4f", "0,135 180,112 380,132 560,110 800,130") + `<rect y="138" width="800" height="32" fill="#3c6f9e"/><g transform="translate(600 138)"><rect x="-40" y="-40" width="26" height="40" fill="#8a8277"/><rect x="-14" y="-24" width="54" height="24" fill="#9a9286"/>${[-40, -32, -24].map((x) => `<rect x="${x}" y="-46" width="5" height="6" fill="#8a8277"/>`).join("")}</g><path d="M300 150q10-14 20 0q10-14 20 0" stroke="#2e5b3a" stroke-width="5" fill="none"/>`,
    islandia: () => cielo("#3c2f45", "#b85a3a") + `<polygon points="200,170 400,40 460,40 660,170" fill="#3b3438"/><polygon points="400,40 460,40 445,58 415,58" fill="#ff7a1a"/><path d="M430 40 q-20 -20 0 -34 q24 -10 18 -28" stroke="#6a5f66" stroke-width="16" fill="none" opacity=".7" stroke-linecap="round"/><path d="M425 58 L405 120 L420 170 M440 58 L470 130" stroke="#ff8c1a" stroke-width="7" fill="none"/>` + suelo0("#2b2729"),
    laponia: () => cielo("#0e1f45", "#2a4a7a") + estrellasCielo + `<path d="M0 60 Q200 10 400 55 T800 40" stroke="#5cf2a0" stroke-width="18" fill="none" opacity=".55"/><path d="M0 80 Q220 40 420 78 T800 62" stroke="#a46cff" stroke-width="10" fill="none" opacity=".45"/>` + montes("#d9e6f5", "0,140 200,118 400,138 600,116 800,138") + bosque(155, "#1e3b2c", 18, 1) + suelo0("#eef4fb"),
    segovia: () => cielo("#86c1ee", "#f4ead8") + sol(680, 40) + montes("#a3a9b8", "0,95 150,70 320,92 480,64 650,90 800,72") + `<g fill="#c8a777">${Array.from({ length: 14 }, (_, k) => `<path d="M${40 + k * 52} 170 V108 h40 V170 h-6 V128 a14 14 0 0 0 -28 0 V170Z"/>`).join("")}<rect x="40" y="96" width="728" height="12"/>${Array.from({ length: 28 }, (_, k) => `<path d="M${40 + k * 26} 96 V70 h20 V96 h-3 V82 a7 7 0 0 0 -14 0 V96Z"/>`).join("")}<rect x="40" y="62" width="728" height="8"/></g>`,
    bruselas: () => cielo("#a9d4f5", "#eef6ff") + nubes + (() => { const P = [[400, 30], [350, 70], [450, 70], [350, 130], [450, 130], [400, 100], [400, 160], [300, 100], [500, 100]]; return `<g stroke="#9aa6b2" stroke-width="7">${[[0, 5], [1, 5], [2, 5], [3, 5], [4, 5], [5, 6], [0, 1], [0, 2], [1, 3], [2, 4], [7, 5], [8, 5]].map(([a, b]) => `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join("")}</g>${P.slice(0, 6).concat([P[7], P[8]]).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="#d7dee6" stroke="#8b98a5" stroke-width="2"/><circle cx="${x - 5}" cy="${y - 5}" r="4" fill="#fff"/>`).join("")}`; })() + suelo0("#bdb3a1"),
    luxemburgo: () => cielo("#9cc9ee", "#eef5fb") + nubes + `<rect y="110" width="800" height="60" fill="#6f8f4f"/><g fill="#b8a98d"><rect x="80" y="70" width="260" height="60"/>${Array.from({ length: 13 }, (_, k) => `<rect x="${80 + k * 20}" y="62" width="12" height="8"/>`).join("")}<rect x="380" y="100" width="300" height="16"/>${[0, 1, 2, 3].map((k) => `<path d="M${390 + k * 72} 170 V116 h56 V170 h-4 V140 a24 24 0 0 0 -48 0 V170Z"/>`).join("")}</g><rect x="250" y="34" width="22" height="40" fill="#a3937a"/><polygon points="245,34 277,34 261,16" fill="#4a5b6e"/>`,
    paris: () => cielo("#9fcff3", "#fdeee0") + sol(110, 40) + nubes + `<g fill="#6b5b4b"><polygon points="400,10 392,60 408,60"/><polygon points="392,60 408,60 420,110 380,110"/><rect x="372" y="104" width="56" height="8"/><path d="M380 110 L340 168 h22 q38 -40 76 0 h22 L420 110Z"/></g><path d="M396 30 h8 M392 60 h16 M384 84 h32" stroke="#4a3d31" stroke-width="2"/>` + `<g fill="#c9bfae">${[60, 160, 560, 660].map((x) => `<rect x="${x}" y="120" width="80" height="50"/><polygon points="${x},120 ${x + 80},120 ${x + 70},106 ${x + 10},106" fill="#5a6b7c"/>`).join("")}</g>`,
    venecia: () => cielo("#f6c48e", "#fdf0dc") + sol(140, 46, "#fff1c4") + `<rect y="138" width="800" height="32" fill="#2f8fb0"/><g><rect x="480" y="30" width="30" height="108" fill="#b6533a"/><rect x="474" y="22" width="42" height="12" fill="#e8dcc4"/><polygon points="476,22 514,22 495,0" fill="#4f7c63"/><rect x="486" y="44" width="18" height="16" fill="#e8dcc4"/></g><g fill="#e8c9a0">${[60, 150, 240, 600, 690].map((x, k) => `<rect x="${x}" y="${92 + (k % 2) * 10}" width="80" height="${46 - (k % 2) * 10}" fill="${["#e8c9a0", "#d98c6a", "#f0d8a8", "#c97a5a", "#e9b98f"][k]}"/>`).join("")}</g><path d="M250 150 q60 14 120 0 l-6 -4 q-54 10 -108 0Z" fill="#1d1d1d"/><path d="M372 150 l8 -10" stroke="#1d1d1d" stroke-width="3"/>`,
    viena: () => cielo("#a5d0f2", "#eef6ff") + nubes + montes("#4f8a46", "0,140 200,118 400,136 600,116 800,136") + `<g transform="translate(560 98)" stroke="#a33" stroke-width="3" fill="none"><circle r="56"/><circle r="8" fill="#a33"/>${Array.from({ length: 8 }, (_, k) => `<line x1="0" y1="0" x2="${56 * Math.cos(k * Math.PI / 4)}" y2="${56 * Math.sin(k * Math.PI / 4)}"/>`).join("")}${Array.from({ length: 8 }, (_, k) => `<rect x="${56 * Math.cos(k * Math.PI / 4) - 6}" y="${56 * Math.sin(k * Math.PI / 4)}" width="12" height="9" fill="#c33" stroke="none"/>`).join("")}<path d="M-30 72 L0 0 L30 72" stroke-width="5"/></g>` + bosque(150, "#2f6b2a", 12, 1),
    atenas: () => cielo("#7cc0f0", "#f5ecd6") + sol(660, 40) + montes("#c9a86a", "0,170 0,130 220,96 580,96 800,130 800,170") + `<g transform="translate(400 96)" fill="#efe6cf" stroke="#bfb08d"><rect x="-150" y="-8" width="300" height="10"/><polygon points="-150,-46 150,-46 0,-74"/><rect x="-150" y="-50" width="300" height="6"/>${Array.from({ length: 11 }, (_, k) => `<rect x="${-142 + k * 27}" y="-44" width="14" height="38"/>`).join("")}</g>`,
    praga: () => cielo("#f2b77f", "#fbe7cf") + sol(120, 46, "#fff3c7") + `<rect y="128" width="800" height="42" fill="#3f7fae"/><g fill="#3f3a36"><rect x="40" y="70" width="40" height="70"/><polygon points="36,70 84,70 60,30"/><rect x="720" y="76" width="40" height="64"/><polygon points="716,76 764,76 740,40"/><rect x="80" y="112" width="640" height="14"/>${Array.from({ length: 6 }, (_, k) => `<path d="M${110 + k * 105} 170 V126 h70 V170 h-4 V150 a31 31 0 0 0 -62 0 V170Z"/>`).join("")}${Array.from({ length: 10 }, (_, k) => `<rect x="${110 + k * 62}" y="94" width="6" height="18"/><circle cx="${113 + k * 62}" cy="91" r="4"/>`).join("")}</g><g fill="#7b6d63" opacity=".8"><rect x="360" y="20" width="90" height="34"/><polygon points="390,20 405,0 420,20"/></g>`,
    etna: () => cielo("#89b9e4", "#e9f1f6") + nubes + `<rect y="142" width="800" height="28" fill="#2f78b8"/><polygon points="80,150 380,30 440,30 740,150" fill="#5b4f4a"/><polygon points="370,34 450,34 470,52 350,52" fill="#fff"/><path d="M410 30 q-30 -10 -10 -24 q30 -6 10 -22" stroke="#aaa" stroke-width="14" fill="none" opacity=".6" stroke-linecap="round"/>` + [130, 650].map((x) => `<ellipse cx="${x}" cy="138" rx="30" ry="10" fill="#6d8a3a"/>`).join(""),
    copenhague: () => cielo("#a0cdee", "#eef6fb") + nubes + `<rect y="140" width="800" height="30" fill="#2f78b8"/>${Array.from({ length: 11 }, (_, k) => `<g transform="translate(${30 + k * 70} 140)"><rect x="0" y="-${60 + (k % 3) * 10}" width="60" height="${60 + (k % 3) * 10}" fill="${["#e74c3c", "#f1c40f", "#3498db", "#e67e22", "#2ecc71", "#9b59b6"][k % 6]}"/><polygon points="0,-${60 + (k % 3) * 10} 60,-${60 + (k % 3) * 10} 30,-${82 + (k % 3) * 10}" fill="#7a2e22"/><rect x="10" y="-40" width="10" height="12" fill="#fff"/><rect x="40" y="-40" width="10" height="12" fill="#fff"/></g>`).join("")}<rect x="300" y="60" width="4" height="84" fill="#5b3a1e"/><polygon points="304,64 340,110 304,110" fill="#fff"/>`,
    estrasburgo: () => cielo("#7fb4ea", "#eef4ff") + `<g transform="translate(400 54)">${Array.from({ length: 12 }, (_, k) => `<path transform="translate(${36 * Math.cos(k * Math.PI / 6)} ${36 * Math.sin(k * Math.PI / 6)}) scale(.55)" d="M0-13L3.8-4.2L13-4L5.8 2.2L8 11.5L0 6.3L-8 11.5L-5.8 2.2L-13-4L-3.8-4.2Z" fill="#ffcc00"/>`).join("")}</g><g fill="#c78d74"><rect x="120" y="70" width="70" height="100"/><polygon points="140,70 170,70 155,8"/><rect x="190" y="100" width="90" height="70"/>${[200, 225, 250].map((x) => `<path d="M${x} 170 V130 a8 8 0 0 1 16 0 V170Z" fill="#8a5a46"/>`).join("")}</g><g fill="#c7d6e6" stroke="#8aa1b8"><path d="M520 170 V110 a110 60 0 0 1 220 0 V170Z"/>${[540, 580, 620, 660, 700].map((x) => `<rect x="${x}" y="116" width="18" height="54" fill="#9fb8d1"/>`).join("")}</g>`
  };
  const fondoSVG = (k) => `<svg class="pc-fondo-svg" viewBox="0 0 800 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(FONDOS[k] || FONDOS.irati)()}</svg>`;

  /* ---------- Bloques (Blockly) ---------- */
  const COND_TXT = { camino: "hay camino delante", agua: "hay agua delante", lava: "hay lava delante", arbol: "hay un árbol delante", roca: "hay una roca delante", oveja: "hay una oveja delante" };
  const EV_TXT = { placa: "⚡ Cuando pise una placa", estrella: "⭐ Cuando recoja una estrella", agua: "🌊 Cuando haya agua delante", lava: "🌋 Cuando haya lava delante", arbol: "🌲 Cuando haya un árbol delante", oveja: "🐑 Cuando haya una oveja delante", surco: "🌱 Cuando pise un surco" };
  // Bajo el mar (Viaje acuático) las mismas condiciones y eventos se llaman de otra forma.
  const COND_MAR = { camino: "hay camino delante", agua: "hay una sima delante", lava: "hay una fumarola delante", arbol: "hay un alga delante", roca: "hay una roca delante", oveja: "hay un animal delante" };
  const EV_MAR = { placa: "⚡ Cuando pise una placa", estrella: "⭐ Cuando recoja una estrella de mar", agua: "🕳️ Cuando haya una sima delante", lava: "♨️ Cuando haya una fumarola delante", arbol: "🌿 Cuando haya un alga delante", oveja: "🐢 Cuando haya un animal delante", surco: "🌱 Cuando pase por un hueco sin posidonia" };
  const condTxt = (k) => (enMar() ? COND_MAR : COND_TXT)[k] || k;
  const evTxt = (k) => (enMar() ? EV_MAR : EV_TXT)[k] || k;
  const NOMBRES = { avanzar: "Avanzar", izq: "Girar a la izquierda", der: "Girar a la derecha", romper: "Romper", colocar: "Colocar", repetir: "Repetir", si: "Si", sisino: "Si / si no", hasta: "Repetir hasta llegar", mientras: "Repetir mientras", plantar: "Plantar", esquilar: "Esquilar" };
  let bloquesDefinidos = false;
  function definirBloques() {
    if (bloquesDefinidos || !window.Blockly) return;
    bloquesDefinidos = true;
    const B = window.Blockly;
    const COL = { inicio: "#14225a", mov: "#3a7bd5", giro: "#8a4fd8", romper: "#8d6e63", colocar: "#c0392b", rep: "#2f8f5b", si: "#c2477a", ev: "#e09a00" };
    const conds = Object.keys(COND_TXT).map((k) => [COND_TXT[k], k]);
    // El desplegable de condiciones se escribe con los nombres del tema de la pantalla (tierra o mar).
    const opcionesCond = () => Object.keys(COND_TXT).map((k) => [condTxt(k), k]);
    B.defineBlocksWithJsonArray([
      { type: "pc_inicio", message0: "▶ Al empezar", nextStatement: null, colour: COL.inicio, tooltip: "El programa principal empieza aquí." },
      { type: "pc_avanzar", message0: "↑ Avanzar", previousStatement: null, nextStatement: null, colour: COL.mov, tooltip: "Da un paso hacia delante." },
      { type: "pc_girar", message0: "Girar a la %1", args0: [{ type: "field_dropdown", name: "DIR", options: [["izquierda ↺", "izq"], ["derecha ↻", "der"]] }], previousStatement: null, nextStatement: null, colour: COL.giro, tooltip: "Gira sin moverte." },
      { type: "pc_romper", message0: "⛏ Romper", previousStatement: null, nextStatement: null, colour: COL.romper, tooltip: "Rompe el árbol o la roca que tienes delante y te lo guardas." },
      { type: "pc_plantar", message0: "🌱 Plantar", previousStatement: null, nextStatement: null, colour: "#5a9e2f", tooltip: "Siembra en la casilla en la que está Pini (tiene que ser un surco o un hueco del fondo)." },
      { type: "pc_esquilar", message0: "✂️ Esquilar", previousStatement: null, nextStatement: null, colour: "#b07a3a", tooltip: "Quita la lana a la oveja que tienes delante (no le hace daño: es como cortarle el pelo)." },
      { type: "pc_colocar", message0: "🧱 Colocar", previousStatement: null, nextStatement: null, colour: COL.colocar, tooltip: "Pone un bloque delante: puente sobre el agua, piedra sobre la lava o muro sobre un cimiento." },
      { type: "pc_repetir", message0: "Repetir %1 veces", args0: [{ type: "field_number", name: "N", value: 3, min: 1, max: 20, precision: 1 }], message1: "%1", args1: [{ type: "input_statement", name: "HACER" }], previousStatement: null, nextStatement: null, colour: COL.rep, tooltip: "Repite los bloques de dentro." },
      { type: "pc_hasta", message0: "Repetir hasta llegar al portal", message1: "%1", args1: [{ type: "input_statement", name: "HACER" }], previousStatement: null, nextStatement: null, colour: COL.rep, tooltip: "Repite lo de dentro hasta que Pini está en el portal." },
      { type: "pc_si", message0: "Si %1", args0: [{ type: "field_dropdown", name: "COND", options: conds }], message1: "%1", args1: [{ type: "input_statement", name: "HACER" }], previousStatement: null, nextStatement: null, colour: COL.si, tooltip: "Hace lo de dentro solo si se cumple." },
      { type: "pc_sisino", message0: "Si %1", args0: [{ type: "field_dropdown", name: "COND", options: conds }], message1: "%1", args1: [{ type: "input_statement", name: "HACER" }], message2: "si no %1", args2: [{ type: "input_statement", name: "SINO" }], previousStatement: null, nextStatement: null, colour: COL.si, tooltip: "Si se cumple hace lo primero; si no, lo segundo." },
      { type: "pc_mientras", message0: "Repetir mientras %1", args0: [{ type: "field_dropdown", name: "COND", options: conds }], message1: "%1", args1: [{ type: "input_statement", name: "HACER" }], previousStatement: null, nextStatement: null, colour: COL.rep, tooltip: "Repite lo de dentro mientras se cumpla. Lo mira antes de cada vuelta." }
    ]);
    // Condiciones y eventos con el texto del tema (los bloques se crean de nuevo en cada pantalla).
    ["pc_si", "pc_sisino", "pc_mientras"].forEach((t) => {
      const texto = t === "pc_mientras" ? "Repetir mientras %1" : "Si %1";
      const def = { message0: texto, args0: [{ type: "input_dummy", name: "C" }], message1: "%1", args1: [{ type: "input_statement", name: "HACER" }], previousStatement: null, nextStatement: null, colour: t === "pc_mientras" ? COL.rep : COL.si,
        tooltip: t === "pc_mientras" ? "Repite lo de dentro mientras se cumpla. Lo mira antes de cada vuelta." : t === "pc_si" ? "Hace lo de dentro solo si se cumple." : "Si se cumple hace lo primero; si no, lo segundo." };
      if (t === "pc_sisino") Object.assign(def, { message2: "si no %1", args2: [{ type: "input_statement", name: "SINO" }] });
      B.Blocks[t] = { init() { this.jsonInit(def); this.getInput("C").appendField(new B.FieldDropdown(opcionesCond), "COND"); } };
    });
    Object.keys(EV_TXT).forEach((k) => {
      B.Blocks["pc_ev_" + k] = { init() { this.jsonInit({ message0: evTxt(k), message1: "%1", args1: [{ type: "input_statement", name: "HACER" }], colour: COL.ev, tooltip: "Evento: lo de dentro se hace cada vez que pasa esto." }); } };
    });
  }
  function caja(n) {
    const c = [], b = n.bloques || [], tiene = (t) => b.indexOf(t) >= 0;
    const condsNivel = n.conds || ["camino", "agua", "lava", "arbol"];
    if (tiene("avanzar")) c.push({ kind: "block", type: "pc_avanzar" });
    if (tiene("girar")) { c.push({ kind: "block", type: "pc_girar", fields: { DIR: "izq" } }); c.push({ kind: "block", type: "pc_girar", fields: { DIR: "der" } }); }
    if (tiene("romper")) c.push({ kind: "block", type: "pc_romper" });
    if (tiene("colocar")) c.push({ kind: "block", type: "pc_colocar" });
    if (tiene("plantar")) c.push({ kind: "block", type: "pc_plantar" });
    if (tiene("esquilar")) c.push({ kind: "block", type: "pc_esquilar" });
    if (tiene("repetir")) c.push({ kind: "block", type: "pc_repetir" });
    if (tiene("hasta")) c.push({ kind: "block", type: "pc_hasta" });
    if (tiene("si")) c.push({ kind: "block", type: "pc_si", fields: { COND: condsNivel[0] } });
    if (tiene("sisino")) c.push({ kind: "block", type: "pc_sisino", fields: { COND: condsNivel[0] } });
    if (tiene("mientras")) c.push({ kind: "block", type: "pc_mientras", fields: { COND: "camino" } });
    (n.eventos || []).forEach((e) => c.push({ kind: "block", type: "pc_ev_" + e }));
    return { kind: "flyoutToolbox", contents: c };
  }
  function cadena(b) {
    const out = [];
    for (; b; b = b.getNextBlock()) {
      if (!b.isEnabled()) continue;
      const base = { id: b.id, fijo: !b.isDeletable() };
      const dentro = (k) => cadena(b.getInputTargetBlock(k));
      switch (b.type) {
        case "pc_avanzar": out.push(Object.assign(base, { t: "avanzar" })); break;
        case "pc_girar": out.push(Object.assign(base, { t: "girar", d: b.getFieldValue("DIR") })); break;
        case "pc_romper": out.push(Object.assign(base, { t: "romper" })); break;
        case "pc_colocar": out.push(Object.assign(base, { t: "colocar" })); break;
        case "pc_plantar": out.push(Object.assign(base, { t: "plantar" })); break;
        case "pc_esquilar": out.push(Object.assign(base, { t: "esquilar" })); break;
        case "pc_repetir": out.push(Object.assign(base, { t: "repetir", n: +b.getFieldValue("N") || 1, cuerpo: dentro("HACER") })); break;
        case "pc_hasta": out.push(Object.assign(base, { t: "hasta", cuerpo: dentro("HACER") })); break;
        case "pc_si": out.push(Object.assign(base, { t: "si", c: b.getFieldValue("COND"), cuerpo: dentro("HACER") })); break;
        case "pc_sisino": out.push(Object.assign(base, { t: "sisino", c: b.getFieldValue("COND"), cuerpo: dentro("HACER"), sino: dentro("SINO") })); break;
        case "pc_mientras": out.push(Object.assign(base, { t: "mientras", c: b.getFieldValue("COND"), cuerpo: dentro("HACER") })); break;
      }
    }
    return out;
  }
  function textoPrograma(l) {
    return (l || []).map((b) => b.t === "repetir" ? `Repetir ${b.n} [${textoPrograma(b.cuerpo)}]` : b.t === "hasta" ? `Repetir hasta llegar [${textoPrograma(b.cuerpo)}]` : b.t === "mientras" ? `Repetir mientras ${condTxt(b.c)} [${textoPrograma(b.cuerpo)}]` : b.t === "si" ? `Si ${condTxt(b.c)} [${textoPrograma(b.cuerpo)}]` : b.t === "sisino" ? `Si ${condTxt(b.c)} [${textoPrograma(b.cuerpo)}] si no [${textoPrograma(b.sino)}]` : b.t === "girar" ? NOMBRES[b.d] : NOMBRES[b.t]).join(", ");
  }

  /* ---------- Pantalla de juego ---------- */
  let raiz = null, ws = null, ai = 0, ni = 0, nivel = null, intentos = 0, corriendo = 0, velocidad = 380;
  function montarPantalla() {
    if (raiz) return raiz;
    raiz = document.createElement("main");
    raiz.id = "pinicraft"; raiz.hidden = true;
    raiz.innerHTML = `
      <div class="barra-juego"><div class="envoltura">
        <button class="volver" id="pc-volver">← Programa</button>
        <div><h2 id="pc-titulo"></h2><div class="pais" id="pc-pais"></div></div>
        <div class="contador" id="pc-hud"></div>
      </div></div>
      <div class="envoltura">
        <div class="pc-fondo" id="pc-fondo"></div>
        <div class="objetivo"><div class="cara" id="pc-cara"></div><div class="pc-compa" id="pc-compa"></div><p><button type="button" class="leer mini" id="pc-leer" hidden aria-label="Escuchar">🔊</button> <strong id="pc-objetivo"></strong><br><span class="dato" id="pc-dato"></span><span class="indicador" id="pc-ind"></span></p></div>
        <div class="juego con-puzle pc-juego">
          <div class="tablero-marco"><div class="pc-tablero" id="pc-tablero"></div><div class="pc-toast" id="pc-toast" hidden></div></div>
          <div class="editor">
            <div class="panel panel-puzle">
              <h3>Tu programa <small id="pc-cuenta"></small></h3>
              <p class="ayuda" id="pc-ayuda"></p>
              <div class="pc-ac-botones" id="pc-ac-botones" hidden></div>
              <div id="pc-blockly" class="blockly-area"></div>
            </div>
            <p class="aviso" id="pc-aviso" hidden></p>
            <div class="rb-pista pista-prog-caja" id="pc-pista" hidden aria-live="polite"></div>
            <div class="controles">
              <button class="btn" id="pc-ejecutar">▶ Ejecutar</button>
              <button class="btn sec" id="pc-reiniciar">Reiniciar</button>
              <button class="btn sec" id="pc-btn-pista" type="button">💡 Pista</button>
              <label class="velocidad">Velocidad <select id="pc-vel"><option value="600">Lenta</option><option value="380" selected>Normal</option><option value="160">Rápida</option></select></label>
            </div>
          </div>
        </div>
      </div>`;
    const juego = $("#juego");
    (juego && juego.parentNode ? juego.parentNode : document.body).insertBefore(raiz, juego ? juego.nextSibling : null);
    $("#pc-volver").onclick = () => { location.hash = "programa"; };
    $("#pc-ejecutar").onclick = ejecutar;
    $("#pc-reiniciar").onclick = () => { corriendo++; pintarTablero(); aviso(null); botones(false); if (ws) ws.highlightBlock(null); };
    $("#pc-btn-pista").onclick = darPistaPC;
    $("#pc-leer").onclick = () => { if (window.LeerAC) window.LeerAC($("#pc-objetivo").textContent); };
    $("#pc-vel").onchange = (e) => { velocidad = +e.target.value || 380; };
    return raiz;
  }
  function personaje() {
    let id = "pini"; try { id = (JSON.parse(localStorage.getItem("rumbo-a-europa-v1") || "{}") || {}).personaje || "pini"; } catch (e) {}
    return (window.PERSONAJES || []).find((p) => p.id === id) || (window.PERSONAJES || [])[0] || { nombre: "Pini", foto: "img/pini.png" };
  }
  function abrir(a, i) {
    montarPantalla();
    if (nivel) guardarYa();   // la pantalla anterior, antes de cambiar
    corriendo++;
    ai = a; ni = i; nivel = AVS[a].niveles[i]; intentos = 0; temaActual = nivel.tema || "tierra";
    ["#inicio", "#juego", "#robotica", "#rincones"].forEach((s) => { const e = $(s); if (e) e.hidden = true; });
    raiz.hidden = false; raiz.classList.toggle("pc-mar", enMar());
    document.body.dataset.seccion = "programa";
    document.body.classList.add("en-pinicraft");
    const av = AVS[a], p = personaje();
    $("#pc-titulo").textContent = nivel.lugar;
    $("#pc-pais").textContent = `${nivel.pais} · ${av.nombre} · ${i + 1} de ${av.niveles.length}`;
    $("#pc-objetivo").textContent = nivel.objetivo;
    $("#pc-dato").textContent = nivel.dato;
    const cod = indicadorDe(a, i), txt = (((window.INDICADORES || {})["5º"] || {})[cod]) || "";
    $("#pc-ind").innerHTML = `<b>Indicador ${esc(cod)}</b> ${esc(txt)}`;
    $("#pc-cara").innerHTML = p.foto ? `<img src="${esc(p.foto)}" alt="${esc(p.nombre)}">` : "";
    const compa = COMPAS[av.id];
    $("#pc-compa").innerHTML = compa ? `${compa.svg}<span>${esc(compa.nombre)}</span>` : "";
    $("#pc-fondo").innerHTML = fondoSVG(nivel.fondo) + `<span class="pc-fondo-txt">${esc(nivel.lugar)} · ${esc(nivel.pais)}</span>`;
    $("#pc-ayuda").textContent = AC ? "Toca los botones grandes para poner los bloques en orden (o arrástralos). Luego pulsa ▶ Ejecutar." : nivel.fijo
      ? "El programa principal ya está puesto (con candado). Arrastra un evento amarillo «Cuando…» y mete dentro lo que Pini tiene que hacer."
      : (nivel.eventos ? "Engancha el programa debajo de «Al empezar» y añade los eventos amarillos «Cuando…» que necesites." : "Arrastra bloques y engánchalos debajo de «Al empezar». Para borrar uno, llévalo a la papelera.");
    pintarTablero();
    aviso(null); botones(false); quitarPistasPC();
    window.scrollTo(0, 0);
    iniciarBlockly();
    $("#pc-leer").hidden = !AC || !window.LeerAC;
    botonesAC();
  }
  /* ---------- PiniCraft fácil: botones grandes que añaden el bloque al final del programa ---------- */
  function botonesAC() {
    const d = $("#pc-ac-botones"); if (!d) return;
    d.hidden = !AC; if (!AC) { d.innerHTML = ""; return; }
    const b = nivel.bloques || [], L = [];
    if (b.includes("avanzar")) L.push(["pc_avanzar", null, "⬆️", "Avanzar"]);
    if (b.includes("girar")) { L.push(["pc_girar", "izq", "↩️", "Izquierda"]); L.push(["pc_girar", "der", "↪️", "Derecha"]); }
    if (b.includes("romper")) L.push(["pc_romper", null, "⛏", "Romper"]);
    if (b.includes("colocar")) L.push(["pc_colocar", null, "🧱", "Colocar"]);
    d.innerHTML = `<span class="pc-ac-txt">Toca para añadir:</span>` + L.map((x, k) => `<button type="button" class="pc-ac-btn" data-k="${k}"><span>${x[2]}</span>${x[3]}</button>`).join("") +
      `<button type="button" class="pc-ac-btn quitar" data-quitar="1"><span>⌫</span>Quitar</button>`;
    d.querySelectorAll("[data-k]").forEach((x) => (x.onclick = () => añadirAC(L[+x.dataset.k])));
    d.querySelector("[data-quitar]").onclick = () => { const u = ultimoAC(); if (u && u.type !== "pc_inicio") u.dispose(true); };
  }
  function ultimoAC() {
    if (!ws) return null;
    let u = ws.getTopBlocks(false).find((x) => x.type === "pc_inicio");
    while (u && u.getNextBlock()) u = u.getNextBlock();
    return u;
  }
  function añadirAC(x) {
    const u = ultimoAC(); if (!u) return;
    const nb = ws.newBlock(x[0]); if (x[1]) nb.setFieldValue(x[1], "DIR");
    nb.initSvg(); nb.render();
    // Si lo último es un Repetir vacío, el bloque va dentro.
    const dentro = u.type === "pc_repetir" && !u.getInputTargetBlock("HACER") ? u.getInput("HACER").connection : u.nextConnection;
    dentro.connect(nb.previousConnection);
  }
  function iniciarBlockly() {
    const div = $("#pc-blockly");
    if (ws) { ws.dispose(); ws = null; }
    if (!window.Blockly) { div.innerHTML = "<p class='aviso'>No se ha podido cargar el editor de bloques. Recarga la página.</p>"; return; }
    definirBloques();
    const B = window.Blockly;
    const tema = B.Theme.defineTheme("pinicraft", { base: B.Themes.Classic, fontStyle: { family: "Nunito, 'Segoe UI', sans-serif", weight: "800", size: 13 },
      componentStyles: { workspaceBackgroundColour: "#f6f8f7", flyoutBackgroundColour: "#e9e3d6", flyoutOpacity: 1, scrollbarColour: "#c7d1cc", insertionMarkerColour: "#14225a", insertionMarkerOpacity: 0.3 } });
    ws = B.inject(div, {
      toolbox: caja(nivel), media: "js/vendor/media/", renderer: "zelos", theme: tema, trashcan: true, sounds: false,
      move: { scrollbars: true, drag: true, wheel: true },
      zoom: { controls: true, wheel: false, startScale: AC ? 1 : window.innerWidth < 600 ? 0.65 : 0.85, maxScale: 1.4, minScale: 0.5 },
      grid: { spacing: 24, length: 2, colour: "#dfe6e2", snap: false }
    });
    const bloqueado = { deletable: false, movable: false, editable: false };
    const ini = { type: "pc_inicio", x: 20, y: 20, deletable: false };
    if (nivel.fijo === "hasta-avanzar") Object.assign(ini, { movable: false, next: { block: Object.assign({ type: "pc_hasta", inputs: { HACER: { block: Object.assign({ type: "pc_avanzar" }, bloqueado) } } }, bloqueado) } });
    // Si el alumno ya tenía bloques en esta pantalla (aunque fuera a medias), salen como los dejó.
    const guardado = (misBlq()[clave(ai, ni)] || {}).b;
    let puesto = false;
    if (guardado && JSON.stringify(guardado).indexOf('"pc_inicio"') >= 0) {
      try { B.serialization.workspaces.load(guardado, ws); puesto = ws.getTopBlocks(false).some((b) => b.type === "pc_inicio"); } catch (e) { puesto = false; }
      if (!puesto) ws.clear();
    }
    if (!puesto) B.serialization.blocks.append(ini, ws);
    ws.addChangeListener(B.Events.disableOrphans);
    ws.addChangeListener((e) => { if (!e.isUiEvent) { cuenta(); programarGuardado(); } });
    cuenta();
    setTimeout(() => { try { B.svgResize(ws); } catch (e) {} }, 60);
  }
  function leer() {
    const prog = { main: [], eventos: {} }, dobles = [];
    if (!ws) return { prog, dobles };
    ws.getTopBlocks(true).forEach((b) => {
      if (b.type === "pc_inicio") prog.main = cadena(b.getNextBlock());
      else if (b.type.indexOf("pc_ev_") === 0) {
        const k = b.type.slice(6);
        if (prog.eventos[k]) dobles.push(evTxt(k)); else prog.eventos[k] = cadena(b.getInputTargetBlock("HACER"));
      }
    });
    return { prog, dobles };
  }
  function cuenta() {
    const { prog } = leer(), n = M.contarBloques(prog);
    $("#pc-cuenta").textContent = `${n} bloque${n === 1 ? "" : "s"} · reto: ${nivel.reto}`;
    return n;
  }
  function pintarTablero() {
    const t = $("#pc-tablero"), filas = nivel.mapa.length, cols = nivel.mapa[0].length;
    t.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    t.style.maxWidth = Math.min(cols * 84, 760) + "px";
    let h = "";
    nivel.mapa.forEach((f, y) => f.split("").forEach((c, x) => { h += `<div class="pc-celda" data-xy="${x},${y}"><svg viewBox="0 0 40 40">${casilla(c, nivel.suelo, x * 7 + y * 13)}</svg></div>`; }));
    const p = personaje();
    h += `<div class="pc-sprite" id="pc-sprite"><div class="pc-sombra"></div>${p.foto ? `<img src="${esc(p.foto)}" alt="" draggable="false">` : ""}${TRAJES[AVS[ai].id] || ""}<span class="pc-flecha">➜</span></div>`;
    t.innerHTML = h;
    const s0 = M.estadoInicial(nivel);
    colocar(s0.x, s0.y, s0.dir, true);
    hud(s0);
  }
  function colocar(x, y, dir, sinAnim) {
    const s = $("#pc-sprite"), filas = nivel.mapa.length, cols = nivel.mapa[0].length;
    if (sinAnim) s.style.transition = "none";
    s.style.width = `calc((100% - ${(cols - 1) * 2}px) / ${cols})`;
    s.style.height = `calc((100% - ${(filas - 1) * 2}px) / ${filas})`;
    s.style.left = `calc(${x} * ((100% - ${(cols - 1) * 2}px) / ${cols} + 2px))`;
    s.style.top = `calc(${y} * ((100% - ${(filas - 1) * 2}px) / ${filas} + 2px))`;
    $(".pc-flecha", s).style.transform = `rotate(${dir * 90}deg)`;
    s.classList.toggle("izquierda", dir === 2);
    if (sinAnim) { void s.offsetWidth; s.style.transition = ""; }
  }
  function cambiarCasilla(x, y, c) {
    const el = $(`#pc-tablero [data-xy="${x},${y}"]`);
    if (el) { el.innerHTML = `<svg viewBox="0 0 40 40">${casilla(c, nivel.suelo, x * 7 + y * 13)}</svg>`; el.classList.remove("pc-pum"); void el.offsetWidth; el.classList.add("pc-pum"); }
  }
  function hud(p) {
    const s0 = M.estadoInicial(nivel), L = [];
    if (s0.totalPinas) L.push(`${enMar() ? "🦪" : "🌰"} ${p.pinas || 0}/${s0.totalPinas}`);
    if (s0.totalEstrellas) L.push(`${enMar() ? "🌟" : "⭐"} ${p.estrellas || 0}/${s0.totalEstrellas}`);
    if (s0.maderaPedida || (nivel.bloques || []).indexOf("romper") >= 0) L.push(`${enMar() ? "🌿" : "🪵"} ${p.madera || 0}${s0.maderaPedida ? "/" + s0.maderaPedida : ""}`);
    if ((p.piedra || 0) > 0) L.push(`🪨 ${p.piedra}`);
    if (s0.cimientos) L.push(`🧱 muros`);
    if (s0.surcos) L.push(`🌱 ${s0.surcos - (p.surcos != null ? p.surcos : s0.surcos)}/${s0.surcos}`);
    if (s0.lanaPedida) L.push(`🧶 ${p.lana || 0}/${s0.lanaPedida}`);
    $("#pc-hud").textContent = L.join("  ·  ");
  }
  function aviso(t, tipo) { const a = $("#pc-aviso"); a.hidden = !t; a.textContent = t || ""; a.className = "aviso" + (tipo ? " " + tipo : ""); }
  function botones(on) { $("#pc-ejecutar").disabled = !!on; }
  function toast(t) { const e = $("#pc-toast"); e.textContent = t; e.hidden = false; clearTimeout(e._t); e._t = setTimeout(() => (e.hidden = true), Math.max(700, velocidad * 2)); }
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  async function ejecutar() {
    if (!ws) return;
    const { prog, dobles } = leer();
    if (dobles.length) { aviso(`Solo puede haber un evento de cada tipo: tienes repetido «${dobles[0]}».`); return; }
    if (!prog.main.length && !Object.keys(prog.eventos).length) { aviso("Engancha algún bloque debajo de «Al empezar»."); return; }
    intentos++;
    const yo = ++corriendo;
    pintarTablero(); aviso(null); botones(true);
    const r = M.simular(nivel, prog);
    for (const p of r.pasos) {
      if (yo !== corriendo) return;
      if (p.id) ws.highlightBlock(p.id);
      if (p.accion === "evento") toast(evTxt(p.evento));
      if (p.cambio) cambiarCasilla(p.cambio[0], p.cambio[1], p.cambio[3]);
      if (p.recoge) cambiarCasilla(p.x, p.y, ".");
      if (["avanzar", "girar", "agua", "lava", "choque", "inicio"].indexOf(p.accion) >= 0) colocar(p.x, p.y, p.dir);
      if (p.accion === "agua" || p.accion === "lava") $("#pc-sprite").classList.add("pc-cae");
      if (p.accion === "choque") { $("#pc-sprite").classList.remove("pc-choca"); void $("#pc-sprite").offsetWidth; $("#pc-sprite").classList.add("pc-choca"); }
      hud(p);
      await espera(["bucle", "si", "inicio", "evento"].indexOf(p.accion) >= 0 ? velocidad / 3 : velocidad);
    }
    if (yo !== corriendo) return;
    ws.highlightBlock(null);
    botones(false);
    if (r.ok) victoria(prog);
    else {
      aviso(r.motivo || "Todavía no lo has conseguido. ¡Prueba otra vez!");
      consejoFalloPC(r);
      if (V() && !hecho(ai, ni)) V().registrar(clave(ai, ni), { nota: V().nota({ completado: false, parcial: r.parcial, intentos }), intentos, codigo: indicadorDe(ai, ni), pantalla: "Programación", actividad: actividad(ai, ni) });
    }
  }

  /* ---------- Pistas (23-dic, pedido del profe: «como en el trimestre anterior», igual que en Programa) ----------
     Al fallar: el aviso pasa a la caja amarilla con hacia dónde mira Pini, qué tiene delante y qué bloque le puede faltar.
     Botón «💡 Pista»: 1.ª la idea y el camino, 2.ª el programa con huecos, 3.ª el programa entero + «🎬 Ver el recorrido».
     Desde el 2.º fallo el botón parpadea. Soluciones (comprobadas con el motor) en js/pistas-pinicraft.js. */
  let fallosPC = 0, nivelPistaPC = 0, demoPC = 0;
  const DIR_PC = [["la derecha", "→"], ["abajo", "↓"], ["la izquierda", "←"], ["arriba", "↑"]];
  const VIDEOS_PC = {
    secuencia: { url: "https://www.youtube.com/watch?v=9ImFVrOy-U4", txt: "¿Qué es un algoritmo? (Smile and Learn)" },
    repetir: { url: "https://www.youtube.com/watch?v=fwOgu-FVP3w", txt: "¿Qué es un bucle? Repetir un número de veces (Smile and Learn)" },
    hasta: { url: "https://www.youtube.com/watch?v=65Ed9c8ucaY", txt: "Repetir mientras se cumpla algo: el bucle WHILE (Smile and Learn)" },
    si: { url: "https://www.youtube.com/watch?v=HJPyzX6RCFY", txt: "Los bloques «Si» y «Si… si no» (INTEF)" }
  };
  const ICONO = { avanzar: "↑", izq: "↺", der: "↻", romper: "⛏", colocar: "🧱", plantar: "🌱", esquilar: "✂️" };
  function solucionPC() {
    const s = ((window.SOLUCIONES_PC || {})[AVS[ai].id] || [])[ni];
    if (!s) return null;
    try { return M.simular(nivel, s).ok ? s : null; } catch (e) { return null; }
  }
  function queEs(c) {
    const mar = enMar();
    const T = { T: mar ? "un alga gigante 🌿" : "un árbol 🌲", R: "una roca 🪨", A: mar ? "una sima 🕳️" : "agua 🌊", L: mar ? "una fumarola ♨️" : "lava 🌋", W: mar ? "un animal" : "una oveja con lana 🐑", w: "una oveja ya esquilada 🐑",
      X: mar ? "coral (no se rompe)" : "un seto o una casa (no se rompe)", C: "un cimiento", G: mar ? "el portal de burbujas" : "el portal", N: mar ? "una perla" : "una piña", E: "una estrella", Q: "una placa", S: mar ? "un hueco sin posidonia" : "un surco" };
    return c === null ? "el borde del mapa" : T[c] || "camino libre";
  }
  function listaHTML(l, huecos) {
    if (!l || !l.length) return `<ol class="pista-prog"><li><span class="pb hueco">${huecos ? "¿Qué hace aquí?" : "(nada)"}</span></li></ol>`;
    return `<ol class="pista-prog">${l.map((b) => {
      const candado = b.fijo ? " 🔒" : "";
      if (b.t === "repetir") return `<li><span class="pb c-repetir">⟳ Repetir ${huecos ? "<b>¿?</b>" : b.n} veces</span>${listaHTML(b.cuerpo, huecos)}</li>`;
      if (b.t === "hasta") return `<li><span class="pb c-hasta">⚑ Repetir hasta llegar al portal${candado}</span>${listaHTML(b.cuerpo, huecos)}</li>`;
      if (b.t === "mientras") return `<li><span class="pb c-repetir">⟳ Repetir mientras ${esc(condTxt(b.c))}</span>${listaHTML(b.cuerpo, huecos)}</li>`;
      if (b.t === "si" || b.t === "sisino") {
        const dentro = (x) => huecos ? `<ol class="pista-prog"><li><span class="pb hueco">¿Qué hace aquí?</span></li></ol>` : listaHTML(x, false);
        return `<li><span class="pb c-si">? Si ${esc(condTxt(b.c))}</span>${dentro(b.cuerpo)}${b.t === "sisino" ? `<span class="pb c-si">si no</span>${dentro(b.sino)}` : ""}</li>`;
      }
      const k = b.t === "girar" ? b.d : b.t;
      return `<li><span class="pb t-${k}">${ICONO[k] || ""} ${NOMBRES[k] || k}${candado}</span></li>`;
    }).join("")}</ol>`;
  }
  function progPC(sol, huecos) {
    let h = `<p class="pista-sub"><span class="pb c-inicio">▶ Al empezar</span></p>${sol.main.length ? listaHTML(sol.main, huecos) : ""}`;
    Object.keys(sol.eventos || {}).forEach((k) => { h += `<p class="pista-sub"><span class="pb c-ev">${esc(evTxt(k))}</span></p>${listaHTML(sol.eventos[k], huecos)}`; });
    return h;
  }
  // El camino de la solución, contado con frases («Avanzar 3 veces →», «Romper el árbol»…).
  function caminoPC(sol) {
    const r = M.simular(nivel, sol), out = []; let dir = nivel.dir || 0;
    r.pasos.forEach((p) => {
      let f = null;
      if (p.accion === "avanzar") {
        const extra = p.recoge ? ` (${queEs(p.recoge)})` : nivel.mapa[p.y][p.x] === "G" ? " (¡portal!)" : "";
        const u = out[out.length - 1];
        if (u && u.t === "avanzar" && !u.extra) { u.n++; u.extra = extra; u.dir = p.dir; return; }
        out.push({ t: "avanzar", n: 1, dir: p.dir, extra }); return;
      }
      if (p.accion === "girar") { const d = (p.dir - dir + 4) % 4 === 1 ? "der" : "izq"; dir = p.dir; f = `${ICONO[d]} ${NOMBRES[d]} (ahora miras hacia ${DIR_PC[p.dir][0]} ${DIR_PC[p.dir][1]})`; }
      else if (p.accion === "romper") f = `⛏ Romper ${queEs(p.cambio[2])}`;
      else if (p.accion === "colocar") f = `🧱 Colocar un bloque sobre ${queEs(p.cambio[2])}`;
      else if (p.accion === "plantar") f = `🌱 Plantar en ${queEs("S")}`;
      else if (p.accion === "esquilar") f = `✂️ Esquilar ${queEs("W")}`;
      if (f) out.push({ f });
      dir = p.dir;
    });
    return out.map((o) => o.f || `↑ Avanzar${o.n > 1 ? " " + o.n + " veces" : ""} ${DIR_PC[o.dir][1]}${o.extra}`);
  }
  function ideaPC() {
    const b = nivel.bloques || [], ev = nivel.eventos || [];
    const extra = (b.includes("plantar") ? " 🌱 Plantar se usa con Pini encima del surco." : "") + (b.includes("esquilar") ? " ✂️ Esquilar se usa con la oveja delante." : "");
    if (AC) {
      const sol = solucionPC();
      if (sol && sol.main.some((x) => x.t === "repetir")) return { video: "repetir", txt: "Mete ⬆️ Avanzar dentro de 🔁 Repetir y pon cuántas veces. Así usas menos bloques." };
      return { video: "secuencia", txt: "Pon los bloques en orden, uno detrás de otro. Mira hacia dónde mira Pini antes de girar. Si hay algo delante (un árbol, un alga, agua o una sima), usa ⛏ Romper o 🧱 Colocar antes de avanzar." };
    }
    if (ev.length) return { video: b.includes("sisino") || b.includes("si") ? "si" : null, txt: "Los eventos amarillos «Cuando…» se ponen en marcha solos cada vez que pasa eso (pisar una placa, tener agua delante…). El programa principal solo hace andar a Pini; lo especial va dentro de cada evento. Piensa: ¿qué tiene que hacer Pini cada vez que pasa?" + extra };
    if (b.includes("mientras")) return { video: "hasta", txt: "«Repetir mientras…» repite lo de dentro mientras se cumpla la condición, sin contar pasos. Por ejemplo: mientras haya camino delante, avanza; cuando se acabe, gira." + extra };
    if (b.includes("hasta") || b.includes("sisino")) return { video: "si", txt: "Un solo programa dentro de «⚑ Repetir hasta llegar al portal» tiene que servir para todo el camino. Dentro, pregunta con «? Si…» qué hay delante y decide qué hace Pini. Pruébalo con la velocidad Lenta." + extra };
    if (b.includes("si")) return { video: "si", txt: "Mete un «? Si…» dentro de un Repetir: Pini lo pregunta en cada vuelta y solo hace lo de dentro cuando hace falta." + extra };
    if (b.includes("repetir")) return { video: "repetir", txt: "Busca el trozo del camino que se repite y mételo dentro de un «⟳ Repetir». Cuenta cuántas veces se repite. Si dentro hay otro trozo que se repite, puedes poner un Repetir dentro de otro." + extra };
    return { video: "secuencia", txt: "Un programa es una lista de órdenes en orden. Mira hacia dónde mira Pini antes de cada giro: «Girar a la derecha» es la derecha de Pini, no la tuya." + extra };
  }
  function videoPC(k) { const v = VIDEOS_PC[k]; return v ? `<p class="pista-video">📺 <a href="${v.url}" target="_blank" rel="noopener">Vídeo: ${v.txt}</a></p>` : ""; }
  function cajaPC(html) {
    const p = $("#pc-pista"); if (!p) return;
    p.hidden = !html;
    p.innerHTML = html ? `<button type="button" class="pista-cerrar" aria-label="Cerrar la pista">✕</button>${AC && window.LeerAC ? `<button type="button" class="leer mini pc-pista-leer" aria-label="Escuchar">🔊</button>` : ""}${html}` : "";
    const l = p.querySelector(".pc-pista-leer"); if (l) l.onclick = () => window.LeerAC([...p.querySelectorAll("p, li")].map((e) => e.textContent).join(". "));
    const x = p.querySelector(".pista-cerrar"); if (x) x.onclick = () => cajaPC("");
    const v = p.querySelector("#pc-ver-demo"); if (v) v.onclick = recorridoPC;
    if (html) p.scrollTop = 0;
    if (ws && window.Blockly) setTimeout(() => { try { window.Blockly.svgResize(ws); } catch (e) {} }, 0);
  }
  function consejoFalloPC(r) {
    fallosPC++;
    const s = r.final, [dx, dy] = M.DIRS ? M.DIRS[s.dir] : [[1, 0], [0, 1], [-1, 0], [0, -1]][s.dir];
    const fila = s.mapa[s.y + dy], c = fila && fila[s.x + dx] !== undefined ? fila[s.x + dx] : null, b = nivel.bloques || [];
    const av = $("#pc-aviso"), txt = av && !av.hidden ? av.textContent : ""; if (av) av.hidden = true;
    let h = (txt ? `<p class="pista-aviso"><b>${esc(txt)}</b></p>` : "") + `<p><b>🔎 Lee esto:</b> Pini se ha quedado mirando hacia <b>${DIR_PC[s.dir][0]} ${DIR_PC[s.dir][1]}</b>. Delante tiene ${queEs(c)}.</p>`;
    let idea = "";
    if ((c === "T" || c === "R") && b.includes("romper")) idea = "Aquí le vendría bien «⛏ Romper».";
    else if ((c === "A" || c === "L") && b.includes("colocar")) idea = "Aquí le vendría bien «🧱 Colocar» antes de avanzar.";
    else if (c === "W" && b.includes("esquilar")) idea = "Aquí le vendría bien «✂️ Esquilar».";
    else if (s.mapa[s.y][s.x] === "S" && b.includes("plantar")) idea = "Está encima de un surco sin sembrar: le falta «🌱 Plantar».";
    else if (c === null || "TRAXLWw".indexOf(c) >= 0) idea = "Por aquí no puede seguir recto: ¿tenía que girar antes o ahora?";
    else idea = "Delante tiene camino: le han faltado bloques para seguir.";
    if ((nivel.eventos || []).length) idea += " ¿Lo has puesto dentro del evento «Cuando…» que toca?";
    else if (b.includes("hasta") || b.includes("mientras")) idea += " ¿Está dentro del bucle, para que lo haga cada vez?";
    h += `<p>${idea}</p>`;
    if (fallosPC >= 2) h += `<p>💡 ¿Te atascas? Pulsa <b>Pista</b>${fallosPC >= 3 ? " (la 3.ª enseña el programa y el recorrido 🎬)" : ""}.</p>`;
    cajaPC(h);
    $("#pc-btn-pista").classList.toggle("parpadea", fallosPC >= 2);
  }
  function darPistaPC() {
    nivelPistaPC = Math.min(3, nivelPistaPC + 1);
    $("#pc-btn-pista").classList.remove("parpadea");
    const idea = ideaPC(), sol = solucionPC();
    let h = `<p><b>💡 Pista 1 · La idea.</b> ${idea.txt}</p>`;
    if (sol) h += `<p>Pini empieza mirando hacia ${DIR_PC[nivel.dir || 0][0]} ${DIR_PC[nivel.dir || 0][1]}. Lo que tiene que hacer es:</p><ol>${caminoPC(sol).map((t) => `<li>${esc(t)}</li>`).join("")}</ol>`;
    if (nivelPistaPC >= 2 && sol) {
      const conHuecos = sol.main.some((b) => b.cuerpo && !b.fijo) || Object.keys(sol.eventos || {}).length;
      h += conHuecos ? `<p><b>💡 Pista 2 · El programa con huecos.</b> Tu programa puede tener esta forma. Rellena lo que falta:</p>${progPC(sol, true)}`
        : `<p><b>💡 Pista 2 · Así empieza el programa:</b></p>${progPC({ main: sol.main.slice(0, Math.ceil(sol.main.length / 2)) }, false)}<p><small>…y sigue tú.</small></p>`;
    }
    if (nivelPistaPC >= 3 && sol) {
      const n = M.contarBloques(sol);
      h += `<p><b>💡 Pista 3 · Un programa que funciona</b> (${n} bloque${n === 1 ? "" : "s"}${n <= nivel.reto ? ", ¡3 estrellas!" : ""}):</p>${progPC(sol, false)}<p><button type="button" class="btn sec" id="pc-ver-demo">🎬 Ver el recorrido</button></p>`;
    }
    h += videoPC(idea.video);
    if (idea.video === "si" && (nivel.bloques || []).includes("hasta")) h += videoPC("hasta");
    if (nivelPistaPC < 3) h += `<p><small>Pulsa otra vez «Pista» para más ayuda.</small></p>`;
    cajaPC(h);
  }
  // Línea amarilla que recorre el tablero por el camino de la solución.
  function recorridoPC() {
    const t = $("#pc-tablero"), sol = solucionPC(); if (!t || !sol) return;
    const centro = (x, y) => { const c = t.querySelector(`.pc-celda[data-xy="${x},${y}"]`); return c ? [c.offsetLeft + c.offsetWidth / 2, c.offsetTop + c.offsetHeight / 2] : [0, 0]; };
    const s0 = M.estadoInicial(nivel), xy = [centro(s0.x, s0.y)];
    M.simular(nivel, sol).pasos.forEach((p) => { if (p.accion === "avanzar") xy.push(centro(p.x, p.y)); });
    let svg = $("#pc-demo");
    if (!svg) { svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.id = "pc-demo"; t.appendChild(svg); }
    const g = Math.max(6, t.offsetWidth / nivel.mapa[0].length / 8);
    svg.setAttribute("viewBox", `0 0 ${t.offsetWidth} ${t.offsetHeight}`);
    svg.innerHTML = `<polyline fill="none" stroke="#ffd400" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round" opacity=".9" points="${xy.map((p) => p.join(",")).join(" ")}"/><circle r="${g * 1.4}" fill="#c8102e" stroke="#fff" stroke-width="${g / 2}"/>`;
    const linea = svg.querySelector("polyline"), punta = svg.querySelector("circle");
    let largo = 0; for (let k = 1; k < xy.length; k++) largo += Math.hypot(xy[k][0] - xy[k - 1][0], xy[k][1] - xy[k - 1][1]);
    linea.style.strokeDasharray = largo; linea.style.strokeDashoffset = largo; svg.style.display = "";
    const ms = Math.max(2500, xy.length * 450), t0 = performance.now(), yo = ++demoPC;
    (function paso(ahora) {
      if (yo !== demoPC) return;
      const k = Math.min(1, (ahora - t0) / ms); let r = k * largo, p = xy[0];
      linea.style.strokeDashoffset = largo - r;
      for (let i = 1; i < xy.length; i++) { const d = Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]); if (r <= d) { const f = d ? r / d : 0; p = [xy[i - 1][0] + (xy[i][0] - xy[i - 1][0]) * f, xy[i - 1][1] + (xy[i][1] - xy[i - 1][1]) * f]; break; } r -= d; p = xy[i]; }
      punta.setAttribute("cx", p[0]); punta.setAttribute("cy", p[1]);
      if (k < 1) requestAnimationFrame(paso); else setTimeout(() => { if (yo === demoPC) svg.style.display = "none"; }, 4000);
    })(t0);
  }
  function quitarPistasPC() {
    fallosPC = 0; nivelPistaPC = 0; demoPC++; cajaPC("");
    const d = $("#pc-demo"); if (d) d.style.display = "none";
    const b = $("#pc-btn-pista"); if (b) b.classList.remove("parpadea");
  }

  function victoria(prog) {
    quitarPistasPC();
    const n = M.contarBloques(prog), est = n <= nivel.reto ? 3 : n <= nivel.reto + 2 ? 2 : 1;
    apuntar(clave(ai, ni), est);
    const cod = indicadorDe(ai, ni);
    const nota = V() ? V().nota({ completado: true, parcial: false, intentos, bloques: n, reto: nivel.reto }) : null;
    const reg = V() ? V().registrar(clave(ai, ni), { nota, intentos, bloques: n, codigo: cod, pantalla: "Programación", actividad: actividad(ai, ni) }) : null;
    if (V()) V().enviar({ destino: destino(ai, ni), ciudad: nivel.lugar, estrellas: est, bloques: n, intentos, personaje: personaje().nombre,
      programa: (textoPrograma(prog.main) + Object.keys(prog.eventos).map((k) => ` | ${evTxt(k).replace(/^\S+ /, "")}: [${textoPrograma(prog.eventos[k])}]`).join("")).slice(0, 480),
      indicador: cod, valoracion: nota });
    const av = AVS[ai], ultimo = ni === av.niveles.length - 1, todas = todasHechas(ai);
    const estrellasEU = ai === 1 ? estrellasRecogidas() : 0;
    let h = `<div class="pc-premio">${ai === 1 ? banderaEstrellas(estrellasEU) : `<svg viewBox="0 0 40 40" width="110" height="110">${casilla("N", enMar() ? "mar" : "hierba", 1)}</svg>`}</div>
      <h2>¡${esc(nivel.lugar)} superado!</h2>
      <div class="grandes" aria-label="${est} de 3 estrellas"><b>${"★".repeat(est)}</b>${"★".repeat(3 - est)}</div>
      <p>${est === 3 ? `Programa perfecto: ${n} bloques.` : `Lo has hecho con ${n} bloques. ¿Puedes conseguirlo con ${nivel.reto}?`}</p>
      ${reg ? `<p class="val-ind">Indicador ${esc(cod)}: <b>${Math.max(nota, reg.nota)} de 5</b></p>` : ""}
      ${ai === 1 ? `<p>Estrellas de la bandera europea recuperadas: <b>${estrellasEU} de 12</b></p>` : ""}`;
    if (ultimo && todas) h += `<div class="diploma"><span class="etiqueta">Insignia</span><strong>${esc(alumno().nombre || "Viajero/a")}: ${esc(av.nombre)} completada</strong><p style="margin:4px 0 0">Has superado las ${av.niveles.length} pantallas. ${esc(av.fin || "")}${techoTxt(ai) ? " " + esc(techoTxt(ai)) : ""}</p></div>`;
    h += `<div class="acciones"><button class="btn sec" id="pcv-repetir">Repetir</button>${ultimo ? `<button class="btn" id="pcv-volver">${AVS[ai + 1] && todas ? "Ir a " + esc(AVS[ai + 1].nombre.replace(/^PiniCraft: /, "")) : "Volver a Programa"}</button>` : `<button class="btn" id="pcv-sig">Siguiente: ${esc(av.niveles[ni + 1].lugar)}</button>`}</div>`;
    const velo = $("#velo"), ven = $("#ventana");
    ven.innerHTML = h; velo.hidden = false;
    const cerrar = () => { velo.hidden = true; };
    $("#pcv-repetir").onclick = () => { cerrar(); pintarTablero(); };
    const sig = $("#pcv-sig"); if (sig) sig.onclick = () => { cerrar(); location.hash = `programa-pinicraft-${ai + 1}-${ni + 2}`; };
    const vol = $("#pcv-volver"); if (vol) vol.onclick = async () => {
      cerrar();
      if (AVS[ai + 1] && todas) { if (await pedirAutoeval(ai)) location.hash = `programa-pinicraft-${ai + 2}-1`; else location.hash = "programa"; }
      else { if (todas) await pedirAutoeval(ai); location.hash = "programa"; }
    };
    $("#pcv-repetir").focus();
  }
  function estrellasRecogidas() {
    const av = AVS[1]; let t = 0;
    av.niveles.forEach((n, i) => { if (hecho(1, i)) t += n.mapa.join("").split("E").length - 1; });
    return Math.min(12, t);
  }
  function banderaEstrellas(k) {
    return `<svg viewBox="-60 -40 120 80" width="150" height="100"><rect x="-60" y="-40" width="120" height="80" fill="#003399" rx="4"/>${Array.from({ length: 12 }, (_, j) => `<path transform="translate(${28 * Math.sin(j * Math.PI / 6)} ${-28 * Math.cos(j * Math.PI / 6)}) scale(.42)" d="M0-13L3.8-4.2L13-4L5.8 2.2L8 11.5L0 6.3L-8 11.5L-5.8 2.2L-13-4L-3.8-4.2Z" fill="${j < k ? "#ffcc00" : "#2a4fb0"}"/>`).join("")}</svg>`;
  }
  // Autoevaluación obligatoria al terminar una aventura (la guarda js/rincones.js en la pestaña Autoevaluación).
  async function pedirAutoeval(a) {
    if (!window.Autoeval || !window.Autoeval.asegurar) return true;
    try { return await window.Autoeval.asegurar(etapa(a)); } catch (e) { return true; }
  }

  /* ---------- Apartado «2.º trimestre» en la pantalla de Programa ---------- */
  function seccion() {
    let s = $("#pc-seccion");
    if (s) return s;
    const lista = $("#lista-destinos"); if (!lista) return null;
    const sec = lista.closest("section");
    s = document.createElement("section");
    s.className = "seccion pc-seccion"; s.id = "pc-seccion";
    s.innerHTML = `<div class="envoltura"><span class="etiqueta">2.º trimestre</span><h2 id="pc-sec-tit">Nuevas aventuras</h2><p class="intro" id="pc-sec-intro"></p><div id="pc-sec-lista"></div><div id="scratch-retos-lista"></div></div>`;
    sec.parentNode.insertBefore(s, sec.nextSibling);
    return s;
  }
  function pintarSeccion() {
    const s = seccion(); if (!s) return;
    const c = curso();
    s.hidden = !!window.ADAPTADO && (c !== "5º" || !AC);
    $("#pc-sec-tit", s).textContent = c === "6º" ? "Retos Scratch · Agencia EuroRuta" : "PiniCraft";
    $("#pc-sec-intro", s).textContent = c === "6º"
      ? "Seis retos de Scratch: cada uno con su ruta sencilla, intermedia y avanzada. Haz el proyecto en Pinicratch (o en scratch.mit.edu), guárdalo en OneDrive y márcalo aquí como terminado."
      : "Tres aventuras de bloques por los paisajes, monumentos y mares de Europa. Completa cada pantalla para abrir la siguiente. Aventurero llega hasta el aprobado, El viaje del héroe hasta el notable y Viaje acuático hasta el sobresaliente.";
    const L = $("#pc-sec-lista", s);
    if (AC) $("#pc-sec-intro", s).textContent = "Programa a Pini con flechas por el bosque, los monumentos y el fondo del mar. Completa cada pantalla para abrir la siguiente.";
    if (c !== "5º" || (window.ADAPTADO && !AC)) { L.innerHTML = ""; return; }
    L.innerHTML = AVS.map((av, a) => {
      const hechas = av.niveles.filter((_, i) => hecho(a, i)).length, abiertaAv = aventuraAbierta(a);
      const tarjetas = av.niveles.map((n, i) => {
        const ok = abierta(a, i), est = avance()[clave(a, i)] || 0;
        return `<button class="destino pc-destino" data-a="${a}" data-i="${i}" ${ok ? "" : "disabled"}>
          <span class="num">Pantalla ${i + 1} de ${av.niveles.length}</span>
          <span class="pc-mini">${fondoSVG(n.fondo)}</span>
          <strong>${esc(n.lugar)}</strong><span class="pais">${esc(n.pais)}</span>
          <span class="ind-mini">Ind. ${esc(indicadorDe(a, i))}</span>
          <span class="estrellas">${!ok ? "Bloqueado" : est ? "<b>" + "★".repeat(est) + "</b>" + "★".repeat(3 - est) : hecho(a, i) ? "<b>✓ Hecha</b>" : "★★★"}</span>
        </button>`;
      }).join("");
      return `<div class="aventura pc-aventura"><div class="aventura-cab"><span class="etiqueta">Aventura ${4 + a}</span><h3>${esc(av.nombre)}</h3><p>${esc(av.resumen)}${window.SA && !window.SA.pinicraft(a) ? " · " + esc(window.SA.aviso((window.SA_DE.pinicraft || [])[a])) : !abiertaAv ? (a === 0 ? " · Se abre al terminar las aventuras de los países." : ` · Se abre al superar las 10 pantallas de ${AVS[a - 1].nombre}.`) : ""}</p>${techoTxt(a) ? `<p class="pc-techo">🎯 ${esc(techoTxt(a))}</p>` : ""}<span class="aventura-cuenta">${hechas} / ${av.niveles.length}</span></div><div class="destinos">${tarjetas}</div></div>`;
    }).join("");
    L.querySelectorAll(".pc-destino").forEach((b) => (b.onclick = () => { location.hash = `programa-pinicraft-${+b.dataset.a + 1}-${+b.dataset.i + 1}`; }));
  }

  /* ---------- Rutas ---------- */
  async function enrutar() {
    const m = HASH.exec(location.hash);
    if (!m) {
      if (raiz && !raiz.hidden) { guardarYa(); raiz.hidden = true; corriendo++; document.body.classList.remove("en-pinicraft"); if (location.hash === "#programa") { const i = $("#inicio"); if (i) i.hidden = false; } }
      if (location.hash === "#programa") { pintarSeccion(); recuperarHoja().then(pintarSeccion); }
      return;
    }
    if (window.Candado && window.Candado.cerrado && window.Candado.cerrado()) { location.replace("#"); return; }
    const a = +m[1] - 1, i = +m[2] - 1;
    if (!esQuinto() || !AVS[a] || !AVS[a].niveles[i]) { location.replace("#programa"); return; }
    if (!alumno().nombre) { location.replace("#programa"); return; }
    await recuperarHoja();
    if (!abierta(a, i)) { alert(aventuraAbierta(a) ? "Esta pantalla está bloqueada: supera antes la anterior." : "Esta aventura todavía está cerrada."); location.replace("#programa"); return; }
    // Para entrar en una aventura hay que haber hecho la autoevaluación de la anterior.
    if (a > 0 && !(await pedirAutoeval(a - 1))) { location.replace("#programa"); return; }
    await recuperarBloques(a);   // bloques a medias guardados desde otro ordenador
    abrir(a, i);
  }
  window.addEventListener("hashchange", enrutar);
  ["alumno-cambiado", "progreso-remoto", "pinicraft-avance"].forEach((e) => window.addEventListener(e, () => { if (location.hash === "#programa" || location.hash === "" ) pintarSeccion(); }));
  window.addEventListener("resize", () => { if (ws && raiz && !raiz.hidden) try { window.Blockly.svgResize(ws); } catch (e) {} });
  pintarSeccion();
  enrutar();
  window.PiniCraft = { enrutar, pintarSeccion, recuperarHoja, hecho, AVS };
})();
