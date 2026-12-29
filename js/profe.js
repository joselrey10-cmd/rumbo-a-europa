/*
  PANEL DEL PROFESOR (#profe)
  Lee la pestaña "Valoraciones" de la hoja de Google con la clave del profesor (CLAVE_PROFE en el script)
  y permite ver por grupo y por alumno las notas de los cuatro rincones, y poner o corregir notas.
  Las notas que pone el profe se envían a la misma hoja como "Nota del profe".
*/
window.Profe = (function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const GRUPOS = ["P5A", "P5B", "P6A", "P6B"];
  const RINC = [
    { id: "crea", nombre: "Crea", color: "#e07a1f" }, { id: "prog", nombre: "Programa", color: "#3a7bd5" },
    { id: "rob", nombre: "Robótica", color: "#2f8f5b" }, { id: "piensa", nombre: "Piensa", color: "#8a4fd8" }
  ];
  const CLAVE_SES = "rumbo-profe-clave";
  let raiz = null, datos = null, grupo = "P5A", alumnoSel = null, extra = [], cambios = {}, cambiosCom = {}, avisoAlta = "", vista = "trabajo", enTabla = false, tablaDest = "";
  const trabajos = {};   // id del alumno -> filas de «Resultados» ya cargadas en esta sesión

  const G = (t) => (window.normGrupo ? window.normGrupo(t) : String(t || ""));
  const cursoDe = (g) => (/6/.test(g || "") ? "6º" : "5º");
  const igual = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  // Con adaptación curricular (a = alumno marcado) se enseña el texto del indicador adaptado (mismo número).
  const textoInd = (c, cod, a) => (a && esAC(a) && ((window.INDICADORES_AC || {})[c] || {})[cod]) || ((window.INDICADORES || {})[c] || {})[cod] || "";
  // a.adaptado lo trae el script en la vista de familias y en «Mis notas»; en el panel se mira la lista de adaptados.
  const esAC = (a) => !!a && (a.adaptado === true || (typeof esAdaptado === "function" && esAdaptado(a)));
  const columna = (destino, cod) => String(destino).slice(0, 60) + " · Ind. " + cod;
  /* Indicadores de una actividad para un alumno: los de ahora y, si en la hoja tiene notas con códigos
     antiguos (p. ej. tras cambiar los indicadores de 6º en SA1), también esos, para que no se pierdan. */
  function indsAl(x, a) {
    const pre = String(x.destino).slice(0, 60) + " · Ind. ", L = x.inds.slice();
    Object.keys((a && a.notas) || {}).forEach((k) => { if (k.indexOf(pre) === 0) { const c = k.slice(pre.length); if (L.indexOf(c) < 0) L.push(c); } });
    return L;
  }

  /* Todas las actividades de un curso, con su texto de "Actividad" tal como llega a la hoja. */
  // a (opcional): con adaptación curricular, Programa son las 10 pantallas de la aventura 1 (las que juega con flechas)
  // y Robótica solo el robot de flechas con sus 10 retos adaptados. Las columnas de la hoja son las mismas.
  function catalogo(c, a) {
    const L = [], ac = !!(a && esAC(a));
    ((window.CREA || {})[c] || []).forEach((a) => L.push({ rincon: "crea", titulo: `${a.sa} ${a.s} · ${a.titulo}`, destino: `Crea · ${a.sa} ${a.s} · ${a.titulo}`, ciudad: a.titulo, inds: a.ind }));
    // Retos ExtraTIC de Crea (voluntarios, 23-dic): se ven y se puntúan, pero no cuentan como pendientes ni para insignias.
    if (!ac) ((window.CREA_EXTRA || {})[c] || []).forEach((a) => L.push({ rincon: "crea", extra: true, titulo: `${a.sa} ${a.s} · ${a.titulo}`, destino: `Crea · ${a.sa} ${a.s} · ${a.titulo}`, ciudad: a.titulo, inds: a.ind }));
    (window.PROG_NIVELES || []).forEach((n, i) => {
      if (ac && n.aventura !== 0) return;
      const cod = ((window.INDICADOR_PROGRAMACION || {})[c] || {})[n.ciudad];
      L.push({ rincon: "prog", titulo: `${i + 1}. ${n.ciudad}`, destino: `Programación · ${i + 1}. ${n.ciudad}`, ciudad: n.ciudad, inds: cod ? [cod] : [], grupo: n.aventura, idx: i });
    });
    // Programa del 2.º trimestre: PiniCraft (5.º, js/pinicraft.js) y retos Scratch (6.º, js/scratch-retos.js).
    // Traen grupo de texto ("pc1", "pc2", "scratch") y nombreGrupo; los de Scratch son «terminables» como Crea.
    if (!ac && typeof window.PROG_EXTRA === "function") (window.PROG_EXTRA(c, a) || []).forEach((x) => L.push(x));
    // Con adaptación: PiniCraft fácil (5.º, 23-dic).
    if (ac && typeof window.PROG_EXTRA_AC === "function") (window.PROG_EXTRA_AC(c, a) || []).forEach((x) => L.push(x));
    const R = window.Robotica || {};
    Object.keys(R.MODOS || {}).filter((k) => !ac || k === "robot" || k === "essential" || k === "prime").forEach((k) => ((ac && window.RETOS_ROB_AC) || (R.retosDe ? R.retosDe(k) : R.RETOS) || []).forEach((r, i) => {
      const cod = (((window.INDICADOR_ROBOTICA || {})[c] || {})[k] || [])[i];
      L.push({ rincon: "rob", titulo: `${R.MODOS[k].nombre} · ${r.titulo}`, destino: `Robótica · ${R.MODOS[k].nombre} · reto ${i + 1}`, ciudad: r.titulo, inds: cod ? [cod] : [], grupo: k, n: i + 1, reto: r.titulo });
    }));
    (window.PIENSA || []).forEach((p) => L.push({ rincon: "piensa", titulo: p.titulo, destino: `Piensa · ${p.titulo}`, ciudad: p.titulo, slug: p.slug, inds: (c === "6º" ? p.i6 : p.i5).map((x) => x[0]) }));
    // 29-dic: juego Ciberpatrulla Pini (ciberpatrulla/), una parte por parada de Piensa (también con adaptación, con dibujos).
    // Voluntario: se ve y se puntúa, pero no cuenta como pendiente ni para insignias.
    if (typeof window.CIBER_INDICADORES === "function") (window.CIBER_PARADAS || []).forEach((p) => L.push({ rincon: "piensa", extra: true,
      titulo: `Ciberpatrulla · ${p.titulo}`, destino: window.CIBER_DESTINO(p), ciudad: `Ciberpatrulla · ${p.titulo}`, slug: "ciberpatrulla-" + p.slug,
      inds: window.CIBER_INDICADORES(ac ? "5" : c, p.slug, ac) }));
    return L;
  }

  /* Convierte la hoja en alumnos: { nombre, usuario, clase, notas: { columna: nota } } */
  function alumnos() {
    if (!datos) return [];
    const cab = datos.cab.map(String);
    const iN = cab.indexOf("Nombre"), iU = cab.indexOf("Usuario Educacyl"), iC = cab.indexOf("Clase");
    // 1) Alumnado importado (pestaña Alumnado): nombre, apellidos, usuario, clase, correo de la familia
    const lista = (datos.alumnado || []).filter((f) => f[2]).map((f) => ({
      nombre: `${f[0] || ""} ${f[1] || ""}`.trim(), nom: String(f[0] || "").trim(), apellidos: String(f[1] || "").trim(), usuario: String(f[2] || ""), clase: G(f[3]), correo: String(f[4] || ""), notas: {}, terminados: {}, registrado: true
    }));
    // 2) Notas de la pestaña Valoraciones
    datos.filas.forEach((f) => {
      const u = iU >= 0 ? String(f[iU] || "") : "", n = String(f[iN] || ""), c = G(f[iC]);
      const notas = notasDe(cab, f, cursoDe(c));
      let a = lista.find((x) => u ? igual(x.usuario, u) : (igual(x.nombre, n) && igual(x.clase, c)));
      if (a) Object.assign(a.notas, notas);
      else lista.push({ nombre: n, usuario: u, clase: c, correo: "", notas, terminados: {} });
    });
    // Autoevaluación (pestaña aparte)
    const av = datos.autoeval || [];
    if (av.length > 1) {
      const ac = av[0].map(String);
      av.slice(1).forEach((f) => {
        const u = String(f[2] || ""), n = String(f[1] || ""), c = G(f[3]);
        let a = lista.find((x) => u ? igual(x.usuario, u) : (igual(x.nombre, n) && igual(x.clase, c)));
        if (!a) { a = { nombre: n, usuario: u, clase: c, correo: "", notas: {}, terminados: {} }; lista.push(a); }
        a.auto = {}; a.autoFecha = f[0];
        ac.forEach((t, i) => { if (/ · Ind\. /.test(t) && f[i] !== "" && f[i] != null) a.auto[t] = Number(f[i]); });
      });
    }
    // Retos de Crea terminados (aunque el alumno aún no tenga notas)
    (datos.hechos || []).forEach(([nombre, usuario, clase0, destino, programa, fecha]) => {
      const clase = G(clase0);
      let a = lista.find((x) => usuario ? igual(x.usuario, usuario) : (igual(x.nombre, nombre) && igual(x.clase, clase)));
      if (!a) { a = { nombre: String(nombre || ""), usuario: String(usuario || ""), clase: String(clase || ""), notas: {}, terminados: {} }; lista.push(a); }
      if (/^Desbloqueo/.test(String(programa || ""))) { (a.abiertos = a.abiertos || {})[String(destino)] = fecha; return; }   // reto de Crea abierto a mano por el profe
      a.terminados[String(destino)] = { ruta: String(programa || "").replace(/^Terminado ·\s*/, ""), fecha };
    });
    // Pantallas superadas en Programa y Robótica (pestaña «Progreso por rutas»): la nota que reparte 5 puntos entre las pantallas.
    (datos.rutas || []).forEach((f) => {
      const n = String(f[0] || ""), u = String(f[1] || ""), c = G(f[2]);
      const a = lista.find((x) => u ? igual(x.usuario, u) : (igual(x.nombre, n) && igual(x.clase, c)));
      const r = (i) => ({ hechas: Number(f[i]) || 0, total: Number(f[i + 1]) || 0, nota: Number(f[i + 2]) || 0 });
      if (a) a.rutas = { prog: r(3), robot: r(6), essential: r(9), prime: r(12) };
      // Filas guardadas cuando Programa tenía 17 pantallas (6.º B, 10-nov): ahora son 30 y la nota se reparte entre 30.
      if (a && !esAC(a) && a.rutas.prog.total && a.rutas.prog.total !== 30) { a.rutas.prog.total = 30; a.rutas.prog.nota = Math.round(5 * a.rutas.prog.hechas / 30 * 100) / 100; }
    });
    // Comentarios del profe por indicador (pestaña «Comentarios»): [usuario, columna, texto]
    (datos.comentarios || []).forEach(([u, colC, t]) => {
      const a = lista.find((x) => igual(x.usuario, u));
      if (a) (a.comentarios = a.comentarios || {})[String(colC)] = String(t);
    });
    // Notas y comentarios puestos en esta sesión (aún no recargados de la hoja)
    lista.forEach((a) => { Object.assign(a.notas, cambios[idDe(a)] || {}); if (cambiosCom[idDe(a)]) a.comentarios = Object.assign(a.comentarios || {}, cambiosCom[idDe(a)]); });
    extra.forEach((x) => { x.terminados = x.terminados || {}; if (!lista.some((a) => igual(a.nombre, x.nombre) && igual(a.clase, x.clase))) lista.push(x); });
    return lista;
  }
  /* 18-nov: lo que el servidor tiene apuntado como superado (retos encadenados). Es lo que de verdad cuenta:
     la fila de Resultados o la nota pueden perderse si la hoja está muy ocupada, pero esto no. */
  const cadenaDe = (a) => (datos && datos.cadenas && a && a.usuario && datos.cadenas[String(a.usuario).trim().toLowerCase()]) || null;
  const enServidor = (a, sec, i) => { const c = cadenaDe(a); return !!(c && c[sec] && c[sec].indexOf(i) >= 0); };
  // ¿Superada según el servidor? (pantalla de los países o reto de Robótica)
  const superadaSrv = (a, x) => !esAC(a) && (x.rincon === "prog" && Number.isInteger(x.idx) ? enServidor(a, "programa", x.idx) : x.rincon === "rob" && x.n ? enServidor(a, "robot-" + x.grupo, x.n - 1) : false);
  // Las notas con decimales de Programa (6.º B, 10-nov: reparto de 5 puntos) son pantallas superadas, no suspensos.
  const decimalProg = (x, v) => x.rincon === "prog" && v !== undefined && v % 1 !== 0;
  const esAdaptado = (a) => !!a.usuario && (datos && datos.adaptados || []).indexOf(String(a.usuario).trim().toLowerCase()) >= 0;
  const idDe = (a) => (a.usuario ? "u:" + String(a.usuario).trim().toLowerCase() : "n:" + String(a.nombre || "").trim().toLowerCase() + "|" + G(a.clase));
  /* Al pasar de 17 a 30 pantallas cambió el número de muchas ciudades (Dublín era la 8 y ahora es la 11).
     Las columnas antiguas de la hoja («Programación · 8. Dublín · Ind. …») se leen con el número de ahora,
     buscando la ciudad. Si hay nota en la antigua y en la nueva, vale la más alta. */
  /* El 11-nov algunas pantallas nuevas (Londres, Zúrich, Tallin…) llegaron a la hoja sin «Nº indicador» y su
     columna es solo «Programación · 8. Londres». Con el curso (5º/6º) se les pone el indicador que tiene ahora esa ciudad. */
  function normCol(t, curso) {
    t = String(t);
    let m = /^Programación · \d+\. (.+?) · Ind\. (.+)$/.exec(t);
    if (!m && curso) {
      const s = /^Programación · \d+\. (.+)$/.exec(t), cod = s && ((window.INDICADOR_PROGRAMACION || {})[curso] || {})[s[1].trim()];
      if (cod) m = [t, s[1].trim(), cod];
    }
    if (!m) return t;
    const i = (window.PROG_NIVELES || []).findIndex((n) => n.ciudad === m[1]);
    return i < 0 ? columna(t.replace(/ · Ind\. .*$/, ""), m[2]) : columna(`Programación · ${i + 1}. ${m[1]}`, m[2]);
  }
  // curso (opcional, "5º"/"6º"): necesario para leer las columnas de Programa que no llevan indicador.
  function notasDe(cab, f, curso) {
    const notas = {};
    (cab || []).forEach((t, i) => {
      t = String(t);
      if (!f || f[i] === "" || f[i] == null) return;
      if (!/ · Ind\. /.test(t) && !(curso && /^Programación · \d+\. /.test(t))) return;
      const k = normCol(t, curso), n = Number(f[i]);
      if (!/ · Ind\. /.test(k)) return;
      if (!(k in notas) || n > notas[k]) notas[k] = n;
    });
    return notas;
  }
  /* Orden y nombre por apellidos: "Martín Pérez, Lucía". Si no está importado, los apellidos son lo que va tras la primera palabra. */
  function partes(a) {
    if (a.apellidos != null) return [a.apellidos, a.nom || ""];
    const t = String(a.nombre || "").trim();
    if (t.indexOf(", ") > 0) { const q = t.split(", "); return [q[0], q.slice(1).join(", ")]; }
    const p = t.split(/\s+/); const n = p.shift() || ""; return [p.join(" "), n];
  }
  const verNombre = (a) => { const [ap, n] = partes(a); return ap ? `${ap}, ${n}` : n || a.nombre || "(sin nombre)"; };
  const delGrupo = () => alumnos().filter((a) => igual(G(a.clase), grupo)).sort((a, b) => {
    const x = partes(a), y = partes(b); return x[0].localeCompare(y[0], "es", { sensitivity: "base" }) || x[1].localeCompare(y[1], "es", { sensitivity: "base" });
  });

  /* Programa por pantallas superadas: 5 puntos repartidos entre las 30 pantallas (lo calcula el script en «Progreso por rutas»). */
  const coma = (x) => String(Math.round(x * 100) / 100).replace(".", ",");
  function lineaPantallas(a) {
    const p = a.rutas && a.rutas.prog;
    if (!datos || !datos.rutas) return `<small class="p-pantallas">🧩 Pantallas: actualiza el script de la hoja</small>`;
    return `<small class="p-pantallas">🧩 ${p ? p.hechas : 0}/${p && p.total ? p.total : 30} pantallas · <b>${coma(p ? p.nota : 0)}</b> de 5</small>`;
  }
  function celdaProg(a, r) {
    const p = a.rutas && a.rutas.prog;
    // Sin «rutas» el script de la hoja es el antiguo: no se sabe cuántas pantallas lleva (no es que tenga 0).
    if (!datos || !datos.rutas) return `<td title="Actualiza el script de la hoja (nueva versión) para ver las pantallas superadas."><small>🧩 ¿?/30 pantallas</small><small>${r.hechas} notas · actualiza el script</small>${bajasTxt(r)}</td>`;
    return `<td title="Nota por pantallas superadas (5 puntos entre ${p && p.total ? p.total : 30} pantallas)."><b>${coma(p ? p.nota : 0)}</b><small>🧩 ${p ? p.hechas : 0}/${p && p.total ? p.total : 30} pantallas</small>${bajasTxt(r)}</td>`;
  }
  const SUSP = 2;   // 2 o menos = no superado
  const bajasTxt = (r) => r && r.bajas ? `<small class="p-bajas" title="Notas de 2 o menos">⚠️ ${r.bajas} con 2 o menos</small>` : "";
  function resumen(a, c) {
    const cat = catalogo(c, a), out = {};
    RINC.forEach((r) => {
      const notas = [], total = cat.filter((x) => x.rincon === r.id && !x.extra).reduce((n, x) => n + indsAl(x, a).length, 0);
      cat.filter((x) => x.rincon === r.id).forEach((x) => indsAl(x, a).forEach((cod) => { const v = a.notas[columna(x.destino, cod)]; if (v !== undefined) notas.push(v); }));
      out[r.id] = { retos: r.id === "crea" ? cat.filter((x) => x.rincon === "crea" && a.terminados && a.terminados[x.destino.slice(0, 60)]).length : 0, nRetos: cat.filter((x) => x.rincon === r.id && !x.extra).length, hechas: notas.length, total, bajas: notas.filter((v) => v <= SUSP && !(r.id === "prog" && v % 1 !== 0)).length, media: notas.length ? Math.round(notas.reduce((s, v) => s + v, 0) / notas.length * 10) / 10 : null };
    });
    return out;
  }
  // Desglose de Robótica por modalidad para que el profesor compare Robot, Essential y Prime.
  function resumenRobotica(a, c) {
    const cat = catalogo(c, a), modos = (window.Robotica && window.Robotica.MODOS) || {};
    return Object.keys(modos).filter((k) => !esAC(a) || k === "robot" || k === "essential" || k === "prime").map((k) => {
      const nombre = modos[k].nombre;
      const retos = cat.filter((x) => x.rincon === "rob" && x.destino.indexOf(`Robótica · ${nombre} ·`) === 0);
      const notas = [];
      retos.forEach((x) => indsAl(x, a).forEach((cod) => {
        const v = a.notas[columna(x.destino, cod)];
        if (v !== undefined) notas.push(v);
      }));
      return { nombre, hechas: notas.length, total: retos.reduce((n, x) => n + indsAl(x, a).length, 0),
        media: notas.length ? Math.round(notas.reduce((s, v) => s + v, 0) / notas.length * 10) / 10 : null };
    });
  }

  function mediasInd(lista, c) {
    const por = {};
    lista.forEach((a) => catalogo(c, a).forEach((x) => indsAl(x, a).forEach((cod) => {
      const v = a.notas[columna(x.destino, cod)];
      if (v !== undefined) (por[cod] = por[cod] || []).push(v);
    })));
    return Object.keys(por).sort((x, y) => x.localeCompare(y, "es", { numeric: true })).map((cod) => ({ cod, n: por[cod].length, media: Math.round(por[cod].reduce((s, v) => s + v, 0) / por[cod].length * 10) / 10 }));
  }

  /* ---------- Pintar ---------- */
  function cab(sub) {
    return `<header class="rincon-cab" style="--rc:#14225a"><div class="envoltura">
      <a class="volver-r" href="#">← Rincones</a>
      <div class="rincon-tit"><span class="rincon-ico" aria-hidden="true">🧑‍🏫</span><div><h1>Panel del profesor</h1><p>${sub}</p></div></div>
    </div></header>`;
  }
  function pintarClave(error) {
    let guardada = ""; try { guardada = sessionStorage.getItem(CLAVE_SES) || ""; } catch (e) {}
    raiz.innerHTML = cab("Mira las notas de cada grupo y de cada alumno, y pon o corrige notas desde tu ordenador.") +
      `<div class="envoltura seccion"><form class="alumno" id="p-form" autocomplete="off">
        <label for="p-clave">Clave del profesor<input id="p-clave" type="password" value="${esc(guardada)}" placeholder="La que pusiste en el script"></label>
        <button class="btn" type="submit" id="p-entrar">Entrar</button>
        <span class="estado" data-tipo="${error ? "error" : ""}" id="p-estado">${esc(error || "")}</span>
      </form>
      <p class="intro" style="margin-top:16px">La clave se escribe en el script de la hoja de Google (CLAVE_PROFE). El alumnado no la ve.</p></div>`;
    $("#p-form").addEventListener("submit", (e) => { e.preventDefault(); cargar($("#p-clave").value.trim()); });
    if (guardada && !error && !datos) cargar(guardada);
  }
  async function cargar(clave) {
    const R = window.REGISTRO || {}, est = $("#p-estado");
    if (!R.url) { if (est) { est.textContent = "La hoja de Google no está configurada (REGISTRO.url)."; est.dataset.tipo = "error"; } return; }
    if (!clave) return;
    if (est) { est.textContent = "Cargando…"; est.dataset.tipo = ""; }
    try {
      const r = await fetch(R.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ accion: "datos", clave }) });
      const t = await r.text();
      let j; try { j = JSON.parse(t); } catch (e) { throw new Error("La hoja no ha devuelto datos. Pega el script nuevo en Apps Script y crea una nueva versión."); }
      if (!j.ok) throw new Error(j.error || "No se han podido leer los datos.");
      try { sessionStorage.setItem(CLAVE_SES, clave); } catch (e) {}
      datos = j; pintarGrupo();
    } catch (e) {
      try { sessionStorage.removeItem(CLAVE_SES); } catch (x) {}
      pintarClave(e.message === "Failed to fetch" ? "No se ha podido conectar con la hoja de Google." : e.message);
    }
  }

  function barraGrupos() {
    return `<div class="p-barra"><div class="rutas p-grupos" role="radiogroup" aria-label="Grupo">${GRUPOS.map((g) => `<button type="button" role="radio" class="ruta p-grupo" aria-checked="${g === grupo}" data-g="${g}"><b>${g}</b></button>`).join("")}</div>
      <button type="button" class="btn sec" id="p-vista" title="Recorre la web como la ve un alumno, sin enviar nada a la hoja">👁 Vista de alumno</button><button type="button" class="btn sec" id="p-textos" title="Cambia los textos que ve el alumnado en los rincones">✏️ Editar textos</button><button type="button" class="btn sec" id="p-excel" title="Prepara en la hoja una pestaña por grupo con los indicadores en el orden del Excel de evaluación">📊 Notas para el Excel</button><button type="button" class="btn sec" id="p-recargar">Recargar datos</button><span class="estado" id="p-excel-est" aria-live="polite"></span><button type="button" class="btn sec" id="p-salir">Salir</button></div>`;
  }
  /* 22-dic (pedido del profe): abrir una parada de Piensa a TODO el alumnado (todos los grupos), aunque su trimestre
     esté cerrado o no hayan superado la anterior. Se guarda en el script (accion piensaAbrir) y llega a los alumnos con los textos. */
  let piensaAbiertoDetalles = false;
  function bloquePiensaAbrir() {
    const S = window.SA, P = window.PIENSA || [];
    if (!S || !S.abiertasProfe || !P.length) return "";
    const ab = S.abiertasProfe(), ORD = ["", "1.er", "2.º", "3.er"];
    const filas = P.map((p, i) => {
      const t = S.trimestrePiensa ? S.trimestrePiensa(p.slug) : 0, mia = ab.indexOf(p.slug) >= 0;
      const deTrim = P.filter((q) => (S.trimestrePiensa ? S.trimestrePiensa(q.slug) : 0) === t), primera = deTrim[0] === p;
      const est = mia ? "🔓 Abierta por ti a todo el alumnado"
        : !(window.PIENSA_TRIMESTRES_ABIERTOS || []).map(Number).includes(t) ? `🔒 Cerrada (el ${ORD[t]} trimestre no está abierto)`
        : primera ? "✅ Abierta (primera del trimestre)" : "⏳ Cada alumno la abre al superar la anterior";
      return `<tr><td>${i + 1}</td><td><b>${esc(p.titulo)}</b><br><span class="intro">${ORD[t] || ""} trimestre</span></td><td>${est}</td>
        <td><button type="button" class="btn sec p-pa-btn" data-slug="${esc(p.slug)}" data-abrir="${mia ? "" : "1"}">${mia ? "Quitar la apertura" : "🔓 Abrir a todos"}</button></td></tr>`;
    }).join("");
    return `<details class="p-piensa-abrir"${piensaAbiertoDetalles ? " open" : ""}><summary><b>🔓 Piensa: abrir paradas a todo el alumnado</b></summary>
      <p class="intro">Una parada abierta aquí se abre para todos los alumnos de 5.º y 6.º, aunque su trimestre esté cerrado o no hayan superado la anterior. Lo verán la próxima vez que entren o recarguen la página. «Quitar la apertura» la devuelve a su estado normal (lo ya hecho no se borra).</p>
      <div class="tabla-scroll"><table class="p-tabla"><thead><tr><th>#</th><th>Parada</th><th>Ahora</th><th></th></tr></thead><tbody>${filas}</tbody></table></div>
      <span class="estado" id="p-pa-est" aria-live="polite"></span></details>`;
  }
  async function piensaAbrirTodos(b) {
    const est = $("#p-pa-est"); b.disabled = true; est.textContent = "Guardando…"; est.dataset.tipo = "";
    const j = await llamar({ accion: "piensaAbrir", slug: b.dataset.slug, abrir: !!b.dataset.abrir }).catch(() => null);
    if (j && j.ok) {
      window.SA.ponerAbiertasProfe(j.piensaAbiertas || []);
      piensaAbiertoDetalles = true; pintarGrupo();
      const e2 = $("#p-pa-est"); if (e2) { e2.textContent = "✓ Guardado."; e2.dataset.tipo = "ok"; }
    } else { b.disabled = false; est.textContent = (j && j.error) || "No se ha podido guardar. ¿Has pegado el script nuevo y creado una nueva versión?"; est.dataset.tipo = "error"; }
  }
  function pintarGrupo() {
    alumnoSel = null; enTabla = false;
    const c = cursoDe(grupo), lista = delGrupo(), mand = mandadas(lista);
    const conPend = lista.filter((a) => a.usuario && pendientes(a, mand).n);
    raiz.innerHTML = cab(`Grupo ${grupo} · indicadores de ${c}. Pulsa un alumno para ver y poner sus notas.`) +
      `<div class="envoltura seccion">${barraGrupos()}
      ${bloquePiensaAbrir()}
      <h2 class="sa-tit">Alumnado de ${grupo} (${lista.length})</h2>
      ${lista.length ? `<div class="p-barra"><button type="button" class="btn" id="p-tabla-abrir" title="Una actividad cada vez: todo el grupo en filas y sus indicadores en columnas">📋 Poner notas en tabla</button></div>` : ""}
      ${lista.length ? `<div class="p-barra"><button type="button" class="btn sec" id="p-avisar-grupo"${conPend.length ? "" : " disabled"} title="Cada alumno recibe solo lo suyo: lo que le falta por hacer y lo que tiene con 2 o menos">📣 Avisar a quien tiene algo pendiente (${conPend.length})</button><span class="intro">📣 en cada alumno: le mandas lo que le falta y lo que tiene con 2 o menos. Solo cuenta lo que ya ha empezado alguien de ${grupo}.</span></div>` : ""}
      ${lista.length ? `<div class="tabla-scroll"><table class="p-tabla"><thead><tr><th>Alumno</th><th>Usuario Educacyl</th>${RINC.map((r) => `<th style="color:${r.color}">${r.nombre}</th>`).join("")}<th title="Mensaje al alumno con lo que le falta y lo que tiene con 2 o menos">Avisar</th><th><span class="vh">Dar de baja</span></th></tr></thead><tbody>
        ${lista.map((a, i) => {
          const res = resumen(a, c);
          return `<tr><td><button type="button" class="p-alumno" data-i="${i}">${esc(verNombre(a))}</button>${esAdaptado(a) ? ` <span class="p-ac-marca" title="Adaptación curricular">AC</span>` : ""}</td><td>${esc(a.usuario)}${a.correo ? ` <span title="${esc(a.correo)}">✉️</span>` : ""}</td>
            ${RINC.map((r) => r.id === "prog" && !esAC(a) ? celdaProg(a, res.prog) : `<td>${r.id === "crea" ? `<b>✓ ${res.crea.retos}/${res.crea.nRetos}</b><small>retos terminados</small>` : ""}<small>${res[r.id].hechas}/${res[r.id].total} notas</small>${bajasTxt(res[r.id])}</td>`).join("")}<td>${celdaAviso(a, i, mand)}</td><td><button type="button" class="p-papelera" data-i="${i}" title="Dar de baja a ${esc(verNombre(a))}" aria-label="Dar de baja a ${esc(verNombre(a))}">🗑️</button></td></tr>`;
        }).join("")}</tbody></table></div>` : `<p class="intro">Todavía no hay notas de este grupo en la hoja.</p>`}
      ${barraCodigos(lista)}
      <div class="p-codigos"><div><b>🔑 Contraseñas del alumnado</b><p class="intro">Cada alumno elige su propia contraseña al entrar por primera vez. Si alguien la olvida, puedes consultarla en la pestaña «Accesos alumnado» de la hoja de Google vinculada al proyecto.</p>
        ${(window.REGISTRO || {}).hoja ? `<p><a href="${esc((window.REGISTRO || {}).hoja)}" target="_blank" rel="noopener">Abrir hoja de cálculo y consultar contraseñas ↗</a></p>` : ""}</div></div>
      <details class="p-import"><summary>Importar alumnado desde un CSV</summary>
        <p class="intro">Columnas obligatorias: <b>nombre; apellidos; usuario</b> (de Educacyl) y <b>curso</b>. Solo se importan las filas con el curso escrito exactamente <b>P5A, P5B, P6A o P6B</b>; el resto (Infantil, otros cursos o vacío) se salta. Opcionales: hasta dos <b>correos</b> de los tutores (columnas «correo tutor 1» y «correo tutor 2») para que la familia pueda consultar los resultados. Si un alumno ya está, se actualizan sus datos.</p>
        <div class="p-barra"><input type="file" id="p-csv" accept=".csv,text/csv,text/plain"><button type="button" class="btn sec" id="p-plantilla">Descargar plantilla CSV</button></div>
        <div id="p-csv-vista"></div>
      </details>
      <details class="p-import"><summary>Importar notas y comentarios de Crea desde un CSV</summary>
        <p class="intro">Para subir de una vez las correcciones (por ejemplo, las de los correos). Columnas: <b>clase; usuario; nombre; actividad; indicador; nota; comentario</b>. La actividad puede ser «SA1 S2» o su título. Si falta el usuario, se busca el alumno por su nombre dentro de la clase. Verás una vista previa antes de guardar.</p>
        <div class="p-barra"><input type="file" id="p-notas-csv" accept=".csv,text/csv,text/plain"></div>
        <div id="p-notas-vista"></div>
      </details>
      <details class="p-import"><summary>Importar las notas de un Microsoft Forms (evaluación de Piensa)</summary>
        <p class="intro">En el Forms, ve a <b>Respuestas → Abrir en Excel</b> y sube aquí ese archivo. Después dices a qué indicador o indicadores (uno o dos) corresponde cada pregunta, en 5º y en 6º, y cuántos puntos vale (en la evaluación de la ITV ya viene puesto). Cada indicador saca su propia nota: los puntos del alumno en las preguntas de ese indicador ÷ los puntos máximos de esas preguntas × 5. Se busca a cada alumno por su correo (usuario@educa.jcyl.es); si respondió dos veces, cuenta la última. Va a la hoja como «Nota del profe» y sale en «📊 Notas para el Excel» junto con el resto de notas de cada indicador. La asignación de preguntas se recuerda en este ordenador.</p>
        <div class="p-barra">
          <label>Actividad de Piensa <select id="p-forms-act">${(window.PIENSA || []).map((p) => `<option value="${esc(p.titulo)}"${p.slug === "itv" ? " selected" : ""}>${esc(p.titulo)}</option>`).join("")}</select></label>
          <input type="file" id="p-forms-xlsx" accept=".xlsx,.xls,.csv,text/csv">
        </div>
        <div id="p-forms-vista"></div>
      </details>
      <form class="alumno p-nuevo" id="p-nuevo" autocomplete="off">
        <label>Añadir alumno a ${grupo}<input id="p-n-nombre" maxlength="30" placeholder="Nombre y apellido"></label>
        <label>Usuario Educacyl<input id="p-n-usuario" maxlength="60" placeholder="nombre.apellido"></label>
        <button class="btn sec" type="submit">Añadir y poner notas</button>
        <span class="estado" id="p-n-estado" aria-live="polite"></span>
      </form>
      <h2 class="sa-tit">Media de cada indicador en ${grupo}</h2>
      ${mediasTabla(lista, c)}
      </div>`;
    if (avisoAlta) {
      const aviso = document.createElement("p");
      aviso.className = "estado"; aviso.dataset.tipo = "ok"; aviso.setAttribute("role", "status");
      aviso.textContent = avisoAlta; avisoAlta = "";
      const zona = raiz.querySelector(".envoltura.seccion");
      if (zona) zona.insertBefore(aviso, zona.firstChild);
    }
    $("#p-nuevo").addEventListener("submit", async (e) => {
      e.preventDefault();
      const nombreCompleto = $("#p-n-nombre").value.trim();
      const usuario = $("#p-n-usuario").value.trim().replace(/@.*$/, "");
      const est = $("#p-n-estado"), boton = $('#p-nuevo button[type="submit"]');
      if (!nombreCompleto || !usuario) {
        est.textContent = "Escribe el nombre y el usuario de Educacyl para guardar el alumno.";
        est.dataset.tipo = "error";
        return;
      }
      const partesNombre = nombreCompleto.split(/\s+/);
      const nombre = partesNombre.shift();
      const apellidos = partesNombre.join(" ");
      boton.disabled = true;
      est.textContent = "Guardando en Google Sheets…";
      est.dataset.tipo = "";
      try {
        const guardado = await llamar({
          accion: "importar",
          alumnos: [{ nombre, apellidos, usuario, clase: grupo, correo: "" }]
        });
        if (!guardado || !guardado.ok) throw new Error((guardado && guardado.error) || "Google Sheets no ha confirmado el guardado.");
        const actualizado = await llamar({ accion: "datos" });
        if (!actualizado || !actualizado.ok) throw new Error((actualizado && actualizado.error) || "Google Sheets no ha permitido comprobar el alta. Los datos siguen en el formulario.");
        const confirmado = (actualizado.alumnado || []).some((f) => igual(f[2], usuario) && igual(G(f[3]), grupo));
        if (!confirmado) throw new Error("Google Sheets respondió, pero el alumno no aparece en la pestaña «Alumnado» del registro. No se ha confirmado el alta. Comprueba que la implementación de Apps Script esté actualizada y que el grupo sea P5A, P5B, P6A o P6B.");
        datos = actualizado;
        extra = extra.filter((x) => !igual(x.usuario, usuario));
        avisoAlta = guardado.nuevos
          ? "✓ Alumno guardado y verificado en Google Sheets."
          : "✓ El usuario ya existía: sus datos se han actualizado y verificado en Google Sheets.";
        pintarGrupo();
      } catch (err) {
        est.textContent = err.message === "Failed to fetch"
          ? "No se ha podido conectar con Google Sheets. El alumno no se ha confirmado como guardado."
          : err.message;
        est.dataset.tipo = "error";
        boton.disabled = false;
      }
    });
    raiz.querySelectorAll(".p-alumno").forEach((b) => b.onclick = () => pintarAlumno(lista[+b.dataset.i]));
    raiz.querySelectorAll(".p-pa-btn").forEach((b) => b.onclick = () => piensaAbrirTodos(b));
    const bta = $("#p-tabla-abrir"); if (bta) bta.onclick = pintarTabla;
    const bg = $("#p-cod-grupo"); if (bg) bg.onclick = () => mandarCodigos(lista, bg, `las familias de ${grupo}`);
    const bt = $("#p-cod-todos"); if (bt) bt.onclick = () => mandarCodigos(alumnos().filter((x) => GRUPOS.indexOf(G(x.clase)) >= 0), bt, "las familias de todos los grupos");
    raiz.querySelectorAll(".p-papelera").forEach((b) => b.onclick = () => darDeBaja(lista[+b.dataset.i], b, null));
    raiz.querySelectorAll(".p-avisar").forEach((b) => b.onclick = () => { const a = lista[+b.dataset.i]; dialogoAviso([conTexto(a, mand)]); });
    const bAv = $("#p-avisar-grupo"); if (bAv) bAv.onclick = () => dialogoAviso(conPend.map((a) => conTexto(a, mand)));
    $("#p-excel").onclick = async () => {
      const b = $("#p-excel"), est = $("#p-excel-est"); b.disabled = true; est.textContent = "Preparando las pestañas…"; est.dataset.tipo = "";
      const j = await llamar({ accion: "excel" }).catch(() => null);
      b.disabled = false;
      if (j && j.ok) { est.innerHTML = `✓ Listo: pestañas «Excel P5A», «Excel P5B», «Excel P6A» y «Excel P6B». <a href="${esc(j.url)}" target="_blank" rel="noopener">Abrir la hoja ↗</a>`; est.dataset.tipo = "ok"; }
      else { est.textContent = (j && j.error) || "No se ha podido preparar."; est.dataset.tipo = "error"; }
    };
    $("#p-plantilla").onclick = () => descargar("plantilla_alumnado.csv", "nombre;apellidos;usuario;curso;correo tutor 1;correo tutor 2\nLucía;Martín Pérez;lucia.martper;P5A;madre.martin@ejemplo.com;padre.martin@ejemplo.com\n");
    $("#p-csv").onchange = (e) => leerCSV(e.target.files[0]);
    $("#p-notas-csv").onchange = (e) => leerNotasCSV(e.target.files[0]);
    const forms = () => leerForms($("#p-forms-xlsx").files[0]);
    $("#p-forms-xlsx").onchange = forms; $("#p-forms-act").onchange = forms;
  }

  /* ---------- Importar notas y comentarios del profe (CSV de correcciones) ---------- */
  function buscarAlumno(todos, clase, usuario, nombre) {
    const u = String(usuario || "").trim().toLowerCase().replace(/@.*$/, "");
    if (u) { const a = todos.find((x) => igual(x.usuario, u)); if (a) return a; }
    const n = normal(nombre).trim(); if (!n) return null;
    const del = todos.filter((x) => !clase || G(x.clase) === clase);
    const completo = (x) => normal(`${x.nom || ""} ${x.apellidos || ""}`.trim() || x.nombre);
    let c = del.filter((x) => completo(x) === n || normal(x.nombre) === n);
    if (c.length === 1) return c[0];
    const pal = n.split(/\s+/);   // «Javier» o «Javier M.»: por nombre de pila (y la inicial del apellido si la hay)
    c = del.filter((x) => { const p = completo(x).split(/\s+/); return p[0] === pal[0] && (!pal[1] || String(p[1] || "").indexOf(pal[1].replace(/\.$/, "")) === 0); });
    return c.length === 1 ? c[0] : null;
  }
  async function leerNotasCSV(archivo) {
    const vista = $("#p-notas-vista"); if (!archivo) return;
    const buf = await archivo.arrayBuffer();
    let texto = new TextDecoder("utf-8").decode(buf);
    if (texto.includes("\ufffd")) texto = new TextDecoder("windows-1252").decode(buf);
    const filas = partirCSV(texto.replace(/^\ufeff/, ""));
    if (filas.length < 2) { vista.innerHTML = `<p class="estado" data-tipo="error">El archivo no tiene filas.</p>`; return; }
    const cabC = filas[0].map(normal), col = (...p) => cabC.findIndex((c) => p.some((x) => c.includes(x)));
    const iC = col("clase", "grupo", "curso"), iU = col("usuario", "educacyl"), iN = col("nombre", "alumn"), iA = col("actividad", "reto", "sesion"), iI = col("indicador"), iV = col("nota", "valoracion"), iK = col("comentario", "mejorar");
    if (iA < 0 || iI < 0 || (iU < 0 && iN < 0)) { vista.innerHTML = `<p class="estado" data-tipo="error">Faltan columnas: hacen falta al menos usuario o nombre, actividad e indicador.</p>`; return; }
    const todos = alumnos();
    const lista = filas.slice(1).map((f) => {
      const clase = iC >= 0 ? G(f[iC]) : "", a = buscarAlumno(todos, clase, iU >= 0 ? f[iU] : "", iN >= 0 ? f[iN] : "");
      const c = cursoDe(a ? a.clase : clase), act = normal(f[iA]).replace(/\s+/g, " ").trim();
      const x = catalogo(c, a).filter((y) => y.rincon === "crea").find((y) => normal(y.titulo).indexOf(act) === 0 || normal(y.destino) === act || normal(y.ciudad) === act);
      const cod = String(f[iI] || "").trim().replace(/^ind\.?\s*/i, "");
      const vtxt = iV >= 0 ? String(f[iV] || "").trim().replace(",", ".") : "", nota = vtxt === "" ? "" : Number(vtxt);
      const err = !a ? "alumno no encontrado" : !x ? "actividad no encontrada" : (nota !== "" && !(nota >= 0 && nota <= 5)) ? "nota fuera de 0-5" : "";
      return { a, x, cod, nota, comentario: iK >= 0 ? String(f[iK] || "") : undefined, err, txt: `${f[iN] || f[iU] || ""}`.trim() };
    });
    const buenas = lista.filter((r) => !r.err);
    vista.innerHTML = `<p><b>${buenas.length}</b> filas listas${lista.length - buenas.length ? ` · <b>${lista.length - buenas.length}</b> con problemas (no se guardan)` : ""}.</p>
      <div class="tabla-scroll"><table class="p-tabla"><thead><tr><th>Alumno</th><th>Actividad</th><th>Ind.</th><th>Nota</th><th>Comentario</th></tr></thead><tbody>
      ${lista.map((r) => `<tr${r.err ? ' style="background:#fde8e8"' : ""}><td>${r.a ? esc(verNombre(r.a)) + " · " + esc(r.a.clase) : esc(r.txt) + ` <small>(${esc(r.err)})</small>`}</td><td>${r.x ? esc(r.x.titulo) : `<small>${esc(r.err)}</small>`}</td><td>${esc(r.cod)}</td><td><b>${r.nota === "" ? "–" : r.nota}</b>${r.a && r.err ? "" : ""}</td><td><small>${esc(r.comentario || "")}</small></td></tr>`).join("")}
      </tbody></table></div>
      <div class="enviar-fila" style="margin-top:10px"><button type="button" class="btn" id="p-notas-guardar"${buenas.length ? "" : " disabled"}>Guardar ${buenas.length} notas y comentarios</button><span class="estado" id="p-notas-est" aria-live="polite"></span></div>`;
    const b = $("#p-notas-guardar");
    if (b) b.onclick = async () => {
      const est = $("#p-notas-est"); b.disabled = true; est.textContent = "Guardando en la hoja… (puede tardar un poco)"; est.dataset.tipo = "";
      const notas = buenas.map((r) => ({ nombre: r.a.nombre, usuario: r.a.usuario, clase: r.a.clase, destino: r.x.destino, ciudad: r.x.ciudad, indicador: r.cod, valoracion: r.nota, comentario: r.comentario }));
      const j = await llamar({ accion: "notasLote", notas }).catch(() => ({ ok: false, error: "No se ha podido conectar con la hoja." }));
      if (!j.ok) { est.textContent = j.error || "No se ha podido guardar."; est.dataset.tipo = "error"; b.disabled = false; return; }
      est.textContent = `✓ Guardadas ${j.notas} notas y ${j.comentarios} comentarios. Recargando…`; est.dataset.tipo = "ok";
      const d = await llamar({ accion: "datos" }).catch(() => null);
      if (d && d.ok) { datos = d; cambios = {}; cambiosCom = {}; }
      est.textContent = `✓ Guardadas ${j.notas} notas y ${j.comentarios} comentarios en la hoja.`;
    };
  }

  /* ---------- Importar las notas de un Microsoft Forms (Respuestas → Abrir en Excel) ----------
     El Excel de Forms trae una columna «Puntos: <pregunta>» por pregunta (en inglés «Points - …»). El profe dice a qué
     indicador va cada pregunta (uno para 5º y otro para 6º) y cuánto vale; cada indicador saca su nota con sus preguntas:
     puntos del alumno ÷ puntos máximos × 5. Se guarda con notasLote como «Nota del profe» en la actividad
     «Piensa · <título> · Evaluación Forms». Al ser otra actividad, en el Excel se promedia con la nota de la llave
     de Piensa y las demás de ese indicador (no la sustituye). La asignación se guarda en localStorage. */
  const FORMS_LS = "rumbo-forms-asignacion";
  // Asignación ya hecha para los Forms que preparó Claude (por el texto de la pregunta). i5/i5b = 1 o 2 indicadores de 5º; i6/i6b de 6º.
  const FORMS_PRESET = { itv: {"¿Qué es la barra de tareas?": {"max": 0.5, "i5": "4.3.1", "i5b": "1.2.2", "i6": "4.3.1", "i6b": "1.2.3"}, "Quieres llevar un archivo a otra carpeta sin que se quede en la primera. ¿Qué usas?": {"max": 0.5, "i5": "1.2.2", "i5b": "", "i6": "1.2.3", "i6b": ""}, "¿Qué atajo de teclado sirve para COPIAR?": {"max": 0.5, "i5": "1.2.2", "i5b": "", "i6": "1.2.3", "i6b": ""}, "Has borrado un archivo sin querer. ¿Qué haces?": {"max": 0.5, "i5": "1.2.2", "i5b": "5.2.2", "i6": "1.2.3", "i6b": "5.2.1"}, "¿Cuál es el mejor nombre para una carpeta de un trabajo de Ciencias sobre volcanes?": {"max": 0.5, "i5": "1.2.2", "i5b": "", "i6": "1.2.3", "i6b": ""}, "¿Para qué sirve OneDrive?": {"max": 0.5, "i5": "1.2.2", "i5b": "", "i6": "1.2.3", "i6b": ""}, "¿Por qué es mejor entregar un trabajo en PDF que en .docx?": {"max": 0.5, "i5": "1.2.2", "i5b": "", "i6": "1.2.3", "i6b": ""}, "¿Cómo cambias el fondo de pantalla del escritorio?": {"max": 0.5, "i5": "4.3.1", "i5b": "", "i6": "4.3.1", "i6b": ""}, "¿Cuál es la postura correcta delante del ordenador?": {"max": 0.5, "i5": "4.3.1", "i5b": "", "i6": "4.3.1", "i6b": ""}, "Algo falla en el ordenador (sin sonido, sin wifi, una aplicación bloqueada). ¿Qué haces?": {"max": 0.5, "i5": "5.2.2", "i5b": "4.3.1", "i6": "5.2.1", "i6b": "4.3.1"}}, contrasenas: {"¿Cuál de estas contraseñas es la más segura?": {"max": 0.5, "i5": "4.1.1", "i5b": "", "i6": "4.1.1", "i6b": ""}, "¿Qué hace que una contraseña sea fuerte?": {"max": 0.5, "i5": "4.1.1", "i5b": "", "i6": "4.1.1", "i6b": ""}, "Con el método de la frase secreta, ¿qué contraseña sale de «En 2026 viajo a Suiza con mi clase!»?": {"max": 0.5, "i5": "4.1.1", "i5b": "", "i6": "4.1.1", "i6b": ""}, "¿Cuál de estos datos NO debes poner nunca en una contraseña?": {"max": 0.5, "i5": "4.1.1", "i5b": "", "i6": "4.1.1", "i6b": ""}, "Un compañero te pide tu contraseña para jugar desde tu cuenta. ¿Qué haces?": {"max": 0.5, "i5": "4.1.1", "i5b": "", "i6": "4.1.1", "i6b": ""}, "¿Dónde es mejor guardar tus contraseñas?": {"max": 0.5, "i5": "4.1.1", "i5b": "", "i6": "4.1.1", "i6b": ""}, "Crees que alguien ha descubierto tu contraseña. ¿Qué haces?": {"max": 0.5, "i5": "4.1.1", "i5b": "", "i6": "4.1.1", "i6b": ""}, "¿Qué es la verificación en dos pasos?": {"max": 0.5, "i5": "4.1.1", "i5b": "4.1.2", "i6": "4.1.1", "i6b": "4.1.2"}, "Para entrar en MakeCode o en Office del cole, ¿qué cuenta usas?": {"max": 0.5, "i5": "4.1.2", "i5b": "", "i6": "4.1.2", "i6b": ""}, "Terminas de trabajar en un ordenador del cole. ¿Qué haces antes de irte?": {"max": 0.5, "i5": "4.1.2", "i5b": "4.1.1", "i6": "4.1.2", "i6b": "4.1.1"}}, cartero: {"En un correo, ¿qué se escribe en «Para»?": {"max": 0.5, "i5": "2.1.1", "i5b": "", "i6": "2.1.1", "i6b": ""}, "Quieres que el director reciba el correo sin que los demás vean su dirección. ¿Dónde lo pones?": {"max": 0.5, "i5": "2.1.1", "i5b": "", "i6": "2.1.1", "i6b": ""}, "¿Cuál es el mejor asunto para enviar tu trabajo de los volcanes a la profe?": {"max": 0.5, "i5": "2.1.1", "i5b": "", "i6": "2.1.1", "i6b": ""}, "En el correo, ¿qué significan los botones «Reply» y «Forward»?": {"max": 0.5, "i5": "2.1.1", "i5b": "", "i6": "2.1.1", "i6b": ""}, "¿Para qué sirve el icono del clip 📎 en el correo?": {"max": 0.5, "i5": "2.1.1", "i5b": "2.2.1", "i6": "2.1.1", "i6b": ""}, "Vas a enviar tu dossier en PDF. ¿Qué compruebas antes de pulsar «Enviar»?": {"max": 0.5, "i5": "2.2.1", "i5b": "", "i6": "2.1.1", "i6b": ""}, "Encuentras una foto preciosa en internet. ¿Puedes ponerla en tu trabajo?": {"max": 0.5, "i5": "3.3.1", "i5b": "3.4.1", "i6": "3.4.1", "i6b": ""}, "En una licencia Creative Commons, ¿qué significa BY?": {"max": 0.5, "i5": "3.4.1", "i5b": "", "i6": "3.4.1", "i6b": ""}, "¿Qué significa NC en una licencia Creative Commons?": {"max": 0.5, "i5": "3.4.1", "i5b": "", "i6": "3.4.1", "i6b": ""}, "¿Cuál es la forma correcta de citar una imagen debajo de tu trabajo?": {"max": 0.5, "i5": "3.3.1", "i5b": "3.4.1", "i6": "3.4.1", "i6b": ""}}, bandeja: {"¿Qué es el phishing?": {"max": 0.5, "i5": "4.1.4", "i5b": "", "i6": "4.1.3", "i6b": ""}, "Un correo dice ser de «Soporte Radio La Piña», pero la dirección real es alerta@radio-lapina-seguridad.com.ru. ¿Qué te indica?": {"max": 0.5, "i5": "4.1.4", "i5b": "", "i6": "4.1.3", "i6b": ""}, "El enlace dice www.radiolapina.es/verificar, pero al pasar el ratón por encima ves que lleva a http://radio-lapina-login.xyz. ¿Qué haces?": {"max": 0.5, "i5": "4.1.4", "i5b": "", "i6": "4.1.3", "i6b": ""}, "¿Qué diferencia hay entre el spam y el phishing?": {"max": 0.5, "i5": "4.1.4", "i5b": "", "i6": "4.1.3", "i6b": ""}, "Un correo te dice: «URGENTE: tu cuenta será BLOQUEADA en 2 horas si no verificas tus datos». ¿Qué pista de trampa es?": {"max": 0.5, "i5": "4.1.4", "i5b": "", "i6": "4.1.3", "i6b": ""}, "¿Cuál de estos archivos adjuntos es más peligroso?": {"max": 0.5, "i5": "4.1.4", "i5b": "4.3.3", "i6": "4.1.3", "i6b": ""}, "¿Qué es un troyano?": {"max": 0.5, "i5": "4.3.3", "i5b": "", "i6": "4.1.3", "i6b": ""}, "¿Qué te ayuda a proteger el ordenador de virus, spyware y adware?": {"max": 0.5, "i5": "4.3.3", "i5b": "", "i6": "4.1.3", "i6b": ""}, "Una IA te da un dato para tu trabajo sobre Portugal, por ejemplo cuántos habitantes tiene Lisboa. ¿Qué haces antes de usarlo?": {"max": 0.5, "i5": "", "i5b": "", "i6": "1.1.2", "i6b": ""}, "Circula una foto de un tiburón nadando por una calle de Lisboa, con 50.000 «me gusta» y sin autor ni fecha. ¿Qué haces?": {"max": 0.5, "i5": "", "i5b": "", "i6": "1.1.3", "i6b": "1.1.2"}}, netiqueta: {"¿Qué es la netiqueta?": {"max": 0.5, "i5": "2.1.2", "i5b": "2.1.4", "i6": "2.1.3", "i6b": ""}, "Escribir TODO EN MAYÚSCULAS en un chat o en un comentario es como…": {"max": 0.5, "i5": "2.1.4", "i5b": "", "i6": "2.1.3", "i6b": ""}, "¿Qué comentario en el blog BiblioPini cumple la netiqueta?": {"max": 0.5, "i5": "2.1.2", "i5b": "", "i6": "2.1.3", "i6b": ""}, "No estás de acuerdo con lo que dice una entrada del blog de clase. ¿Qué haces?": {"max": 0.5, "i5": "2.1.2", "i5b": "", "i6": "2.1.3", "i6b": ""}, "Antes de publicar un comentario en el blog o en La Piña 3.0…": {"max": 0.5, "i5": "2.1.2", "i5b": "", "i6": "2.1.3", "i6b": ""}, "¿Qué mensaje en el chat de Teams de clase es adecuado?": {"max": 0.5, "i5": "2.1.4", "i5b": "", "i6": "2.1.3", "i6b": ""}, "Vas a entregar una tarea en Teams. ¿Qué haces?": {"max": 0.5, "i5": "2.1.4", "i5b": "", "i6": "2.1.3", "i6b": ""}, "En una videollamada de clase quieres decir algo. ¿Qué haces?": {"max": 0.5, "i5": "2.1.4", "i5b": "", "i6": "2.1.3", "i6b": ""}, "Quieres subir al grupo de clase una foto en la que sale un compañero. ¿Qué haces primero?": {"max": 0.5, "i5": "2.1.4", "i5b": "", "i6": "2.1.3", "i6b": ""}, "¿Cuándo es mejor no escribir en el grupo de clase?": {"max": 0.5, "i5": "2.1.4", "i5b": "", "i6": "2.1.3", "i6b": ""}}, detectives: {"¿Qué significa la «s» de https al principio de una dirección web?": {"max": 0.5, "i5": "4.1.3", "i5b": "", "i6": "4.1.3", "i6b": ""}, "Una web tiene candado, pero se llama «bancoamig0-urgente.top». ¿Qué haces?": {"max": 0.5, "i5": "4.1.3", "i5b": "", "i6": "4.1.3", "i6b": ""}, "La tienda «Jugetelandia» vende una consola de 499 € por 5 €, dice que solo quedan 4 minutos y te pide la contraseña de tu correo. ¿Qué es?": {"max": 0.5, "i5": "1.1.4", "i5b": "4.1.3", "i6": "4.1.3", "i6b": ""}, "En una web de juegos aparece un botón enorme que parpadea: «¡HAS GANADO! Pulsa aquí». ¿Qué es?": {"max": 0.5, "i5": "1.1.4", "i5b": "", "i6": "4.1.3", "i6b": ""}, "En el navegador o en OneDrive, ¿qué hace el botón «Download»?": {"max": 0.5, "i5": "1.1.4", "i5b": "", "i6": "", "i6b": ""}, "En OneDrive, ¿para qué sirve el botón «Share»?": {"max": 0.5, "i5": "1.1.4", "i5b": "", "i6": "", "i6b": ""}, "En el navegador, ¿qué hace el botón de la flecha en círculo ⟳ que está junto a la barra de direcciones?": {"max": 0.5, "i5": "1.1.4", "i5b": "", "i6": "", "i6b": ""}, "Te llega: «¡URGENTE! Europa prohibirá los recreos a partir de enero. ¡Compártelo antes de que lo borren!». No tiene autor ni fecha. ¿Qué haces?": {"max": 0.5, "i5": "2.1.3", "i5b": "", "i6": "1.1.3", "i6b": ""}, "¿Cuál de estas pistas indica que una noticia puede ser fiable?": {"max": 0.5, "i5": "2.1.3", "i5b": "", "i6": "1.1.3", "i6b": ""}, "Lees una noticia muy sorprendente. Antes de compartirla…": {"max": 0.5, "i5": "2.1.3", "i5b": "", "i6": "1.1.3", "i6b": ""}}, escudo: {"¿Qué es el phishing?": {"max": 0.5, "i5": "4.2.3", "i5b": "", "i6": "4.1.3", "i6b": ""}, "Te llega un SMS: «Tu paquete está retenido, paga 1,99 € aquí». No esperas ningún paquete. ¿Qué haces?": {"max": 0.5, "i5": "4.2.3", "i5b": "", "i6": "4.1.3", "i6b": ""}, "«Piñagram Soporte» te escribe: «Tu cuenta será borrada si no nos escribes tu contraseña». ¿Qué haces?": {"max": 0.5, "i5": "4.2.3", "i5b": "", "i6": "4.1.3", "i6b": ""}, "Desde un número nuevo, alguien que dice ser la madre de un compañero te pide un código que te ha llegado por SMS. ¿Qué haces?": {"max": 0.5, "i5": "4.2.3", "i5b": "", "i6": "4.2.2", "i6b": ""}, "Ante un posible caso de suplantación de identidad, ¿qué tres pasos sigues?": {"max": 0.5, "i5": "4.2.3", "i5b": "", "i6": "4.2.2", "i6b": ""}, "¿Qué perfil de una red social es más seguro?": {"max": 0.5, "i5": "", "i5b": "", "i6": "4.2.1", "i6b": ""}, "Quieres publicar una foto de tu cumpleaños en la que salen tus amigos. ¿Qué haces?": {"max": 0.5, "i5": "4.2.3", "i5b": "", "i6": "4.2.1", "i6b": ""}, "¿Cuál de estos datos NO deberías publicar nunca en una red social?": {"max": 0.5, "i5": "", "i5b": "", "i6": "4.2.1", "i6b": ""}, "En el grupo de clase alguien sube un meme burlándose de Leo y todos se ríen. ¿Qué haces?": {"max": 0.5, "i5": "4.2.3", "i5b": "", "i6": "4.2.2", "i6b": ""}, "Si sufres ciberacoso, ¿qué haces?": {"max": 0.5, "i5": "4.2.3", "i5b": "", "i6": "4.2.2", "i6b": ""}}, redes: {"¿Qué es la huella digital?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "4.2.1", "i6b": ""}, "Leo borró hace tiempo un vídeo suyo, pero alguien lo sigue teniendo. ¿Cómo es posible?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "4.2.1", "i6b": ""}, "En España, ¿hasta qué edad hace falta el permiso de tus padres para abrir una cuenta en una red social?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "4.2.1", "i6b": ""}, "Un juego o un formulario te pide datos. ¿Cuáles NO debes dar?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "4.2.1", "i6b": ""}, "Una app nueva te pide acceso a tu ubicación, tus contactos y tus fotos. ¿Qué haces?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "4.2.1", "i6b": ""}, "Antes de etiquetar a un amigo en una foto…": {"max": 0.5, "i5": "4.2.3", "i5b": "", "i6": "4.2.1", "i6b": ""}, "Alguien ha creado una cuenta con tu nombre y tu foto y escribe mensajes como si fueras tú. ¿Qué haces?": {"max": 0.5, "i5": "4.2.3", "i5b": "", "i6": "4.2.2", "i6b": ""}, "Un desconocido te escribe, te pide una foto y que lo guardes en secreto. ¿Qué haces?": {"max": 0.5, "i5": "4.2.3", "i5b": "", "i6": "4.2.2", "i6b": ""}, "¿Qué número de teléfono gratuito ayuda con problemas en internet (ciberacoso, cuentas robadas…)?": {"max": 0.5, "i5": "4.2.3", "i5b": "", "i6": "4.2.2", "i6b": ""}, "Antes de publicar algo, ¿qué te preguntas?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "4.2.1", "i6b": ""}}, influencers: {"¿Qué es un influencer?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "1.1.3", "i6b": ""}, "Un vídeo lleva la etiqueta #publi. ¿Qué significa?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "1.1.3", "i6b": ""}, "Un influencer da un «código de descuento» para un producto. ¿Qué suele indicar?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "1.1.3", "i6b": ""}, "@SuperLuna dice que un batido «te hace crecer cinco centímetros» y que «solo quedan tres». ¿Qué haces?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "1.1.3", "i6b": ""}, "Un influencer organiza un sorteo: «Para participar, escribe en los comentarios tu nombre completo, tu colegio y tu teléfono». ¿Qué haces?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "4.2.1", "i6b": ""}, "Un influencer te escribe por privado y te pide tu dirección y una foto tuya para enviarte un regalo. ¿Qué haces?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "4.2.1", "i6b": ""}, "Si tuvieras un canal (con la edad mínima y permiso de tu familia), ¿qué nombre usarías?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "4.2.1", "i6b": ""}, "Las fotos de vidas «perfectas» que se ven en las redes…": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "1.1.3", "i6b": ""}, "¿Cómo es una reseña honesta de un producto?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "4.2.1", "i6b": ""}, "Cada vez que das «me gusta» o comentas en los vídeos de un influencer…": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "4.2.1", "i6b": ""}}, "uso-tic": {"¿Dónde debería dormir el móvil por la noche?": {"max": 0.5, "i5": "4.3.4", "i5b": "", "i6": "4.3.1", "i6b": ""}, "¿Cuál es la postura correcta delante del ordenador?": {"max": 0.5, "i5": "4.3.4", "i5b": "", "i6": "4.3.1", "i6b": ""}, "Llevas mucho rato con el ordenador. ¿Qué haces?": {"max": 0.5, "i5": "4.3.4", "i5b": "", "i6": "4.3.1", "i6b": ""}, "Terminas de trabajar en clase con el portátil y el robot. ¿Qué haces?": {"max": 0.5, "i5": "4.3.4", "i5b": "", "i6": "4.3.1", "i6b": ""}, "Usas la tableta por la noche y la pantalla te molesta en los ojos. ¿Qué haces?": {"max": 0.5, "i5": "4.3.4", "i5b": "", "i6": "4.3.1", "i6b": ""}, "Un juego te ofrece un «cofre sorpresa» por 4,99 €. ¿Qué es y qué haces?": {"max": 0.5, "i5": "1.1.4", "i5b": "", "i6": "", "i6b": ""}, "En una web, junto al vídeo que quieres ver, parpadea un botón «DOWNLOAD NOW». ¿Qué es lo más probable?": {"max": 0.5, "i5": "1.1.4", "i5b": "", "i6": "", "i6b": ""}, "Para registrarte en una app nueva te piden tu nombre completo, tu dirección, tu colegio y una foto. ¿Qué haces?": {"max": 0.5, "i5": "4.2.2", "i5b": "", "i6": "", "i6b": ""}, "¿Cuál es la instrucción (prompt) más clara para pedir ayuda a una inteligencia artificial?": {"max": 0.5, "i5": "", "i5b": "", "i6": "5.1.2", "i6b": ""}, "Una inteligencia artificial te escribe un texto para tu trabajo. ¿Qué haces antes de usarlo?": {"max": 0.5, "i5": "", "i5b": "", "i6": "5.1.2", "i6b": ""}} };
  async function leerForms(archivo) {
    const vista = $("#p-forms-vista"); if (!archivo) return;
    const p = (window.PIENSA || []).find((x) => x.titulo === $("#p-forms-act").value);
    const error = (t) => { vista.innerHTML = `<p class="estado" data-tipo="error">${t}</p>`; };
    if (!p) return error("Elige la actividad de Piensa.");
    if (!window.XLSX) return error("No se ha podido cargar el lector de Excel. Recarga la página.");
    let filas;
    try { const libro = XLSX.read(await archivo.arrayBuffer(), { type: "array" }); filas = XLSX.utils.sheet_to_json(libro.Sheets[libro.SheetNames[0]], { header: 1, defval: "" }); }
    catch (e) { return error("No se ha podido leer el archivo."); }
    if (!filas || filas.length < 2) return error("El archivo no tiene respuestas.");
    const cab0 = filas[0].map((t) => String(t).trim()), cab = cab0.map(normal);
    const iM = cab.findIndex((c) => /correo|e-?mail/.test(c)), iN = cab.findIndex((c) => c === "nombre" || c === "name");
    const preg = [];
    cab.forEach((c, i) => { const m = /^(puntos|points|puntuacion)\s*[:\-–]\s*(.+)$/.exec(c); if (m && m[2].trim() !== "curso") preg.push({ i, t: cab0[i].replace(/^[^:\-–]*[:\-–]\s*/, "") }); });
    if (!preg.length) return error("No encuentro las columnas de puntos de cada pregunta («Puntos: …»). Comprueba que el Forms es un cuestionario con puntos y que subes el Excel de respuestas.");
    const num = (v) => { const n = Number(String(v).replace(",", ".")); return String(v).trim() !== "" && isFinite(n) ? n : null; };
    const resp = filas.slice(1).filter((f) => f.some((v) => String(v).trim()));
    let guardado = {}; try { guardado = (JSON.parse(localStorage.getItem(FORMS_LS) || "{}") || {})[p.slug] || {}; } catch (e) {}
    preg.forEach((q) => {
      const g = guardado[q.t] || {}, obs = Math.max(0, ...resp.map((f) => num(f[q.i]) || 0));
      q.max = g.max > 0 ? g.max : obs || 1;
      const pr = Object.entries(FORMS_PRESET[p.slug] || {}).find(([t]) => normal(t).replace(/\s+/g, "") === normal(q.t).replace(/\s+/g, ""));
      const base = g.i5 != null ? g : pr ? pr[1] : { i5: p.i5.length === 1 ? p.i5[0][0] : "", i6: p.i6.length === 1 ? p.i6[0][0] : "" };
      if (!(g.max > 0) && pr) q.max = pr[1].max;
      ["i5", "i5b", "i6", "i6b"].forEach((c) => (q[c] = base[c] || ""));
    });
    const opc = (lista, sel) => `<option value="">— no cuenta —</option>` + lista.map(([cod, txt]) => `<option value="${esc(cod)}"${cod === sel ? " selected" : ""} title="${esc(txt)}">${esc(cod)} · ${esc(String(txt).slice(0, 60))}…</option>`).join("");
    vista.innerHTML = `<p><b>${resp.length}</b> respuestas y <b>${preg.length}</b> preguntas con puntos. Asigna cada pregunta a su indicador:</p>
      <div class="tabla-scroll"><table class="p-tabla"><thead><tr><th>Pregunta</th><th>Vale (puntos)</th><th>Indicadores 5º (1 o 2)</th><th>Indicadores 6º (1 o 2)</th></tr></thead><tbody>
      ${preg.map((q, k) => `<tr><td>${esc(q.t)}</td><td><input type="number" min="0" step="any" style="width:5em" data-q="${k}" data-c="max" value="${q.max}"></td><td><select data-q="${k}" data-c="i5">${opc(p.i5, q.i5)}</select><br><select data-q="${k}" data-c="i5b">${opc(p.i5, q.i5b)}</select></td><td><select data-q="${k}" data-c="i6">${opc(p.i6, q.i6)}</select><br><select data-q="${k}" data-c="i6b">${opc(p.i6, q.i6b)}</select></td></tr>`).join("")}
      </tbody></table></div>
      <div class="enviar-fila" style="margin-top:10px"><button type="button" class="btn sec" id="p-forms-calc">Calcular las notas por indicador</button></div>
      <div id="p-forms-res"></div>`;
    vista.querySelectorAll("[data-q]").forEach((el) => (el.onchange = () => { const q = preg[+el.dataset.q]; q[el.dataset.c] = el.dataset.c === "max" ? Number(String(el.value).replace(",", ".")) : el.value; }));
    $("#p-forms-calc").onclick = () => {
      try { const t = JSON.parse(localStorage.getItem(FORMS_LS) || "{}") || {}; t[p.slug] = {}; preg.forEach((q) => (t[p.slug][q.t] = { max: q.max, i5: q.i5, i5b: q.i5b, i6: q.i6, i6b: q.i6b })); localStorage.setItem(FORMS_LS, JSON.stringify(t)); } catch (e) {}
      const todos = alumnos(), ultimo = {};
      const lista = resp.map((f) => {
        const correo = iM >= 0 ? String(f[iM] || "").trim() : "", nom = iN >= 0 ? String(f[iN] || "").trim() : "";
        const a = buscarAlumno(todos, "", correo.indexOf("@") > 0 ? correo : "", nom);
        const campo = a && cursoDe(a.clase) === "6º" ? "i6" : "i5", suma = {};
        if (a) preg.forEach((q) => { if (!(q.max > 0)) return; [...new Set([q[campo], q[campo + "b"]].filter(Boolean))].forEach((cod) => { const s0 = suma[cod] = suma[cod] || { pts: 0, max: 0 }; s0.pts += num(f[q.i]) || 0; s0.max += q.max; }); });
        const notas = {}; Object.keys(suma).forEach((cod) => (notas[cod] = Math.round(Math.min(5, Math.max(0, suma[cod].pts / suma[cod].max * 5)) * 100) / 100));
        const err = !a ? "alumno no encontrado" : !Object.keys(notas).length ? `ninguna pregunta asignada a indicadores de ${campo === "i6" ? "6º" : "5º"}` : "";
        const r = { a, notas, err, txt: correo || nom };
        if (a && !err) ultimo[a.usuario] = r;
        return r;
      });
      lista.forEach((r) => { if (r.a && !r.err && ultimo[r.a.usuario] !== r) r.err = "repetida (cuenta la última)"; });
      const buenas = lista.filter((r) => !r.err), nNotas = buenas.reduce((n, r) => n + Object.keys(r.notas).length, 0);
      $("#p-forms-res").innerHTML = `<p style="margin-top:10px"><b>${buenas.length}</b> alumnos listos${lista.length - buenas.length ? ` · <b>${lista.length - buenas.length}</b> filas con problemas (no se guardan)` : ""}.</p>
        <div class="tabla-scroll"><table class="p-tabla"><thead><tr><th>Alumno</th><th>Nota de cada indicador (0-5)</th></tr></thead><tbody>
        ${lista.map((r) => `<tr${r.err ? ' style="background:#fde8e8"' : ""}><td>${r.a ? esc(verNombre(r.a)) + " · " + esc(r.a.clase) : esc(r.txt)}${r.err ? ` <small>(${esc(r.err)})</small>` : ""}</td><td>${Object.keys(r.notas).sort().map((cod) => `${esc(cod)}: <b>${r.notas[cod]}</b>`).join(" · ") || "–"}</td></tr>`).join("")}
        </tbody></table></div>
        <div class="enviar-fila" style="margin-top:10px"><button type="button" class="btn" id="p-forms-guardar"${nNotas ? "" : " disabled"}>Guardar ${nNotas} notas de ${buenas.length} alumnos</button><span class="estado" id="p-forms-est" aria-live="polite"></span></div>`;
      const b = $("#p-forms-guardar");
      b.onclick = async () => {
        const est = $("#p-forms-est"); b.disabled = true; est.textContent = "Guardando en la hoja… (puede tardar un poco)"; est.dataset.tipo = "";
        const destino = `Piensa · ${p.titulo} · Evaluación Forms`, notas = [];
        buenas.forEach((r) => Object.keys(r.notas).forEach((cod) => notas.push({ nombre: r.a.nombre, usuario: r.a.usuario, clase: r.a.clase, destino, ciudad: p.titulo, indicador: cod, valoracion: r.notas[cod] })));
        const j = await llamar({ accion: "notasLote", notas }).catch(() => ({ ok: false, error: "No se ha podido conectar con la hoja." }));
        if (!j.ok) { est.textContent = j.error || "No se ha podido guardar."; est.dataset.tipo = "error"; b.disabled = false; return; }
        est.textContent = `✓ Guardadas ${j.notas} notas. Pulsa «📊 Notas para el Excel» para verlas en las pestañas del Excel.`; est.dataset.tipo = "ok";
        const d = await llamar({ accion: "datos" }).catch(() => null);
        if (d && d.ok) { datos = d; cambios = {}; cambiosCom = {}; }
      };
    };
  }

  /* ---------- Importar CSV ---------- */
  function descargar(nombre, texto) {
    const url = URL.createObjectURL(new Blob(["\ufeff" + texto], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = nombre; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 3000);
  }
  function partirCSV(texto) {
    const sep = (texto.split("\n")[0].match(/;/g) || []).length >= (texto.split("\n")[0].match(/,/g) || []).length ? ";" : ",";
    const filas = []; let fila = [], campo = "", comillas = false;
    for (let i = 0; i < texto.length; i++) {
      const ch = texto[i];
      if (comillas) { if (ch === '"') { if (texto[i + 1] === '"') { campo += '"'; i++; } else comillas = false; } else campo += ch; }
      else if (ch === '"') comillas = true;
      else if (ch === sep) { fila.push(campo); campo = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && texto[i + 1] === "\n") i++; fila.push(campo); filas.push(fila); fila = []; campo = ""; }
      else campo += ch;
    }
    if (campo || fila.length) { fila.push(campo); filas.push(fila); }
    return filas.map((f) => f.map((x) => x.trim())).filter((f) => f.some((x) => x));
  }
  const normal = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  function claseValida(t) {
    const g = String(t || "").trim();   // exactamente P5A, P5B, P6A o P6B (ni Infantil ni otros cursos)
    return GRUPOS.indexOf(g) >= 0 ? g : "";
  }
  /* Hasta dos correos de tutores por alumno: se guardan juntos, separados por coma, en "Correo familia". */
  const separarCorreos = (t) => String(t || "").toLowerCase().split(/[;,\s]+/).filter((x) => x);
  const unirCorreos = (lista) => [...new Set(lista.flatMap(separarCorreos))].slice(0, 2).join(", ");
  // "APELLIDOS, NOMBRE" en una sola columna → se separa.
  function partirNombre(a) {
    if (!a.apellidos && a.nombre.indexOf(",") > 0) { const p = a.nombre.split(","); a.apellidos = p[0].trim(); a.nombre = p.slice(1).join(",").trim(); }
    return a;
  }
  async function leerCSV(archivo) {
    const vista = $("#p-csv-vista"); if (!archivo) return;
    const buf = await archivo.arrayBuffer();
    let texto = new TextDecoder("utf-8").decode(buf);
    if (texto.includes("\ufffd")) texto = new TextDecoder("windows-1252").decode(buf);   // CSV guardado con Excel
    texto = texto.replace(/^\ufeff/, "");
    const filas = partirCSV(texto);
    if (!filas.length) { vista.innerHTML = `<p class="estado" data-tipo="error">El archivo está vacío.</p>`; return; }
    const cab = filas[0].map(normal);
    const col = (...p) => cab.findIndex((c) => p.some((x) => c.includes(x)));
    let iN = col("nombre") >= 0 ? col("nombre") : cab.findIndex((c) => /^alumn/.test(c) && !/correo|mail/.test(c)), iA = col("apellido"), iU = col("usuario", "educacyl", "user"), iC = col("curso", "clase", "grupo"), iE = col("correo", "email", "mail");
    // Correos de los tutores: no se cogen las columnas del correo del alumno (alumno, educa, usuario…).
    const iEs = cab.map((c, i) => (/correo|email|mail/.test(c) && !/alumn|educa|usuario|user/.test(c) ? i : -1)).filter((i) => i >= 0);
    let datosF = filas.slice(1);
    if (iN < 0 && iU < 0) { iN = 0; iA = 1; iU = 2; iC = filas[0].length > 3 ? 3 : -1; iE = filas[0].length > 4 ? 4 : -1; iEs.length = 0; for (let k = 4; k < filas[0].length; k++) iEs.push(k); datosF = filas; }   // sin cabecera
    const sinPropio = (lista, usuario) => lista.filter((c) => !usuario || String(c).trim().toLowerCase().replace(/@.*$/, "") !== usuario.toLowerCase());
    const alumnosCSV = datosF.map((f) => partirNombre({
      nombre: f[iN] || "", apellidos: iA >= 0 ? f[iA] || "" : "", usuario: (f[iU] || "").replace(/@.*$/, ""),
      clase: iC >= 0 ? claseValida(f[iC]) : "", otroCurso: !(iC >= 0 && claseValida(f[iC])), correo: unirCorreos(sinPropio(iEs.map((k) => f[k]).flatMap(separarCorreos), (f[iU] || "").replace(/@.*$/, "")))
    }));
    const otros = alumnosCSV.filter((a) => a.otroCurso).length;
    const validos = alumnosCSV.filter((a) => a.usuario && a.nombre && !a.otroCurso).map(({ otroCurso, ...a }) => a), malos = alumnosCSV.length - validos.length - otros;
    vista.innerHTML = `<p><b>${validos.length}</b> alumnos listos para importar${otros ? ` · ${otros} sin grupo P5A, P5B, P6A o P6B (no se importan)` : ""}${malos ? ` · ${malos} filas sin nombre o sin usuario (no se importan)` : ""}.</p>
      <div class="tabla-scroll"><table class="p-tabla"><thead><tr><th>Nombre</th><th>Apellidos</th><th>Usuario</th><th>Curso</th><th>Correos de la familia</th></tr></thead><tbody>
      ${validos.slice(0, 200).map((a) => `<tr><td>${esc(a.nombre)}</td><td>${esc(a.apellidos)}</td><td>${esc(a.usuario)}</td><td>${esc(a.clase)}</td><td>${esc(a.correo)}</td></tr>`).join("")}</tbody></table></div>
      <div class="enviar-fila" style="margin-top:10px"><button type="button" class="btn" id="p-importar"${validos.length ? "" : " disabled"}>Importar ${validos.length} alumnos</button><span class="estado" id="p-imp-estado"></span></div>`;
    const b = $("#p-importar"); if (b) b.onclick = () => importar(validos, $("#p-imp-estado"), b);
  }
  async function llamar(cuerpo) {
    const R = window.REGISTRO || {};
    let k = ""; try { k = sessionStorage.getItem(CLAVE_SES) || ""; } catch (e) {}
    if (!R.url) throw new Error("No está configurada la URL de Google Apps Script (REGISTRO.url).");
    const r = await fetch(R.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ clave: k }, cuerpo)) });
    const t = await r.text(); try { return JSON.parse(t); } catch (e) { return { ok: false, error: "La hoja no responde bien. ¿Has pegado el script nuevo y creado una nueva versión?" }; }
  }
  async function importar(lista, est, btn) {
    btn.disabled = true; est.textContent = "Importando…"; est.dataset.tipo = "";
    try {
      const j = await llamar({ accion: "importar", alumnos: lista });
      if (!j.ok) throw new Error(j.error);
      est.textContent = `✓ ${j.nuevos} nuevos y ${j.cambiados} actualizados.`; est.dataset.tipo = "ok";
      const d = await llamar({ accion: "datos" }); if (d.ok) { datos = d; setTimeout(pintarGrupo, 1200); }
    } catch (e) { est.textContent = e.message === "Failed to fetch" ? "No se ha podido conectar con la hoja." : e.message; est.dataset.tipo = "error"; btn.disabled = false; }
  }
  function mediasTabla(lista, c) {
    const m = mediasInd(lista, c);
    if (!m.length) return `<p class="intro">Sin datos todavía.</p>`;
    return `<div class="tabla-scroll"><table class="p-tabla p-medias"><thead><tr><th>Ind.</th><th>Indicador de logro</th><th>Notas</th><th>Media</th></tr></thead><tbody>
      ${m.map((x) => `<tr><td><span class="cod-p">${x.cod}</span></td><td>${esc(textoInd(c, x.cod))}</td><td>${x.n}</td><td><b>${x.media}</b></td></tr>`).join("")}</tbody></table></div>`;
  }

  function autoTabla(a, c) {
    const k = Object.keys(a.auto || {});
    const frases = Object.assign({}, (window.AUTOEVAL || {})[c] || {}, esAC(a) ? (window.AUTOEVAL_AC || {})[c] || {} : {}), ESC = window.ESCALA_AUTO || [];
    if (!k.length) return `<details class="p-rincon"><summary style="color:#14225a">Autoevaluación</summary><p class="intro">Todavía no ha hecho ninguna autoevaluación (Crea, Programa o Robótica).</p></details>`;
    const fecha = a.autoFecha && !isNaN(new Date(a.autoFecha)) ? ` · ${new Date(a.autoFecha).toLocaleDateString("es-ES")}` : "";
    return `<details class="p-rincon" open><summary style="color:#14225a">Autoevaluación del alumno${fecha}</summary>
      <div class="tabla-scroll"><table class="p-tabla"><thead><tr><th>Rincón</th><th>Lo que dice que sabe hacer</th><th>0-5</th></tr></thead><tbody>
      ${k.sort().map((t) => { const m = /^(.*) · Ind\. (.*)$/.exec(t) || ["", t, ""]; return `<tr><td>${esc(m[1])}</td><td><span class="cod-p">${esc(m[2])}</span> ${esc(frases[m[2]] || textoInd(c, m[2], a))}</td><td><b>${a.auto[t]}</b><small>${esc(ESC[a.auto[t]] || "")}</small></td></tr>`; }).join("")}
      </tbody></table></div></details>`;
  }
  function chips(col, valor) {
    return `<div class="chips" role="radiogroup" aria-label="Nota de 0 a 5" data-col="${esc(col)}">${[0, 1, 2, 3, 4, 5].map((n) =>
      `<button type="button" role="radio" aria-checked="${valor === n}" data-n="${n}">${n}</button>`).join("")}</div>`;
  }
  // Comentario del profe para el alumno y su familia (solo Crea). Se guarda al salir de la casilla.
  function cajaComentario(col, texto) {
    return `<label class="p-com"><span>💬 Comentario para el alumno y su familia <small>(qué ha hecho bien y qué debe mejorar)</small></span>
      <textarea rows="2" maxlength="1500" data-col="${esc(col)}" placeholder="Escribe aquí lo que debe mejorar…">${esc(texto || "")}</textarea><span class="estado p-com-est" aria-live="polite"></span></label>`;
  }
  async function guardarComentario(ta) {
    const a = alumnoSel; if (!a) return;
    const col = ta.dataset.col, t = ta.value.trim(), est = ta.parentElement.querySelector(".p-com-est");
    if (((a.comentarios || {})[col] || "") === t) return;
    if (!a.usuario) { est.textContent = "Este alumno no tiene usuario de Educacyl: no se puede guardar el comentario."; est.dataset.tipo = "error"; return; }
    est.textContent = "Guardando…"; est.dataset.tipo = "";
    const j = await llamar({ accion: "comentario", usuario: a.usuario, nombre: a.nombre, clase: a.clase, columna: col, comentario: t }).catch(() => ({ ok: false, error: "No se ha podido conectar con la hoja." }));
    if (!j.ok) { est.textContent = j.error || "No se ha podido guardar."; est.dataset.tipo = "error"; if (alumnoSel !== a) avisoNoGuardado(`⚠️ No se ha podido guardar un comentario de ${verNombre(a)}. Vuelve a ese alumno y escríbelo otra vez.`); return; }
    (a.comentarios = a.comentarios || {})[col] = t; (cambiosCom[idDe(a)] = cambiosCom[idDe(a)] || {})[col] = t;
    est.textContent = t ? "✓ Comentario guardado" : "✓ Comentario borrado"; est.dataset.tipo = "ok";
  }
  /* Pasar de un alumno a otro del mismo grupo sin volver a la lista (◀ Anterior · desplegable · Siguiente ▶).
     Se queda en la misma pestaña, con los mismos rincones abiertos y, en «Notas y datos», a la misma altura. */
  function companeros(a) {
    const g = G(a.clase), l = alumnos().filter((x) => igual(G(x.clase), g)).sort((x, y) => {
      const p = partes(x), q = partes(y); return p[0].localeCompare(q[0], "es", { sensitivity: "base" }) || p[1].localeCompare(q[1], "es", { sensitivity: "base" });
    });
    return { lista: l, i: l.findIndex((x) => idDe(x) === idDe(a)) };
  }
  function navAlumnos(a) {
    const { lista, i } = companeros(a);
    if (lista.length < 2 || i < 0) return "";
    const ant = lista[i - 1], sig = lista[i + 1];
    return `<nav class="p-nav-al" aria-label="Pasar a otro alumno de ${esc(G(a.clase))}">
      <button type="button" class="btn sec p-nav-ant"${ant ? ` title="${esc(verNombre(ant))}"` : " disabled"}>◀ Anterior</button>
      <label><span class="vh">Ir a otro alumno</span><select class="p-nav-sel">${lista.map((x, k) => `<option value="${k}"${k === i ? " selected" : ""}>${k + 1}. ${esc(verNombre(x))}${esAdaptado(x) ? " (AC)" : ""}</option>`).join("")}</select></label>
      <span class="p-nav-pos">${i + 1} de ${lista.length}</span>
      <button type="button" class="btn sec p-nav-sig"${sig ? ` title="${esc(verNombre(sig))}"` : " disabled"}>Siguiente ▶</button>
    </nav>`;
  }
  function irAAlumno(b) {
    if (!b) return;
    const act = document.activeElement; if (act && act.tagName === "TEXTAREA") act.blur();   // guarda el comentario que se estaba escribiendo
    const abiertos = [...raiz.querySelectorAll("#p-notas details")].map((d) => d.open), y = window.scrollY;
    pintarAlumno(b, { abiertos, y: vista === "notas" ? y : 0 });
  }
  function enlazarNav(a) {
    const { lista, i } = companeros(a);
    raiz.querySelectorAll(".p-nav-ant").forEach((b) => (b.onclick = () => irAAlumno(lista[i - 1])));
    raiz.querySelectorAll(".p-nav-sig").forEach((b) => (b.onclick = () => irAAlumno(lista[i + 1])));
    raiz.querySelectorAll(".p-nav-sel").forEach((s) => (s.onchange = () => irAAlumno(lista[+s.value])));
  }
  /* ---------- Tabla de notas del grupo: una actividad cada vez (filas = alumnos, columnas = sus indicadores) ---------- */
  function pintarTabla() {
    alumnoSel = null; enTabla = true;
    const c = cursoDe(grupo), lista = delGrupo(), cat = catalogo(c).filter((x) => x.inds.length);
    if (!cat.some((x) => x.destino === tablaDest)) tablaDest = (cat[0] || {}).destino || "";
    const x = cat.find((y) => y.destino === tablaDest);
    const NOM = { crea: "Crea", prog: "Programa", rob: "Robótica", piensa: "Piensa" };
    const opciones = Object.keys(NOM).map((r) => { const l = cat.filter((y) => y.rincon === r); return l.length ? `<optgroup label="${NOM[r]}">${l.map((y) => `<option value="${esc(y.destino)}"${y.destino === tablaDest ? " selected" : ""}>${esc(y.titulo)}</option>`).join("")}</optgroup>` : ""; }).join("");
    const k = cat.indexOf(x);
    // Columnas: los indicadores de la actividad y, si alguien tiene notas con un código antiguo, también ese.
    const cods = x ? [...new Set(lista.flatMap((a) => indsAl(x, a)))] : [];
    const terminable = x && (x.rincon === "crea" || x.terminable);
    const fila = (a, i) => {
      const tiene = !esAC(a) || catalogo(c, a).some((y) => y.destino === x.destino);
      const t = (a.terminados || {})[x.destino.slice(0, 60)];
      return `<tr data-i="${i}"><th scope="row"><button type="button" class="p-alumno p-tab-al" data-i="${i}" title="Abrir su ficha">${esc(verNombre(a))}</button>${esAdaptado(a) ? ` <span class="p-ac-marca" title="Adaptación curricular">AC</span>` : ""}</th>
        ${terminable ? `<td>${t ? `<span class="p-hecho">✓${t.ruta && t.ruta !== "Todos" ? " " + esc(t.ruta) : ""}</span>` : `<span class="p-hecho no">Sin terminar</span>`}</td>` : ""}
        ${cods.map((cod) => { const col = columna(x.destino, cod); return `<td>${tiene ? chips(col, a.notas[col]).replace('class="chips"', `class="chips t-chips" data-cod="${esc(cod)}"`) : `<small>No la hace (adaptación)</small>`}</td>`; }).join("")}</tr>`;
    };
    raiz.innerHTML = cab(`Grupo ${grupo} · poner notas en tabla`) +
      `<div class="envoltura seccion"><div class="p-barra"><div class="rutas p-grupos" role="radiogroup" aria-label="Grupo">${GRUPOS.map((g) => `<button type="button" role="radio" class="ruta p-grupo" aria-checked="${g === grupo}" data-g="${g}"><b>${g}</b></button>`).join("")}</div></div>
      <p class="p-barra"><button type="button" class="btn sec" id="p-tabla-volver">← Volver a ${grupo}</button>
        <label class="p-tabla-act">Actividad <select id="p-tabla-sel">${opciones}</select></label>
        <button type="button" class="btn sec" id="p-tabla-ant"${k > 0 ? "" : " disabled"}>◀</button><button type="button" class="btn sec" id="p-tabla-sig"${k >= 0 && k < cat.length - 1 ? "" : " disabled"}>▶</button></p>
      <p class="intro">Pulsa un número y se guarda solo en la hoja como «Nota del profe» (la casilla se pone verde). Pulsa otra vez el mismo número para quitar la nota. ${terminable ? "Los comentarios para la familia se escriben en la ficha de cada alumno (pulsa su nombre)." : "Si pones nota aquí, manda sobre la que sacó el alumno jugando."}</p>
      ${x && lista.length ? `<div class="tabla-scroll p-tabla-notas-caja"><table class="p-tabla p-tabla-notas"><thead><tr><th>Alumno (${lista.length})</th>${terminable ? "<th>Reto</th>" : ""}${cods.map((cod) => `<th title="${esc(textoInd(c, cod))}"><span class="cod-p">${esc(cod)}</span><small>${esc(textoInd(c, cod))}</small></th>`).join("")}</tr></thead>
        <tbody>${lista.map(fila).join("")}</tbody></table></div><p class="estado" id="p-tabla-est" aria-live="polite"></p>` : `<p class="intro">No hay alumnado o actividades en ${grupo}.</p>`}
      </div>`;
    $("#p-tabla-volver").onclick = pintarGrupo;
    const ir = (d) => { tablaDest = d; const y = window.scrollY; pintarTabla(); window.scrollTo(0, y); };
    $("#p-tabla-sel").onchange = (e) => ir(e.target.value);
    $("#p-tabla-ant").onclick = () => ir(cat[k - 1].destino);
    $("#p-tabla-sig").onclick = () => ir(cat[k + 1].destino);
    raiz.querySelectorAll(".p-tab-al").forEach((b) => (b.onclick = () => { vista = "notas"; pintarAlumno(lista[+b.dataset.i]); }));
    raiz._tabla = { lista, x, c };
  }
  async function guardarCelda(g) {
    const T = raiz._tabla; if (!T) return;
    const a = T.lista[+g.closest("tr").dataset.i], x = T.x, b = g.querySelector('[aria-checked="true"]'), td = g.parentElement, est = $("#p-tabla-est");
    if (!a) return;
    const col = g.dataset.col, cod = g.dataset.cod;
    td.dataset.estado = "guardando";
    // 8-dic: sin ningún número marcado (se ha pulsado otra vez el que estaba) = quitar la nota del profe.
    const nota = b ? +b.dataset.n : null;
    const ok = b ? await window.Valoraciones.enviarVarias([{ clave: claveGuardada(), nombre: a.nombre, usuario: a.usuario, clase: a.clase, destino: x.destino, ciudad: x.ciudad, personaje: "Profe", programa: "Nota del profe", indicador: cod, valoracion: nota }])
      : await borrarNota(a, x, cod);
    td.dataset.estado = ok ? "ok" : "error";
    if (ok) { if (b) a.notas[col] = nota; else delete a.notas[col]; (cambios[idDe(a)] = cambios[idDe(a)] || {})[col] = b ? nota : undefined; }
    else if (est) { est.textContent = `⚠️ No se ha podido guardar la nota de ${verNombre(a)} (Ind. ${cod}). Revisa la conexión y vuelve a pulsarla.`; est.dataset.tipo = "error"; }
  }
  function pintarAlumno(a, estado) {
    alumnoSel = a; enTabla = false;
    if (GRUPOS.indexOf(G(a.clase)) >= 0) grupo = G(a.clase);
    const c = cursoDe(a.clase), cat = catalogo(c, a), res = resumen(a, c);
    raiz.innerHTML = cab(`${esc(verNombre(a))} · ${esc(a.clase)}${a.usuario ? " · " + esc(a.usuario) : ""} · indicadores de ${c}`) +
      `<div class="envoltura seccion">
      <p class="p-barra"><button type="button" class="btn sec" id="p-volver">← Volver a ${esc(a.clase)}</button>
        <button type="button" class="btn sec" id="p-avisar-uno"${a.usuario ? "" : " disabled"}>📣 Avisar de lo pendiente</button>
        <button type="button" class="btn sec p-borrar" id="p-borrar">🗑️ Dar de baja</button><span class="estado" id="p-borrar-est" aria-live="polite"></span></p>
      ${navAlumnos(a)}
      <div class="rutas p-vistas" role="tablist" aria-label="Qué quieres ver">
        <button type="button" role="tab" class="ruta p-vista" data-v="trabajo" aria-selected="${vista === "trabajo"}"><b>📂 Su trabajo</b><span>Lo que ha hecho en cada rincón</span></button>
        <button type="button" role="tab" class="ruta p-vista" data-v="notas" aria-selected="${vista === "notas"}"><b>📝 Notas y datos</b><span>Notas por indicador, correos de la familia y adaptación</span></button>
      </div>
      <div id="p-trabajo"${vista === "trabajo" ? "" : " hidden"}><p class="estado">Cargando su trabajo…</p></div>
      <div id="p-notas"${vista === "notas" ? "" : " hidden"}>
      <form class="alumno p-correo" id="p-correo" autocomplete="off">
        <label>Correo tutor 1<input id="p-correo-in" type="email" maxlength="120" value="${esc(separarCorreos(a.correo)[0] || "")}" placeholder="tutor1@ejemplo.com"></label>
        <label>Correo tutor 2 <small>(opcional)</small><input id="p-correo-in2" type="email" maxlength="120" value="${esc(separarCorreos(a.correo)[1] || "")}" placeholder="tutor2@ejemplo.com"></label>
        <button class="btn sec" type="submit"${a.usuario ? "" : " disabled title=\"Hace falta el usuario de Educacyl\""}>Guardar correos</button>
        <button class="btn sec" type="button" id="p-cod-uno"${a.usuario && a.correo ? "" : " disabled"}>✉️ Enviar código</button>
        <label class="p-ac"><input type="checkbox" id="p-ac"${esAdaptado(a) ? " checked" : ""}${a.usuario ? "" : " disabled"}> Adaptación curricular <small>(entra directamente y ve los contenidos adaptados)</small></label>
        <span class="estado" id="p-correo-est">${a.usuario ? "Con cualquiera de estos correos la familia puede ver los resultados en la pestaña Familias." : "Este alumno no tiene usuario de Educacyl: impórtalo con su usuario."}</span>
      </form>
      <div class="p-resumen">${RINC.map((r) => `<div style="--rc:${r.color}"><b>${r.nombre}</b><span>${res[r.id].hechas}/${res[r.id].total}</span><small>notas puestas${r.id === "crea" ? ` · ✓ ${res.crea.retos}/${res.crea.nRetos} retos terminados` : ""}${res[r.id].bajas ? ` · ⚠️ ${res[r.id].bajas} con 2 o menos` : ""}</small>${r.id === "prog" && !esAC(a) ? lineaPantallas(a) : ""}</div>`).join("")}</div>
      <h2 class="sa-tit">Robótica · resultados por modalidad</h2>
      <div class="p-resumen">${resumenRobotica(a, c).map((m, i) => `<div style="--rc:${["#3a7bd5", "#e8489b", "#14225a"][i] || "#2f8f5b"}"><b>${esc(m.nombre)}</b><span>${m.hechas}/${m.total}</span><small>retos con nota</small></div>`).join("")}</div>
      <p class="intro">Las casillas marcadas son las notas que ya hay en la hoja. En Crea, el alumno solo marca el reto como terminado: la nota de cada indicador la pones tú aquí. Al pulsar una nota se guarda sola en la hoja (verás «✓ Guardada»).</p>
      ${autoTabla(a, c)}
      ${RINC.map((r) => `<details class="p-rincon" ${r.id === "crea" ? "open" : ""}><summary style="color:${r.color}">${r.nombre}</summary>
        <div class="retos-r">${cat.map((x, k) => ({ x, k })).filter(({ x }) => x.rincon === r.id && x.inds.length).map(({ x, k }) => `
          <article class="reto-r" data-k="${k}">
            <div class="reto-r-cab"><h3>${esc(x.titulo)}</h3>${x.rincon === "crea" || x.terminable ? (() => { const t = (a.terminados || {})[x.destino.slice(0, 60)]; return t ? `<span class="p-hecho">✓ Terminado${t.ruta && t.ruta !== "Todos" ? " · " + esc(t.ruta) : ""}${t.fecha && !isNaN(new Date(t.fecha)) ? " · " + new Date(t.fecha).toLocaleDateString("es-ES") : ""}</span>` : `<span class="p-hecho no">Sin terminar</span>${x.rincon !== "crea" || (catalogo(cursoDe(a.clase), a).find((y) => y.rincon === "crea") || {}).destino === x.destino ? "" : (a.abiertos || {})[x.destino.slice(0, 60)] ? ` <span class="p-hecho">🔓 Abierto por ti</span>` : ` <button type="button" class="btn sec p-abrir" title="Abre este reto al alumno aunque no haya terminado el anterior ni hecho su autoevaluación">🔓 Abrirle este reto</button>`}`; })() : ""}</div>
            <div class="inds">${indsAl(x, a).map((cod) => { const col = columna(x.destino, cod), viejo = x.inds.indexOf(cod) < 0; return `<div class="fila-ind"><div class="fila-ind-t"><span class="cod">Ind. ${cod}</span> ${esc(textoInd(c, cod, a))}${viejo ? " <small>(indicador anterior: nota ya puesta)</small>" : ""}</div>${chips(col, a.notas[col])}${x.rincon === "crea" || x.terminable ? cajaComentario(col, (a.comentarios || {})[col]) : ""}</div>`; }).join("")}</div>
            <div class="enviar-fila"><button type="button" class="btn sec enviar-p">Volver a enviar</button><span class="estado" aria-live="polite"></span></div>
          </article>`).join("")}</div></details>`).join("")}
      </div>${navAlumnos(a).replace('class="p-nav-al"', 'class="p-nav-al abajo"')}</div>`;
    $("#p-volver").onclick = pintarGrupo;
    enlazarNav(a);
    if (estado && estado.abiertos) raiz.querySelectorAll("#p-notas details").forEach((d, k) => { if (k < estado.abiertos.length) d.open = estado.abiertos[k]; });
    raiz.querySelectorAll(".p-com textarea").forEach((ta) => ta.addEventListener("change", () => guardarComentario(ta)));
    raiz.querySelectorAll(".p-vista").forEach((b) => b.onclick = () => {
      vista = b.dataset.v;
      raiz.querySelectorAll(".p-vista").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      $("#p-trabajo").hidden = vista !== "trabajo"; $("#p-notas").hidden = vista !== "notas";
    });
    cargarTrabajo(a);
    $("#p-borrar").onclick = () => darDeBaja(a, $("#p-borrar"), $("#p-borrar-est"));
    $("#p-avisar-uno").onclick = () => { const l = alumnos().filter((x) => igual(G(x.clase), G(a.clase))); dialogoAviso([conTexto(a, mandadas(l))]); };
    $("#p-ac").onchange = async (e) => {
      const est = $("#p-correo-est"), si = e.target.checked; e.target.disabled = true;
      est.textContent = "Guardando…"; est.dataset.tipo = "";
      const j = await llamar({ accion: "adaptacion", usuario: a.usuario, valor: si }).catch(() => null);
      e.target.disabled = false;
      if (j && j.ok) { datos.adaptados = j.adaptados; est.textContent = si ? "✓ Con adaptación: entra directamente y ve los contenidos adaptados." : "✓ Sin adaptación."; est.dataset.tipo = "ok"; }
      else { e.target.checked = !si; est.textContent = (j && j.error) || "No se ha podido guardar."; est.dataset.tipo = "error"; }
    };
    $("#p-cod-uno").onclick = () => mandarCodigos([a], $("#p-cod-uno"), `la familia de ${verNombre(a)}`, $("#p-correo-est"));
    $("#p-correo").addEventListener("submit", async (e) => {
      e.preventDefault();
      const est = $("#p-correo-est"), lista = [$("#p-correo-in").value, $("#p-correo-in2").value].map((x) => x.trim().toLowerCase()).filter((x) => x);
      if (lista.some((x) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x))) { est.textContent = "Revisa los correos: alguno no es válido."; est.dataset.tipo = "error"; return; }
      const correo = unirCorreos(lista);
      const partes = a.nombre.split(" ");
      const j = await llamar({ accion: "guardarCorreosFamilia", usuario: a.usuario, correo }).catch(() => ({ ok: false, error: "No se ha podido conectar con la hoja." }));
      if (j.ok) { a.correo = j.correo == null ? correo : j.correo; a.registrado = true; $("#p-cod-uno").disabled = !correo; est.textContent = correo ? "✓ Correos guardados." : "✓ Correos borrados."; est.dataset.tipo = "ok"; } else { est.textContent = j.error; est.dataset.tipo = "error"; }
    });
    window.scrollTo(0, estado && estado.y ? estado.y : 0);
  }

  /* ---------- Su trabajo: lo que ha hecho el alumno en cada rincón (filas de «Resultados») ---------- */
  async function cargarTrabajo(a, recargar) {
    const caja = $("#p-trabajo"), id = idDe(a);
    if (!caja) return;
    if (!trabajos[id] || recargar) {
      caja.innerHTML = `<p class="estado">Cargando su trabajo…</p>`;
      const j = await llamar({ accion: "trabajoAlumno", usuario: a.usuario, nombre: a.nombre, clase: a.clase }).catch(() => null);
      if (alumnoSel !== a) return;   // el profe ya ha cambiado de alumno
      if (!j || !j.ok) {
        caja.innerHTML = `<p class="estado" data-tipo="error">${esc((j && j.error && !/responde bien/.test(j.error)) ? j.error : "La hoja todavía no sabe enviar el trabajo del alumno. Añade al script la función «trabajoAlumno» (mira las instrucciones del paquete) y crea una nueva versión de la implementación.")}</p>`;
        return;
      }
      trabajos[id] = (j.filas || []).map((f) => ({ fecha: f[0], act: String(f[1] || ""), reto: String(f[2] || ""), est: f[3] === "" ? null : Number(f[3]), bloques: f[4], intentos: f[5], pers: String(f[6] || ""), prog: String(f[7] || ""), ind: String(f[8] || ""), val: f[9] === "" || f[9] == null ? null : Number(f[9]) }));
      trabajos[id].forEach((r) => { if (r.act.indexOf("Programación") === 0 && r.val != null) r.val = notaPantalla(r.val, r.est, r.intentos); });
    }
    caja.innerHTML = trabajoHTML(a, cursoDe(a.clase), trabajos[id]);
    // Si «Progreso por rutas» se ha quedado atrás (o no tiene a este alumno), la línea de pantallas de «Notas y datos»
    // usa las pantallas superadas que se ven en su trabajo.
    const sup = +((caja.querySelector("[data-sup-prog]") || {}).dataset || {}).supProg || 0, linea = $("#p-notas .p-pantallas");
    if (linea && !esAC(a) && (!a.rutas || !a.rutas.prog || a.rutas.prog.hechas < sup))
      linea.innerHTML = `🧩 ${sup}/30 pantallas · <b>${coma(Math.round(5 * sup / 30 * 100) / 100)}</b> de 5`;
    const rb = $("#p-trab-recargar", caja); if (rb) rb.onclick = () => cargarTrabajo(a, true);
    caja.querySelectorAll(".p-pc-abrir").forEach((b) => (b.onclick = () => abrirEnPinicratch(b, a)));
  }
  // Igual que notaPantalla() del script: las notas con decimales del 10-nov (reparto de 5 puntos) se recalculan con estrellas e intentos.
  function notaPantalla(v, est, intentos) {
    v = Number(v); if (v % 1 === 0) return v;
    const e = Number(est) || 0, n = Number(intentos) || 1;
    if (e < 1) return 2;
    return Math.max(3, (n <= 2 ? 5 : n <= 4 ? 4 : 3) - (e >= 3 ? 0 : e === 2 ? 1 : 2));
  }
  const fechaCorta = (f) => { const d = new Date(f); return isNaN(d) ? "" : d.toLocaleDateString("es-ES", { day: "numeric", month: "short" }) + " " + d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }); };
  const estrellas = (n) => n == null || isNaN(n) ? "" : "★".repeat(Math.max(0, Math.min(3, n))) + "☆".repeat(3 - Math.max(0, Math.min(3, n)));
  /* El programa llega como texto («Avanzar, Repetir 3 [Saltar, Avanzar]»): se dibuja como bloques. */
  function partirNivel(t) {
    const out = []; let prof = 0, ini = 0;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (ch === "[") prof++; else if (ch === "]") prof--;
      else if (ch === "," && prof === 0) { out.push(t.slice(ini, i).trim()); ini = i + 1; }
    }
    if (t.slice(ini).trim()) out.push(t.slice(ini).trim());
    return out;
  }
  function bloquesHTML(t) {
    t = String(t || "").trim();
    if (!t) return `<span class="bq-vacio">(programa vacío)</span>`;
    return partirNivel(t).map((it) => {
      const k = it.indexOf("[");
      if (k < 0) return `<span class="bq ${tipoBloque(it)}">${esc(it)}</span>`;
      // Cabecera y uno o más cuerpos entre corchetes («Si … [..] si no [..]»)
      let html = `<div class="bq-c ${tipoBloque(it)}"><span class="bq-cab">${esc(it.slice(0, k).trim())}</span>`, i = k;
      while (i < it.length && it[i] === "[") {
        let prof = 0, j = i;
        for (; j < it.length; j++) { if (it[j] === "[") prof++; else if (it[j] === "]" && --prof === 0) break; }
        let dentro = it.slice(i + 1, j), etiqueta = "";
        const m = /^si no:\s*/i.exec(dentro); if (m) { etiqueta = "si no"; dentro = dentro.slice(m[0].length); }
        if (etiqueta) html += `<span class="bq-cab">${etiqueta}</span>`;
        html += `<div class="bq-cuerpo">${bloquesHTML(dentro)}</div>`;
        const resto = it.slice(j + 1), m2 = /^\s*(si no)\s*(?=\[)/i.exec(resto);
        i = j + 1;
        if (m2) { html += `<span class="bq-cab">si no</span>`; i += m2[0].length; }
      }
      return html + `</div>`;
    }).join("");
  }
  function tipoBloque(t) {
    t = t.toLowerCase();
    if (/^repetir/.test(t)) return "b-rep";
    if (/^si\b/.test(t)) return "b-si";
    if (/girar|gira|izquierda|derecha|°/.test(t)) return "b-giro";
    if (/saltar/.test(t)) return "b-salto";
    return "b-mov";
  }
  const sinProfe = (r) => r.pers !== "Profe" && r.prog !== "Nota del profe" && r.prog !== "Nota revisada";
  function mejor(rs) {
    return rs.slice().sort((x, y) => (y.val || 0) - (x.val || 0) || (y.est || 0) - (x.est || 0) || String(y.fecha).localeCompare(String(x.fecha)))[0];
  }
  /* Tarjeta de una pantalla o reto: estado, mejor resultado, su programa y todos sus envíos. */
  // srv = el servidor la tiene apuntada como superada (aunque se perdiera la fila con su programa).
  function tarjetaPrograma(titulo, rs, conEstrellas, srv) {
    const env = rs.filter(sinProfe).sort((x, y) => String(x.fecha).localeCompare(String(y.fecha)));
    const b = env.length ? mejor(env) : null;
    const sup = srv || (!!b && ((b.val || 0) >= 3 || (conEstrellas && (b.est || 0) >= 1)));
    const estado = !b ? (srv ? "si" : "sin") : sup ? "si" : "no";
    return `<details class="p-trab ${estado}"><summary><span class="p-trab-tit">${esc(titulo)}</span>
        <span class="p-trab-est">${!b ? (srv ? "✓ Superada (no llegó su programa)" : "Sin empezar") : sup ? "✓ Superada" : "Intentada"}</span>
        ${b ? `<span class="p-trab-dat">${conEstrellas && b.est != null ? `<span class="p-estrellas" title="${b.est} estrellas">${estrellas(b.est)}</span>` : ""}${b.val != null ? `<b>${b.val}</b>/5` : ""} · ${env.length} ${env.length === 1 ? "envío" : "envíos"}</span>` : ""}</summary>
      ${b ? `<div class="p-trab-cuerpo"><p class="p-trab-sub">Su mejor programa${b.bloques ? ` · ${b.bloques} bloques` : ""}${b.intentos ? ` · ${b.intentos} intentos` : ""}${b.pers ? ` · ${esc(b.pers)}` : ""} · ${fechaCorta(b.fecha)}</p>
        <div class="bq-prog">${bloquesHTML(b.prog)}</div>
        ${env.length > 1 ? `<details class="p-trab-hist"><summary>Ver los ${env.length} envíos</summary><ol>${env.map((r) => `<li><small>${fechaCorta(r.fecha)}${conEstrellas && r.est != null ? " · " + estrellas(r.est) : ""}${r.bloques ? " · " + r.bloques + " bloques" : ""}${r.val != null ? " · nota " + r.val : ""}</small><div class="bq-prog">${bloquesHTML(r.prog)}</div></li>`).join("")}</ol></details>` : ""}
      </div>` : ""}</details>`;
  }
  // Igual que «Mis insignias» del alumno: en Crea y Piensa, una por actividad (en Crea basta con terminar el reto);
  // en Programa, una por aventura, y en Robótica, una por modalidad: todas sus pantallas o retos superados.
  function insignias(a, c, filas) {
    const out = {}, aventuras = {};
    const supera = (x) => {
      if (superadaSrv(a, x)) return true;
      const v = x.inds[0] ? a.notas[columna(x.destino, x.inds[0])] : undefined;
      if (v !== undefined && (v >= 3 || decimalProg(x, v))) return true;
      const rs = x.rincon === "prog" ? filas.filter((r) => r.act.indexOf("Programación") === 0 && (r.reto === x.ciudad || r.act.replace(/^Programación · \d+\. /, "") === x.ciudad)) : filas.filter((r) => r.act === x.destino);
      return rs.filter(sinProfe).some((r) => (r.val || 0) >= 3 || (x.rincon === "prog" && (r.est || 0) >= 1));
    };
    catalogo(c, a).forEach((x) => {
      if (x.extra) return;   // ExtraTIC: voluntario, sin insignia
      const o = out[x.rincon] = out[x.rincon] || { ganadas: 0, total: 0 };
      if ((x.rincon === "prog" && !x.terminable) || x.rincon === "rob") { const k = x.rincon + "|" + x.grupo; (aventuras[k] = aventuras[k] || { o, items: [] }).items.push(x); return; }
      const inds = x.inds; if (!inds.length) return;
      o.total++;
      // Crea: insignia = reto terminado + autoevaluación de ese reto (columnas «Crea · SA S · Ind.» de la pestaña Autoevaluación).
      const autoCrea = x.rincon !== "crea" || esAC(a) || Object.keys(a.auto || {}).some((k) => k.indexOf(`Crea · ${String(x.titulo).split(" · ")[0]} · Ind. `) === 0);
      if ((x.rincon === "crea" || x.terminable) && ((a.terminados || {})[x.destino.slice(0, 60)] || filas.some((r) => r.act === x.destino.slice(0, 60) && /^Terminado/.test(r.prog)))) { if (autoCrea) o.ganadas++; return; }
      const n = inds.map((cod) => a.notas[columna(x.destino, cod)]).filter((v) => v !== undefined);
      if (n.length === inds.length && n.reduce((s, v) => s + v, 0) / n.length >= 2.5) o.ganadas++;
    });
    // Programa y Robótica (24-nov): todas sus pantallas o retos con nota y media de 2,5 o más (como Piensa).
    // Nota con decimales (6ºB, 10-nov) o superada en el servidor sin nota → cuenta 3.
    const notaIns = (x) => {
      const v = x.inds[0] ? a.notas[columna(x.destino, x.inds[0])] : undefined;
      const nv = v === undefined || v === null || v === "" ? NaN : Number(v);
      if (Number.isFinite(nv)) return nv % 1 !== 0 ? 3 : nv;
      const rs = x.rincon === "prog" ? filas.filter((r) => r.act.indexOf("Programación") === 0 && (r.reto === x.ciudad || r.act.replace(/^Programación · \d+\. /, "") === x.ciudad)) : filas.filter((r) => r.act === x.destino);
      const vs = rs.filter(sinProfe).map((r) => r.val).filter((n) => typeof n === "number");
      if (vs.length) return Math.max(...vs);
      return supera(x) ? 3 : null;
    };
    Object.keys(aventuras).forEach((k) => {
      const g = aventuras[k]; g.o.total++;
      const n = g.items.map(notaIns);
      if (n.every((v) => v !== null) && n.reduce((s, v) => s + v, 0) / n.length >= 2.5) g.o.ganadas++;
    });
    return out;
  }
  /* Indicadores automáticos de Programa y Robótica (lo mismo que hace el script al preparar «Notas para el Excel»):
     suma de la mejor nota de cada pantalla o reto del indicador ÷ cuántas son (las no hechas cuentan 0), sin redondear.
     Si el profe ha puesto nota a una pantalla, vale su última nota. En Robótica, la modalidad en la que mejor va. */
  function indicadoresAuto(a, c, filas) {
    const notaDe = (rs) => {
      const pr = rs.filter((r) => r.prog === "Nota del profe" && r.val != null).sort((x, y) => String(x.fecha).localeCompare(String(y.fecha))).pop();
      if (pr) return pr.val;
      const v = rs.filter((r) => sinProfe(r) && r.val != null).map((r) => r.val);
      return v.length ? Math.max(...v) : null;
    };
    // f = techo de la modalidad de Robótica ÷ 5 (window.TECHO_ROBOTICA); en Robótica se deja un decimal (2,5).
    const reparte = (items, filasDe, f) => {
      const t = {};
      items.forEach((x) => (x.inds || []).slice(0, 1).forEach((cod) => { const o = t[cod] = t[cod] || { s: 0, n: 0, h: 0 }, v = notaDe(filasDe(x)); o.n++; if (v != null) { o.s += v; o.h++; } }));
      const out = {}; Object.keys(t).forEach((cod) => { if (t[cod].h) out[cod] = { nota: Math.round(t[cod].s / t[cod].n * (f || 1) * 100) / 100, hechas: t[cod].h, de: t[cod].n }; });
      return out;
    };
    const cat = catalogo(c, a);
    const prog = reparte(cat.filter((x) => x.rincon === "prog" && !x.terminable), (x) => filas.filter((r) => r.act.indexOf("Programación") === 0 && (r.reto === x.ciudad || r.act.replace(/^Programación · \d+\. /, "") === x.ciudad)));
    const rob = {};
    Object.keys((window.Robotica || {}).MODOS || {}).forEach((k) => {
      const nombre = window.Robotica.MODOS[k].nombre, items = cat.filter((x) => x.rincon === "rob" && x.destino.indexOf(`Robótica · ${nombre} ·`) === 0);
      if (!items.length) return;
      const techo = esAC(a) ? 5 : ((window.TECHO_ROBOTICA || {})[k] || 5);
      const r = reparte(items, (x) => filas.filter((f) => f.act === x.destino), techo / 5);
      Object.keys(r).forEach((cod) => (r[cod].techo = techo));
      Object.keys(r).forEach((cod) => { if (!rob[cod] || r[cod].nota > rob[cod].nota) rob[cod] = Object.assign({ modo: nombre }, r[cod]); });
    });
    return { prog, rob };
  }
  function autoIndHTML(a, c, filas) {
    const ind = indicadoresAuto(a, c, filas), L = [];
    [["prog", "Programa"], ["rob", "Robótica"]].forEach(([k, nom]) => Object.keys(ind[k]).sort().forEach((cod) => L.push(`<tr><td>${nom}${ind[k][cod].modo ? " · " + esc(ind[k][cod].modo) : ""}</td><td><span class="cod-p">${esc(cod)}</span> ${esc(textoInd(c, cod, a))}</td><td>${ind[k][cod].hechas} de ${ind[k][cod].de}</td><td><b>${String(ind[k][cod].nota).replace(".", ",")}</b>${ind[k][cod].techo ? `<small> (máx. ${String(ind[k][cod].techo).replace(".", ",")})</small>` : ""}</td></tr>`)));
    return `<details class="p-rincon" open><summary style="color:#14225a">Indicadores de Programa y Robótica (automáticos)</summary>
      ${L.length ? `<p class="intro">Se calculan solos con su trabajo y van tal cual (sin redondear) a «Notas para el Excel»: mejor nota de cada pantalla o reto, sumadas y divididas entre todas las del indicador (las que no ha hecho cuentan 0). En Robótica vale la modalidad que mejor nota dé, y cada una tiene su nota máxima: Robot 2,5, SPIKE Essential 4 y SPIKE Prime 5. Si corriges la nota de una pantalla en «Notas y datos», vale la tuya.</p>
      <div class="tabla-scroll"><table class="p-tabla"><thead><tr><th>Rincón</th><th>Indicador</th><th>Hechas</th><th>Nota</th></tr></thead><tbody>${L.join("")}</tbody></table></div>` : `<p class="intro">Todavía no tiene pantallas ni retos hechos.</p>`}</details>`;
  }
  // PiniCraft (pantallas con su programa) y retos Scratch (terminado, ruta, billete de salida y enlace).
  function progExtraHTML(a, c, filas, deProg) {
    const grupos = {};
    catalogo(c, a).filter((x) => x.rincon === "prog" && x.nombreGrupo).forEach((x) => (grupos[x.grupo] = grupos[x.grupo] || { nombre: x.nombreGrupo, items: [] }).items.push(x));
    return Object.keys(grupos).map((k) => {
      const g = grupos[k];
      const tarjetas = g.items.map((x) => {
        if (!x.terminable) return tarjetaPrograma(x.titulo, deProg(x.ciudad), true);
        const rs = filas.filter((r) => r.act === x.destino.slice(0, 60));
        const fin = rs.filter((r) => /^Terminado/.test(r.prog)).pop(), bil = rs.filter((r) => /^Billete:/.test(r.prog)).pop();
        const t = fin ? { ruta: fin.prog.replace(/^Terminado ·\s*/, ""), fecha: fin.fecha } : (a.terminados || {})[x.destino.slice(0, 60)];
        const notas = x.inds.map((cod) => [cod, a.notas[columna(x.destino, cod)]]).filter((p) => p[1] !== undefined);
        const enl = bil ? (/· Proyecto: (\S+)/.exec(bil.prog) || [])[1] : "";
        return `<div class="p-trab ${t ? "si" : "sin"} p-trab-fija"><div class="p-trab-fila"><span class="p-trab-tit">${esc(x.titulo)}</span>
          <span class="p-trab-est">${t ? `✓ Terminado${t.ruta ? " · " + esc(t.ruta) : ""}${t.fecha ? " · " + fechaCorta(t.fecha) : ""}` : "Sin terminar"}</span>
          <span class="p-trab-dat">${notas.length ? notas.map((p) => `<span class="cod-p">${esc(p[0])}</span> ${p[1]}`).join(" · ") : "Sin notas tuyas todavía"}</span></div>
          ${bil ? `<p class="p-com-lista">🎟️ ${esc(bil.prog.replace(/^Billete:\s*/, "").replace(/ · Proyecto: \S+$/, ""))}${/^https?:\/\//.test(enl || "") ? ` · <a href="${esc(enl)}" target="_blank" rel="noopener">Abrir su proyecto ↗</a>` : ""}</p>` : ""}${pinicratchHTML(x, rs)}</div>`;
      }).join("");
      return `<h4 class="p-trab-grupo">${esc(g.nombre)}</h4><div class="p-trab-lista">${tarjetas}</div>`;
    }).join("");
  }
  // Entregas hechas desde Pinicratch (pinicratch/pinicratch-entregar.js): nota automática y botón para abrir el proyecto.
  function pinicratchHTML(x, rs) {
    const ent = rs.filter((r) => /^Entrega Pinicratch/.test(r.prog) && r.pers === "Pinicratch");
    if (!ent.length) return "";
    const b = ent.slice().sort((p, q) => (q.val || 0) - (p.val || 0) || String(q.fecha).localeCompare(String(p.fecha)))[0];
    const ult = ent[ent.length - 1], id = (/· Proyecto: (\S+)/.exec(ult.prog) || [])[1] || "";
    const reto = (/(?:Scratch|Pinicratch) ([BP]\d)/.exec(x.titulo) || [])[1] || "";
    const ruta = (/· Ruta ([^·]+)/.exec(b.prog) || [])[1] || "";
    return `<p class="p-com-lista">🐿️ Pinicratch: ${ent.length} ${ent.length === 1 ? "entrega" : "entregas"} · mejor nota automática <b>${b.val != null ? b.val : "–"}</b>/5${b.ind ? ` (ind. ${esc(b.ind)})` : ""}${ruta ? ` · ruta ${esc(ruta.trim())}` : ""} · última ${fechaCorta(ult.fecha)}${id ? ` <button type="button" class="btn sec p-pc-abrir" data-id="${esc(id)}" data-reto="${esc(reto)}" data-tit="${esc(x.titulo)}">▶ Abrir la última en Pinicratch</button>` : ""}</p>`;
  }
  // Abre en Pinicratch el proyecto guardado en el Drive del cole (accion «verProyecto» del script).
  async function abrirEnPinicratch(btn, a) {
    const w = window.open("about:blank", "_blank");
    btn.disabled = true; const antes = btn.textContent; btn.textContent = "Cargando…";
    try {
      const j = await llamar({ accion: "verProyecto", id: btn.dataset.id });
      if (!j || !j.ok || !j.b64) throw new Error((j && j.error) || "La hoja no ha devuelto el proyecto.");
      localStorage.setItem("pinicratch-abrir", JSON.stringify({ b64: j.b64, titulo: `${a.nombre} · ${btn.dataset.tit}` }));
      const url = `pinicratch/?abrir=profe${btn.dataset.reto ? "&reto=" + encodeURIComponent(btn.dataset.reto) : ""}`;
      if (w) w.location.href = url; else window.open(url, "_blank");
    } catch (e) {
      if (w) w.close();
      alert("No se ha podido abrir el proyecto: " + (e.message || e));
    } finally { btn.disabled = false; btn.textContent = antes; }
  }
  function trabajoHTML(a, c, filas) {
    const ac = esAC(a), R = window.Robotica || {}, ins = insignias(a, c, filas);
    // Programa: se busca por ciudad (la numeración de las pantallas cambió al pasar a 30).
    const niveles = (window.PROG_NIVELES || []).map((n, i) => ({ n, i })).filter(({ n }) => !ac || n.aventura === 0);
    const deProg = (ciudad) => filas.filter((r) => r.act.indexOf("Programación") === 0 && (r.reto === ciudad || r.act.replace(/^Programación · \d+\. /, "") === ciudad));
    const srvProg = (i) => !ac && enServidor(a, "programa", i);
    const supProg = niveles.filter(({ n, i }) => srvProg(i) || deProg(n.ciudad).filter(sinProfe).some((r) => (r.val || 0) >= 3 || (r.est || 0) >= 1)).length;
    const AV = window.AVENTURAS || [];
    const progHTML = AV.map((av, k) => {
      const L = niveles.filter(({ n }) => n.aventura === k);
      if (!L.length) return "";
      return `<h4 class="p-trab-grupo">${esc(av.nombre || "Aventura " + (k + 1))}</h4><div class="p-trab-lista">${L.map(({ n, i }) => tarjetaPrograma(`${i + 1}. ${n.ciudad}`, deProg(n.ciudad), true, srvProg(i))).join("")}</div>`;
    }).join("") + progExtraHTML(a, c, filas, deProg);
    // Robótica: por modalidad y reto.
    const modos = Object.keys(R.MODOS || {}).filter((k) => !ac || k === "robot" || k === "essential" || k === "prime"), retosDe = (k) => (ac && window.RETOS_ROB_AC) || (R.retosDe ? R.retosDe(k) : R.RETOS) || [];
    let supRob = 0, totRob = 0;
    const robHTML = modos.map((k) => {
      const nombre = R.MODOS[k].nombre;
      const retos = retosDe(k); totRob += retos.length;
      const tarjetas = retos.map((r, i) => {
        const rs = filas.filter((x) => x.act === `Robótica · ${nombre} · reto ${i + 1}`);
        const srv = !ac && enServidor(a, "robot-" + k, i);
        if (srv || rs.filter(sinProfe).some((x) => (x.val || 0) >= 3)) supRob++;
        return tarjetaPrograma(`Reto ${i + 1}. ${r.titulo}`, rs, false, srv);
      });
      return `<h4 class="p-trab-grupo">${esc(nombre)}</h4><div class="p-trab-lista">${tarjetas.join("")}</div>`;
    }).join("");
    // Crea: retos terminados (con su ruta) y las notas que les has puesto.
    const crea = catalogo(c, a).filter((x) => x.rincon === "crea");
    const creaHTML = crea.map((x) => {
      const fin = filas.filter((r) => r.act === x.destino.slice(0, 60) && /^Terminado/.test(r.prog)).pop();
      const t = fin ? { ruta: fin.prog.replace(/^Terminado ·\s*/, ""), fecha: fin.fecha } : (a.terminados || {})[x.destino.slice(0, 60)];
      const notas = x.inds.map((cod) => [cod, a.notas[columna(x.destino, cod)]]).filter((p) => p[1] !== undefined);
      const coms = x.inds.map((cod) => [cod, (a.comentarios || {})[columna(x.destino, cod)]]).filter((p) => p[1]);
      return `<div class="p-trab ${t ? "si" : "sin"} p-trab-fija"><div class="p-trab-fila"><span class="p-trab-tit">${esc(x.titulo)}</span>
        <span class="p-trab-est">${t ? `✓ Terminado${t.ruta && t.ruta !== "Todos" ? " · ruta " + esc(t.ruta) : ""}${t.fecha ? " · " + fechaCorta(t.fecha) : ""}` : "Sin terminar"}</span>
        <span class="p-trab-dat">${notas.length ? notas.map((p) => `<span class="cod-p">${esc(p[0])}</span> ${p[1]}`).join(" · ") : "Sin notas tuyas todavía"}</span></div>
        ${coms.length ? `<ul class="p-com-lista">${coms.map((p) => `<li><span class="cod-p">${esc(p[0])}</span> ${esc(p[1])}</li>`).join("")}</ul>` : ""}</div>`;
    }).join("");
    // Piensa: la llave enviada y la nota de cada indicador.
    const piensaHTML = (window.PIENSA || []).map((p) => {
      const rs = filas.filter((r) => r.act === `Piensa · ${p.titulo}`.slice(0, 60) && sinProfe(r));
      const ult = rs[rs.length - 1], llave = ult && /^Llave /.test(ult.prog) ? ult.prog.slice(6) : "";
      const porInd = {}; rs.forEach((r) => { if (r.ind) porInd[r.ind] = r.val; });
      return `<div class="p-trab ${ult ? "si" : "sin"} p-trab-fija"><div class="p-trab-fila"><span class="p-trab-tit">${esc(p.titulo)}</span>
        <span class="p-trab-est">${ult ? `✓ Llave enviada${llave ? " · " + esc(llave) : ""} · ${fechaCorta(ult.fecha)}` : "Sin llave"}</span>
        <span class="p-trab-dat">${Object.keys(porInd).map((k) => `<span class="cod-p">${esc(k)}</span> ${porInd[k]}`).join(" · ")}</span></div></div>`;
    }).join("");
    const nCrea = crea.filter((x) => !x.extra).filter((x) => (a.terminados || {})[x.destino.slice(0, 60)] || filas.some((r) => r.act === x.destino.slice(0, 60) && /^Terminado/.test(r.prog))).length;
    const nPiensa = (window.PIENSA || []).filter((p) => filas.some((r) => r.act === `Piensa · ${p.titulo}`.slice(0, 60) && sinProfe(r))).length;
    const totIns = Object.keys(ins).reduce((s, k) => s + ins[k].total, 0), ganIns = Object.keys(ins).reduce((s, k) => s + ins[k].ganadas, 0);
    const caja = (r, valor, sub) => `<div style="--rc:${r.color}"><b>${r.nombre}</b><span>${valor}</span><small>${sub}</small></div>`;
    const ri = (id) => RINC.find((r) => r.id === id), insTxt = (id) => ins[id] ? ` · 🏅 ${ins[id].ganadas}/${ins[id].total}` : "";
    return `<div class="p-resumen">
        ${caja(ri("crea"), `${nCrea}/${crea.filter((x) => !x.extra).length}`, "retos terminados" + insTxt("crea"))}
        ${caja(ri("prog"), `<span data-sup-prog="${supProg}">${supProg}/${niveles.length}</span>`, "pantallas superadas" + insTxt("prog"))}
        ${caja(ri("rob"), `${supRob}/${totRob}`, "retos superados" + insTxt("rob"))}
        ${caja(ri("piensa"), `${nPiensa}/${(window.PIENSA || []).length}`, "llaves enviadas" + insTxt("piensa"))}
      </div>
      <p class="intro">🏅 ${ganIns} de ${totIns} insignias, según las notas de la hoja (Programa: una por aventura y Robótica: una por modalidad, con todas sus pantallas o retos hechos y media de 2,5 o más; Crea: al terminar el reto y hacer su autoevaluación; Piensa: todos sus indicadores con nota y media de 2,5 o más). Pulsa una pantalla o un reto para ver su programa y todos sus envíos.
        <button type="button" class="btn sec" id="p-trab-recargar">Recargar su trabajo</button></p>
      ${!filas.length ? `<p class="estado">Todavía no hay nada suyo en la hoja.</p>` : ""}
      ${autoIndHTML(a, c, filas)}
      <details class="p-rincon" open><summary style="color:${ri("prog").color}">Programa</summary>${progHTML}</details>
      <details class="p-rincon"><summary style="color:${ri("rob").color}">Robótica</summary>${robHTML}</details>
      <details class="p-rincon"><summary style="color:${ri("crea").color}">Crea</summary><div class="p-trab-lista">${creaHTML}</div></details>
      <details class="p-rincon"><summary style="color:${ri("piensa").color}">Piensa</summary><div class="p-trab-lista">${piensaHTML}</div></details>`;
  }

  /* ---------- Avisos al alumno: lo que le falta por hacer y lo que tiene con 2 o menos ----------
     29-dic (pedido del profe): el aviso va POR TRIMESTRE y solo de los trimestres que ESE alumno ya ha empezado
     (tiene alguna nota, un reto terminado o una pantalla superada de ese trimestre). Así no se le avisa de lo del
     2.º trimestre mientras no haya empezado nada de él, ni de lo del 1.º si no lo empezó.
     Dentro de un trimestre empezado, una actividad cuenta como «mandada» si alguien del grupo ya la ha hecho, para no
     avisar de lo que todavía no se ha trabajado en clase. Programa: por aventura (si alguien la ha empezado, le falta
     lo que no tenga superado). Robótica: solo las modalidades que ÉL ha empezado (son independientes, vale la mejor). */
  function hechaPor(a, x) {
    if ((x.rincon === "crea" || x.terminable) && (a.terminados || {})[x.destino.slice(0, 60)]) return true;
    return indsAl(x, a).some((cod) => a.notas[columna(x.destino, cod)] !== undefined);
  }
  // Trimestre de cada actividad (SA1 = 1.º, SA2 = 2.º, SA3 = 3.º; Piensa por PIENSA_TRIMESTRE; retos expertos de Robótica = 2.º).
  function trimDe(x) {
    const S = window.SA || {}, n = (v) => (S.num ? S.num(v) : 0) || 0;
    if (x.rincon === "piensa") return (S.trimestrePiensa && S.trimestrePiensa(x.slug)) || 1;
    if (x.rincon === "crea") return n(x.titulo) || 1;
    if (x.rincon === "rob") return /2$/.test(String(x.grupo)) ? 2 : (S.saRobotica ? S.saRobotica(x.grupo, x.n - 1) : 1) || 1;
    if (x.grupo === "pinicratch5") return 3;
    if (x.sa) return n(x.sa) || 1;
    if (typeof x.grupo === "number") return +(((window.SA_DE || {}).programa || [])[x.grupo] || 1);
    return 1;
  }
  const ORD_T = { 1: "1.er trimestre", 2: "2.º trimestre", 3: "3.er trimestre" };
  function mandadas(lista) {
    const m = {};
    lista.forEach((b) => catalogo(cursoDe(b.clase), b).forEach((x) => { if (hechaPor(b, x)) m[x.destino] = 1; }));
    return m;
  }
  const corto = (t, n) => { t = String(t || ""); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : t; };
  function pendientes(a, m) {
    const c = cursoDe(a.clase), cat = catalogo(c, a), out = { crea: [], prog: [], rob: [], piensa: [], porT: {} };
    const nota = (x, cod) => a.notas[columna(x.destino, cod)];
    const empezada = (x) => hechaPor(a, x) || ((x.rincon === "prog" || x.rincon === "rob") && !x.terminable && superadaSrv(a, x));
    // Trimestres que el alumno ya ha empezado.
    const trims = {};
    cat.forEach((x) => { if (empezada(x)) trims[trimDe(x)] = 1; });
    const lista = (t, r) => { const T = out.porT[t] = out.porT[t] || { crea: [], prog: [], rob: [], piensa: [] }; return { push: (s) => { T[r].push(s); out[r].push(s); } }; };
    // Crea y Piensa: actividad a actividad.
    cat.filter((x) => (x.rincon === "crea" || x.rincon === "piensa" || x.terminable) && x.inds.length && trims[trimDe(x)]).forEach((x) => {
      const L = lista(trimDe(x), x.rincon);
      if (!hechaPor(a, x)) { if (m[x.destino] && !x.extra && !x.cerrado) L.push(x.rincon === "crea" || x.terminable ? `Termina el reto «${x.titulo}».` : `Haz la actividad «${x.titulo}» y envía tu llave.`); return; }
      const b = indsAl(x, a).filter((cod) => nota(x, cod) !== undefined && nota(x, cod) <= SUSP);
      if (b.length) L.push(`Mejora «${x.titulo}». Tienes 2 o menos en:\n${b.map((cod) => `   - ${cod} ${corto(textoInd(c, cod, a), 110)} (${String(nota(x, cod)).replace(".", ",")})`).join("\n")}`);
    });
    // Programa (por aventura) y Robótica (por modalidad), dentro de cada trimestre.
    [["prog", "pantalla", "pantallas"], ["rob", "reto", "retos"]].forEach(([rinc, uno, varios]) => {
      const por = {};
      cat.filter((x) => x.rincon === rinc && !x.terminable && trims[trimDe(x)]).forEach((x) => { const k = trimDe(x) + "|" + x.grupo; (por[k] = por[k] || []).push(x); });
      Object.keys(por).forEach((kk) => {
        const items = por[kk], t = +kk.split("|")[0], k = items[0].grupo;
        if (rinc === "rob" ? !items.some(empezada) : !items.some((x) => m[x.destino] || empezada(x))) return;   // modalidad que él no ha empezado / aventura que nadie ha empezado
        const sin = [], mal = [];
        items.forEach((x) => {
          const cod = x.inds[0]; if (!cod) return;
          if (superadaSrv(a, x)) return;   // el servidor la tiene superada aunque falte la nota
          const v = nota(x, cod);
          if (decimalProg(x, v)) return;
          if (v === undefined) sin.push(x); else if (v <= SUSP) mal.push(x);
        });
        if (!sin.length && !mal.length) return;
        const nom = rinc === "prog" ? `Aventura «${items[0].nombreGrupo || ((window.AVENTURAS || [])[k] || {}).nombre || "Aventura " + (+k + 1)}»` : `${(((window.Robotica || {}).MODOS || {})[k] || {}).nombre || k}`;
        const ver = (x) => rinc === "prog" ? x.titulo : `${x.n}. ${x.reto}`;
        const partes = [];
        if (mal.length) partes.push(`empezaste y no superaste ${mal.length === 1 ? (rinc === "prog" ? "la " : "el ") + uno : (rinc === "prog" ? "estas " : "estos ") + varios}: ${mal.map(ver).join(", ")}`);
        if (sin.length) partes.push(`te ${sin.length === 1 ? "falta 1 " + uno : "faltan " + sin.length + " " + varios}: ${sin.map(ver).join(", ")}`);
        lista(t, rinc).push(`${nom}: ${partes.join("; ")}.`);
      });
    });
    out.n = out.crea.length + out.prog.length + out.rob.length + out.piensa.length;
    return out;
  }
  function textoAviso(a, p) {
    const nom = a.nom || String(a.nombre || "").split(/\s+/)[0] || "";
    const tit = { crea: "🎨 CREA", prog: "💻 PROGRAMA", rob: "🤖 ROBÓTICA", piensa: "🧠 PIENSA" };
    // Un apartado por rincón y trimestre («💻 PROGRAMA · 1.er trimestre»): el script de la hoja sigue reconociendo
    // el apartado por su comienzo y lo rehace solo cuando el alumno lo termina.
    const bloques = [];
    Object.keys(p.porT).sort().forEach((t) => ["crea", "prog", "rob", "piensa"].forEach((r) => {
      const L = p.porT[t][r]; if (L.length) bloques.push(`${tit[r]} · ${ORD_T[t] || t + ".º trimestre"}\n${L.map((s) => "• " + s).join("\n")}`);
    }));
    return `Hola, ${nom}:\n\nEsto es lo que te queda pendiente en los Rincones TIC de Rumbo a Europa, de lo que ya has empezado en cada trimestre:\n\n` +
      bloques.join("\n\n") +
      `\n\n¡Ánimo! En cuanto lo hagas, tu profe lo verá en el panel.`;
  }
  const conTexto = (a, m) => { const p = pendientes(a, m); return { a, n: p.n, texto: p.n ? textoAviso(a, p) : "" }; };
  const ultimoAviso = (a) => ((datos && datos.avisos) || {})[String(a.usuario || "").toLowerCase()];
  function celdaAviso(a, i, m) {
    const n = a.usuario ? pendientes(a, m).n : 0, u = ultimoAviso(a);
    const fecha = u && !isNaN(new Date(u[0])) ? new Date(u[0]).toLocaleDateString("es-ES", { day: "numeric", month: "numeric" }) : "";
    return `<button type="button" class="p-avisar" data-i="${i}"${n ? "" : " disabled"} title="${!a.usuario ? "Sin usuario de Educacyl" : n ? `Avisar a ${esc(verNombre(a))} de lo que tiene pendiente` : "No tiene nada pendiente"}">📣${n ? ` <small>${n}</small>` : ""}</button>${fecha ? `<small>enviado ${fecha}${u[1] ? " · ✓ leído" : ""}</small>` : ""}`;
  }
  function dialogoAviso(lista) {
    lista = lista.filter((x) => x.a.usuario);
    let d = document.getElementById("p-aviso-dlg");
    if (!d) { d = document.createElement("dialog"); d.id = "p-aviso-dlg"; d.className = "p-aviso-dlg"; document.body.appendChild(d); }
    const uno = lista.length === 1, vacio = !lista.length || (uno && !lista[0].n);
    d.innerHTML = `<form method="dialog" class="p-aviso-f">
      <h2>📣 ${uno ? "Aviso para " + esc(verNombre(lista[0].a)) : `Aviso a ${lista.length} alumnos de ${esc(grupo)}`}</h2>
      ${vacio ? `<p class="intro">${uno ? "No tiene nada pendiente ni notas de 2 o menos en los trimestres que ya ha empezado." : "Nadie tiene nada pendiente."} Puedes escribirle igualmente:</p>` : uno ? `<p class="intro">Puedes cambiar el texto antes de enviarlo.</p>` : `<p class="intro">Cada alumno recibe solo lo suyo. Pulsa un nombre para ver su mensaje.</p>`}
      ${uno || vacio ? `<textarea id="p-aviso-txt" rows="14" maxlength="4000">${esc(uno ? lista[0].texto : "")}</textarea>`
        : `<div class="p-aviso-lista">${lista.map((x) => `<details><summary>${esc(verNombre(x.a))} · ${x.n} ${x.n === 1 ? "aviso" : "avisos"}</summary><pre>${esc(x.texto)}</pre></details>`).join("")}</div>`}
      <label class="p-ac"><input type="checkbox" id="p-aviso-correo" checked> Mandarlo también por correo a su cuenta de Educacyl (usuario@educa.jcyl.es)</label>
      <label class="p-ac"><input type="checkbox" id="p-aviso-familia" checked> Mandarlo también a su familia (los correos de tutores guardados)</label>
      <p class="intro">Además lo verá en la portada de los Rincones al entrar con su contraseña, hasta que pulse «Entendido».</p>
      <div class="enviar-fila"><button type="button" class="btn" id="p-aviso-ok"${lista.length ? "" : " disabled"}>Enviar</button><button type="submit" class="btn sec" id="p-aviso-cerrar">Cancelar</button><span class="estado" id="p-aviso-est" aria-live="polite"></span></div>
    </form>`;
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
    const est = d.querySelector("#p-aviso-est"), ok = d.querySelector("#p-aviso-ok");
    ok.onclick = async () => {
      const ta = d.querySelector("#p-aviso-txt");
      const avisos = lista.map((x) => ({ usuario: x.a.usuario, nombre: x.a.nombre, clase: x.a.clase, texto: ta ? ta.value.trim() : x.texto })).filter((x) => x.texto);
      if (!avisos.length) { est.textContent = "Escribe el mensaje."; est.dataset.tipo = "error"; return; }
      ok.disabled = true; est.textContent = "Enviando…"; est.dataset.tipo = "";
      const j = await llamar({ accion: "aviso", correo: d.querySelector("#p-aviso-correo").checked, familia: d.querySelector("#p-aviso-familia").checked, avisos }).catch(() => ({ ok: false, error: "No se ha podido conectar con la hoja." }));
      if (!j.ok) { ok.disabled = false; est.textContent = j.error || "No se ha podido enviar."; est.dataset.tipo = "error"; return; }
      const hoy = new Date().toISOString();
      datos.avisos = datos.avisos || {}; avisos.forEach((x) => { datos.avisos[String(x.usuario).toLowerCase()] = [hoy, ""]; });
      est.textContent = `✓ ${j.guardados === 1 ? "Aviso guardado" : j.guardados + " avisos guardados"}${j.correos ? ` · ${j.correos} ${j.correos === 1 ? "correo al alumno" : "correos al alumnado"}` : ""}${j.familias ? ` · ${j.familias} ${j.familias === 1 ? "correo a la familia" : "correos a familias"}` : ""}${j.sinFamilia && j.sinFamilia.length ? ` · sin correo de familia: ${j.sinFamilia.join("; ")}` : ""}${j.fallos && j.fallos.length ? ` · no se pudo mandar el correo a: ${j.fallos.join(", ")}` : ""}.`;
      est.dataset.tipo = j.fallos && j.fallos.length ? "error" : "ok";
      d.querySelector("#p-aviso-cerrar").textContent = "Cerrar";
      d.addEventListener("close", () => { if (alumnoSel) pintarAlumno(alumnoSel); else pintarGrupo(); }, { once: true });
    };
  }


  /* ---------- Enviar el código a las familias ---------- */
  const conCorreo = (l) => l.filter((x) => x.usuario && String(x.correo || "").trim());
  function barraCodigos(lista) {
    const n = conCorreo(lista).length, t = conCorreo(alumnos().filter((x) => GRUPOS.indexOf(G(x.clase)) >= 0)).length;
    return `<div class="p-codigos"><div><b>✉️ Acceso de las familias</b><p class="intro">Envía a cada familia un correo con las instrucciones y su código (vale 7 días). Solo a los alumnos con correo guardado.</p></div>
      <div class="enviar-fila"><button type="button" class="btn sec" id="p-cod-grupo"${n ? "" : " disabled"}>Enviar a ${grupo} (${n})</button>
      <button type="button" class="btn sec" id="p-cod-todos"${t ? "" : " disabled"}>Enviar a todos los grupos (${t})</button>
      <span class="estado" id="p-cod-est" aria-live="polite"></span></div></div>`;
  }
  async function mandarCodigos(lista, btn, quien, est) {
    est = est || $("#p-cod-est");
    const l = conCorreo(lista);
    if (!l.length) { est.textContent = "Ningún alumno tiene correo de familia."; est.dataset.tipo = "error"; return; }
    if (!confirm(`¿Enviar el correo con el código a ${quien}?\n\nSe enviará a ${l.length} ${l.length === 1 ? "alumno" : "alumnos"} con correo guardado. Cada código vale 7 días y anula el anterior.`)) return;
    btn.disabled = true; est.textContent = "Enviando… (puede tardar un poco)"; est.dataset.tipo = "";
    const j = await llamar({ accion: "enviarCodigos", usuarios: l.map((x) => x.usuario) }).catch(() => ({ ok: false, error: "No se ha podido conectar con la hoja." }));
    btn.disabled = false;
    if (!j.ok) { est.textContent = j.error || "No se ha podido enviar."; est.dataset.tipo = "error"; return; }
    est.textContent = `✓ Enviados ${j.enviados} ${j.enviados === 1 ? "correo" : "correos"}${j.fallos && j.fallos.length ? ` · no se pudo enviar a: ${j.fallos.join(", ")}` : ""}.`;
    est.dataset.tipo = j.fallos && j.fallos.length ? "error" : "ok";
  }

  async function darDeBaja(a, btn, est) {
      if (!confirm(`¿Dar de baja a ${verNombre(a)} (${a.clase})?\n\nSe borrarán de la hoja de Google sus datos, sus notas, su autoevaluación y su historial. No se puede deshacer.`)) return;
      btn.disabled = true; if (est) { est.textContent = "Borrando…"; est.dataset.tipo = ""; }
      const j = await llamar({ accion: "borrar", usuario: a.usuario, nombre: a.nombre, clase: a.clase }).catch(() => ({ ok: false, error: "No se ha podido conectar con la hoja." }));
      if (!j.ok) { if (est) { est.textContent = j.error; est.dataset.tipo = "error"; } else alert(j.error); btn.disabled = false; return; }
      extra = extra.filter((x) => !(igual(x.nombre, a.nombre) && igual(x.clase, a.clase)));
      const d = await llamar({ accion: "datos" }).catch(() => null);
      if (d && d.ok) datos = d;
      pintarGrupo();
  }

  // Abre a mano un reto de Crea a un alumno (sin esperar a que termine el anterior ni a su autoevaluación).
  async function abrirReto(btn) {
    const a = alumnoSel, caja = btn.closest(".reto-r"), x = catalogo(cursoDe(a.clase), a)[+caja.dataset.k], est = $(".estado", caja);
    btn.disabled = true; est.textContent = "Abriendo…"; est.dataset.tipo = "";
    const ok = await window.Valoraciones.enviar({ clave: claveGuardada(), nombre: a.nombre, usuario: a.usuario, clase: a.clase, destino: x.destino, ciudad: x.ciudad, personaje: "Profe", programa: "Desbloqueo del profe" });
    if (!ok) { btn.disabled = false; est.textContent = "No se ha podido abrir. Revisa la conexión y vuelve a pulsar."; est.dataset.tipo = "error"; return; }
    (a.abiertos = a.abiertos || {})[x.destino.slice(0, 60)] = new Date().toISOString();
    btn.outerHTML = `<span class="p-hecho">🔓 Abierto por ti</span>`;
    est.textContent = "✓ Reto abierto. El alumno lo verá al entrar en Crea."; est.dataset.tipo = "ok";
  }
  // 8-dic: quita la nota del profe de ese alumno, actividad e indicador (en la hoja queda la del alumno, si la tiene).
  function borrarNota(a, x, cod) {
    return window.Valoraciones.enviar({ accion: "borrarNota", clave: claveGuardada(), nombre: a.nombre, usuario: a.usuario, clase: a.clase, destino: x.destino, ciudad: x.ciudad, indicador: cod });
  }
  function claveGuardada() { try { return sessionStorage.getItem(CLAVE_SES) || ""; } catch (e) { return ""; } }
  async function enviarProfe(caja, todas) {
    const a = alumnoSel, x = catalogo(cursoDe(a.clase), a)[+caja.dataset.k], est = $(".estado", caja), filas = [];
    const quitar = [];
    caja.querySelectorAll(".chips").forEach((g, i) => {
      const b = g.querySelector('[aria-checked="true"]');
      // 8-dic: el número que estaba marcado se ha pulsado otra vez → se quita esa nota.
      if (!b) { if (!todas && g.dataset.quitar === "1") { g.dataset.quitar = ""; quitar.push({ col: g.dataset.col, cod: indsAl(x, a)[i] }); } return; }
      const nota = +b.dataset.n, cod = indsAl(x, a)[i];
      if (!todas && a.notas[g.dataset.col] === nota) return;   // sin cambios
      filas.push({ col: g.dataset.col, nota, d: { clave: claveGuardada(), nombre: a.nombre, usuario: a.usuario, clase: a.clase, destino: x.destino, ciudad: x.ciudad, personaje: "Profe", programa: "Nota del profe", indicador: cod, valoracion: nota } });
    });
    if (quitar.length) {
      est.textContent = "Quitando la nota…"; est.dataset.tipo = "";
      let okQ = true;
      for (const q of quitar) { const r = await borrarNota(a, x, q.cod); okQ = okQ && r; if (r) { delete a.notas[q.col]; (cambios[idDe(a)] = cambios[idDe(a)] || {})[q.col] = undefined; } }
      est.textContent = okQ ? "✓ Nota quitada · " + new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) : "No se ha podido quitar la nota. Revisa la conexión y vuelve a pulsar el número.";
      est.dataset.tipo = okQ ? "ok" : "error";
      if (!filas.length) return;
    }
    if (!filas.length) { if (todas) { est.textContent = "Elige al menos una nota."; est.dataset.tipo = "error"; } return; }
    const btn = $(".enviar-p", caja); btn.disabled = true; est.textContent = "Enviando…"; est.dataset.tipo = "";
    const ok = await window.Valoraciones.enviarVarias(filas.map((f) => f.d));
    btn.disabled = false;
    if (ok) filas.forEach((f) => { a.notas[f.col] = f.nota; (cambios[idDe(a)] = cambios[idDe(a)] || {})[f.col] = f.nota; });
    est.textContent = ok ? `✓ Guardada${filas.length > 1 ? "s " + filas.length + " notas" : ""} en la hoja · ${new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}` : "No se ha podido guardar. Revisa la conexión y pulsa «Volver a enviar».";
    est.dataset.tipo = ok ? "ok" : "error";
    if (!ok && alumnoSel !== a) avisoNoGuardado(`⚠️ No se ha podido guardar una nota de ${verNombre(a)} (${x.titulo}). Vuelve a ese alumno y pulsa «Volver a enviar».`);
  }
  // Si el profe ya ha pasado a otro alumno cuando falla un guardado, se avisa arriba de la ficha que está viendo.
  function avisoNoGuardado(t) {
    const nav = raiz && raiz.querySelector(".p-nav-al"); if (!nav) return;
    const p = document.createElement("p"); p.className = "estado"; p.dataset.tipo = "error"; p.setAttribute("role", "alert"); p.textContent = t;
    nav.parentNode.insertBefore(p, nav);
  }

  function pintar(r) {
    raiz = r;
    if (!r.dataset.profe) {
      r.dataset.profe = "1";
      r.addEventListener("click", (e) => {
        if (location.hash !== "#profe") return;
        const chip = e.target.closest(".chips button");
        // 8-dic: pulsar otra vez el número marcado lo desmarca y quita la nota.
        const desmarca = chip && chip.getAttribute("aria-checked") === "true";
        if (chip) chip.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(!desmarca && b === chip)));
        if (chip && chip.closest(".t-chips")) { guardarCelda(chip.parentElement); return; }
        if (chip) { if (desmarca) chip.parentElement.dataset.quitar = "1"; const caja = chip.closest(".reto-r"); if (caja && alumnoSel) enviarProfe(caja); return; }
        const g = e.target.closest(".p-grupo"); if (g) { grupo = g.dataset.g; if (enTabla) pintarTabla(); else pintarGrupo(); return; }
        if (e.target.closest("#p-recargar")) { let k = ""; try { k = sessionStorage.getItem(CLAVE_SES) || ""; } catch (x) {} datos = null; pintarClave(); cargar(k); return; }
        if (e.target.closest("#p-vista") && window.VistaAlumno) { window.VistaAlumno.elegir(grupo); return; }
        if (e.target.closest("#p-textos") && window.Textos) { window.Textos.activar(true); location.hash = ""; return; }
        if (e.target.closest("#p-salir")) { try { sessionStorage.removeItem(CLAVE_SES); } catch (x) {} datos = null; cambios = {}; pintarClave(); return; }
        const ab = e.target.closest(".p-abrir"); if (ab && alumnoSel) { abrirReto(ab); return; }
        const env = e.target.closest(".enviar-p"); if (env) enviarProfe(env.closest(".reto-r"), true);
      }, true);
    }
    if (!datos) pintarClave();
    else if (alumnoSel) pintarAlumno(alumnoSel);
    else if (enTabla) pintarTabla();
    else pintarGrupo();
  }
  return { pintar, catalogo, notasDe, normCol, resumen, columna, RINC, textoInd, mediasInd };
})();
