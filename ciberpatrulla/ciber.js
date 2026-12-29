/*
  CIBERPATRULLA PINI · MOTOR DEL JUEGO (por paradas de Piensa, 29-dic)
  -------------------------------------------------------------------
  El contenido está en datos.js y misiones-extra.js. Aquí: pantallas, corrección y notas por indicador.
  · ?parada=<slug> abre solo la parte de esa parada (Contraseñas, Bandeja, Detectives, Escudo, Redes).
    Sin parámetro: selector de paradas (vista previa del profe). ?ac=1: vista previa de la versión con dibujos.
  · Adaptación curricular (sesión con «adaptado» o ?ac=1): un nivel «Con dibujos», con voz automática, botones grandes, sin techo.
  · Alumno y curso: los de Rumbo a Europa (localStorage «rumbo-a-europa-v1»); si no hay, se pide el curso.
  · Progreso: localStorage «rumbo-ciber-v1» (por alumno) → res[curso][parada][nivel][misión]. Vale el mejor intento de cada misión.
  · Nota del indicador en un nivel = aciertos ÷ preguntas de ese indicador en las misiones del nivel × techo (solo
    indicadores de misiones hechas; dentro de ellos, las misiones no hechas cuentan 0). Nota final = el mejor nivel.
  · Hoja: destino «Piensa · Ciberpatrulla · SA<trimestre> <parada>» (CIBER_DESTINO): cada parada va a su trimestre.
*/
(function () {
  "use strict";
  const CFG = window.CIBER_CONFIG, GUIAS = window.CIBER_GUIAS, INFO = window.CIBER_NIVEL_INFO;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
  const poner = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const barajar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const coma = (n) => (Math.round(n * 100) / 100).toString().replace(".", ",");
  const Q = new URLSearchParams(location.search);

  const CLAVE = "rumbo-ciber-v1";
  const sesion = leer("rumbo-sesion-alumno", null);
  const AC = !!(sesion && sesion.adaptado) || Q.get("ac") === "1";
  if (AC) document.body.classList.add("cp-ac");
  let P = window.CIBER_PARADA(Q.get("parada") || "");   // parada actual
  let NIV = [];                                          // niveles de la parada: { id, nombre, titulo, color, estaciones }

  const alumno = () => (leer("rumbo-a-europa-v1", {}).alumno || {});
  const quien = () => { const a = alumno(); return a.usuario || a.nombre || "invitado"; };
  function datos() { const t = leer(CLAVE, {}); t[quien()] = t[quien()] || { res: {} }; return t; }
  function perfil() { return migrar(datos()[quien()]); }
  function guardarPerfil(p) { const t = datos(); t[quien()] = p; poner(CLAVE, t); }
  function curso() {
    if (AC) return "5";                    // la versión con dibujos es la de 5.º
    const a = alumno();
    if (a.clase) return /6/.test(String(a.clase)) ? "6" : "5";
    return perfil().curso || "";
  }
  // Lo jugado con la versión de un solo juego (res[curso][nivel][estación]) pasa a su parada.
  const VIEJAS = { clave: "contrasenas", buzon: "bandeja", web: "detectives", bulos: "detectives", datos: "redes", patio: "redes" };
  function migrar(p) {
    Object.keys(p.res || {}).forEach((cu) => {
      const r = p.res[cu];
      ["facil", "medio", "dificil"].forEach((n) => {
        if (!r[n]) return;
        Object.keys(r[n]).forEach((e) => {
          const s = VIEJAS[e]; if (!s) return;
          r[s] = r[s] || {}; r[s][n] = r[s][n] || {};
          if (!r[s][n][e]) r[s][n][e] = r[n][e];
        });
        delete r[n];
      });
    });
    if (p.enviado && !p.enviadoPor) { p.enviadoViejo = p.enviado; delete p.enviado; }
    return p;
  }

  function prepararParada() {
    NIV = AC ? [Object.assign({ id: "ac" }, INFO.ac, { estaciones: P.ac })]
      : ["facil", "medio", "dificil"].map((id) => Object.assign({ id }, INFO[id], { estaciones: P.niveles[id] }));
  }

  /* ---------- Unidades que puntúan (una por pregunta, ficha, regla, paso o ajuste) ---------- */
  const cod = (o, est) => (curso() === "6" ? (o.i6 || est.i6 || P.i6) : (o.i5 || est.i5 || P.i5));
  function unidades(niv, est, it) {
    const c = cod(it, est), n = (k) => Array.from({ length: k }, () => c);
    switch (it.t) {
      case "clasifica": return it.fichas.map((f) => cod(Object.assign({}, it, f), est));
      case "mensaje": return it.trampa && conPistas(niv) ? n(2) : n(1);
      case "ordena": return n(it.pasos.length);
      case "clave": return n(reglasDe(it).length);
      case "perfil": return n(it.ajustes.length);
      default: return n(1);
    }
  }
  const conPistas = (niv) => niv.id === "medio" || niv.id === "dificil";
  function totales(niv, est) {        // { cod: nº de unidades }
    const t = {};
    est.items.forEach((it) => unidades(niv, est, it).forEach((c) => (t[c] = (t[c] || 0) + 1)));
    return t;
  }
  const resultado = (niv, est) => ((((perfil().res[curso()] || {})[P.slug] || {})[niv.id] || {})[est.id]) || null;

  // Nota sobre 5 (sin techo) de cada indicador en un nivel.
  function notasNivel(niv) {
    const tot = {}, ok = {};
    niv.estaciones.forEach((est) => {
      const t = totales(niv, est), r = resultado(niv, est);
      Object.keys(t).forEach((c) => { tot[c] = (tot[c] || 0) + t[c]; ok[c] = (ok[c] || 0) + Math.min(t[c], (r && r.ok[c]) || 0); });
    });
    const out = {}; Object.keys(tot).forEach((c) => (out[c] = 5 * ok[c] / tot[c]));
    return out;
  }
  const hechas = (niv) => niv.estaciones.filter((e) => resultado(niv, e)).length;
  function mediaNivel(niv) { const n = notasNivel(niv), v = Object.values(n); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; }
  function abierto(i) {
    if (!CFG.NIVELES_EN_ORDEN || i === 0) return true;
    const ant = NIV[i - 1];
    return hechas(ant) === ant.estaciones.length && mediaNivel(ant) >= CFG.MEDIA_MINIMA && abierto(i - 1);
  }
  // Nota final de cada indicador de la parada (mejor nivel con su techo).
  function notas() {
    const out = {}, det = {};
    NIV.forEach((niv) => {
      if (!hechas(niv)) return;
      const n = notasNivel(niv), techo = CFG.TECHO[niv.id], vistos = {};
      niv.estaciones.forEach((e) => { if (resultado(niv, e)) Object.keys(totales(niv, e)).forEach((c) => (vistos[c] = 1)); });
      Object.keys(n).filter((c) => vistos[c]).forEach((c) => {
        const v = n[c] * techo / 5;
        det[c] = det[c] || {}; det[c][niv.id] = v;
        if (out[c] == null || v > out[c]) out[c] = v;
      });
    });
    return { notas: out, detalle: det };
  }

  /* ---------- Voz ---------- */
  const sinEmojis = (t) => String(t || "").replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu, "").replace(/\s+/g, " ").trim();
  function hablar(t) {
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(sinEmojis(t)); u.lang = "es-ES"; u.rate = AC ? 0.85 : 0.95; speechSynthesis.speak(u); } catch (e) {}
  }
  // Con adaptación, se lee sola la pregunta (y sus opciones).
  function leerAuto(txt, ops) {
    if (!AC) return;
    const t = sinEmojis(txt) + (ops && ops.length ? ". " + ops.map(sinEmojis).join(". ¿O... ") : "");
    setTimeout(() => hablar(t), 150);
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-voz]"); if (b) { e.stopPropagation(); hablar(b.dataset.voz); } }, true);

  /* ---------- Pantallas ---------- */
  const VISTAS = ["paradas", "curso", "niveles", "ruta", "estacion", "informe"];
  function ver(v) { VISTAS.forEach((x) => ($("#v-" + x).hidden = x !== v)); document.body.classList.toggle("cp-compacta", !["niveles", "curso", "paradas"].includes(v)); window.scrollTo(0, 0); }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ir]"); if (b) { e.preventDefault(); if (b.dataset.ir === "niveles") pintarNiveles(); }
  });

  function cabecera() {
    $("#cp-equipo").innerHTML = Object.values(GUIAS).map((g) =>
      `<div class="cp-miembro"><img src="${esc(g.foto)}" alt=""><b>${esc(g.nombre)}</b>${esc(g.rol)}</div>`).join("");
    const a = alumno(), c = curso();
    $("#cp-alumno").innerHTML = (a.nombre ? "👤 " + esc(a.nombre) + " · " : "") + (c ? c + ".º" : "") + (AC ? " · con dibujos" : "") +
      (!a.clase && c && !AC ? ' · <button class="cp-atras" style="display:inline;color:#ffcc00;margin:0" id="cambiar-curso">cambiar curso</button>' : "");
    const cc = $("#cambiar-curso"); if (cc) cc.onclick = () => ver("curso");
    if (!P) {
      $(".cp-eti").textContent = "Rincón Piensa · Ciberseguridad";
      const v = $(".cp-volver"); v.href = "../index.html"; v.textContent = "← Rumbo a Europa";
    } else {
      $(".cp-eti").textContent = `Piensa · ${P.titulo} · ${P.trimestre}.º trimestre`;
      $("#cp-sub").textContent = AC ? "Juega con Pini y sus amigos. Escucha 🔊 y pulsa los dibujos." : `${P.intro} Tres niveles con cinco misiones cada uno.`;
      const v = $(".cp-volver"); v.href = `../piensa/${AC ? "facil.html?p=" + P.slug : P.slug + ".html"}`; v.textContent = `← ${P.titulo}`;
    }
  }

  function pintarParadas() {
    P = null; cabecera();
    $("#cp-paradas").innerHTML = window.CIBER_PARADAS.map((p) => {
      const n = AC ? p.ac.length : 15;
      return `<button class="cp-estacion" data-parada="${esc(p.slug)}"><img src="../img/pini.png" alt="">
        <div><small>${p.trimestre}.º trimestre</small><b>${esc(p.titulo)}</b><small>${n} misiones${AC ? " con dibujos" : " · fácil, medio y difícil"}</small></div></button>`;
    }).join("");
    ver("paradas");
  }
  $("#cp-paradas").addEventListener("click", (e) => {
    const b = e.target.closest("[data-parada]"); if (!b) return;
    P = window.CIBER_PARADA(b.dataset.parada); prepararParada(); $("#btn-paradas").hidden = false; pintarNiveles();
  });
  $("#btn-paradas").onclick = pintarParadas;

  function pintarNiveles() {
    if (!P) return pintarParadas();
    cabecera();
    if (!curso()) { ver("curso"); return; }
    $("#niv-tit").textContent = AC ? `${P.titulo}: misiones con dibujos` : `${P.titulo}: tres niveles`;
    const n0 = NIV[0].estaciones.length;
    $("#cp-intro-niveles").textContent = AC ? "Pulsa el nivel y elige una misión. Escucha con 🔊."
      : CFG.NIVELES_EN_ORDEN ? `Empieza por el fácil. El siguiente se abre al conseguir los ${n0} sellos con ${coma(CFG.MEDIA_MINIMA)} de media o más.`
      : "Elige el nivel que quieras.";
    $("#cp-niveles").innerHTML = NIV.map((niv, i) => {
      const ab = abierto(i), h = hechas(niv), tot = niv.estaciones.length;
      const sellos = niv.estaciones.map((e) => `<i class="${resultado(niv, e) ? "si" : ""}"></i>`).join("");
      const media = h ? coma(mediaNivel(niv) * CFG.TECHO[niv.id] / 5) : "–";
      return `<button class="cp-nivel ${ab ? "" : "cerrado"}" style="--c:${niv.color}" data-nivel="${i}" ${ab ? "" : 'aria-disabled="true"'}>
        <div class="banda"><b>${ab ? "" : "🔒 "}${esc(niv.nombre)}</b>${esc(niv.titulo)}</div>
        <div class="cuerpo">
          ${AC ? "" : `<span class="techo">Nota hasta ${coma(CFG.TECHO[niv.id])}</span>`}
          <span class="ciudades">${niv.estaciones.map((e) => esc(e.ciudad)).join(" → ")}</span>
          <div class="cp-sellos">${sellos}</div>
          <span><b>${h}/${tot}</b> sellos${AC ? "" : ` · nota media: <b>${media}</b>`}</span>
        </div></button>`;
    }).join("");
    ver("niveles");
    if (AC && NIV.length === 1) leerAuto(`${P.titulo}. Pulsa el nivel para empezar.`);
  }
  $("#cp-niveles").addEventListener("click", (e) => {
    const b = e.target.closest("[data-nivel]"); if (!b) return;
    const i = +b.dataset.nivel;
    if (!abierto(i)) { alerta(b, `Para abrir este nivel, consigue los ${NIV[i - 1].estaciones.length} sellos del nivel anterior con ${coma(CFG.MEDIA_MINIMA)} de media o más.`); return; }
    pintarRuta(i);
  });
  function alerta(el, txt) {
    let a = el.querySelector(".cp-aviso");
    if (!a) { a = document.createElement("div"); a.className = "cp-aviso"; el.querySelector(".cuerpo").appendChild(a); }
    a.textContent = txt;
  }
  document.querySelectorAll("[data-curso]").forEach((b) => (b.onclick = () => { const p = perfil(); p.curso = b.dataset.curso; guardarPerfil(p); pintarNiveles(); }));
  $("#btn-informe").onclick = pintarInforme;

  let nivelActual = 0;
  function pintarRuta(i) {
    nivelActual = i; const niv = NIV[i];
    $("#v-ruta").style.setProperty("--c", niv.color);
    $("#ruta-eti").textContent = AC ? P.titulo : `${P.titulo} · nivel ${niv.nombre} · nota hasta ${coma(CFG.TECHO[niv.id])}`;
    $("#ruta-tit").textContent = niv.titulo;
    $("#ruta-intro").textContent = AC ? "Elige una misión." : "Cinco misiones por Europa. Puedes hacerlas en el orden que quieras y repetirlas para mejorar.";
    $("#cp-ruta").innerHTML = niv.estaciones.map((e, k) => `<li class="${resultado(niv, e) ? "si" : ""}"><span>${resultado(niv, e) ? "✓" : k + 1}</span>${esc(e.ciudad)}</li>`).join("");
    $("#cp-estaciones").innerHTML = niv.estaciones.map((e, k) => {
      const g = GUIAS[e.guia] || GUIAS.pini, r = resultado(niv, e);
      const tot = Object.values(totales(niv, e)).reduce((a, b) => a + b, 0);
      return `<button class="cp-estacion" data-est="${k}"><img src="${esc(g.foto)}" alt="">
        <div><small>${k + 1} · ${esc(e.ciudad)}</small><b>${esc(e.nombre)}</b><small>con ${esc(g.nombre)}${r ? ` · ${r.aciertos}/${tot} aciertos` : ""}</small></div>
        ${r ? '<span class="cp-sello">Sellado</span>' : ""}</button>`;
    }).join("");
    ver("ruta");
  }
  $("#cp-estaciones").addEventListener("click", (e) => { const b = e.target.closest("[data-est]"); if (b) empezar(nivelActual, +b.dataset.est); });
  $("#est-atras").onclick = () => pintarRuta(nivelActual);

  /* ---------- Misión ---------- */
  let J = null;   // partida en curso
  function empezar(i, k) {
    const niv = NIV[i], est = niv.estaciones[k], g = GUIAS[est.guia] || GUIAS.pini;
    J = { niv, est, k, paso: 0, ok: {}, aciertos: 0, total: 0 };
    $("#est-foto").src = g.foto; $("#est-foto").alt = g.nombre;
    $("#est-eti").textContent = `${AC ? "" : niv.nombre + " · "}${est.ciudad} · con ${g.nombre}`;
    $("#est-tit").textContent = est.nombre;
    $("#est-bocadillo").innerHTML = `${esc(est.intro)} <button class="cp-voz" title="Escuchar" data-voz="${esc(est.intro)}">🔊</button>`;
    ver("estacion"); pregunta();
    if (AC) { const t = est.intro; setTimeout(() => hablar(t), 100); }
  }
  function apuntar(c, bien) { J.total++; if (bien) { J.aciertos++; J.ok[c] = (J.ok[c] || 0) + 1; } }
  function barra() { $("#est-barra").style.width = (100 * J.paso / J.est.items.length) + "%"; }
  const preg = (txt, extra) => `<p class="cp-preg"><button class="cp-voz" title="Escuchar" data-voz="${esc(extra || txt)}">🔊</button><span>${esc(txt)}</span></p>`;
  function feedback(zona, bien, exp, extra) {
    const d = document.createElement("div");
    d.className = "cp-fb " + (bien === true ? "bien" : bien === false ? "mal" : "");
    d.innerHTML = (bien === true ? "✅ ¡Bien! " : bien === false ? "❌ ¡Uy! " : "") + esc(exp || "") + (extra || "");
    zona.appendChild(d);
    const acc = document.createElement("div"); acc.className = "cp-acc";
    acc.innerHTML = `<button class="btn">${J.paso + 1 < J.est.items.length ? "Siguiente →" : "Terminar la misión"}</button>`;
    acc.querySelector("button").onclick = () => { J.paso++; pregunta(); };
    zona.appendChild(acc); acc.querySelector("button").focus();
    if (AC) hablar((bien === true ? "¡Bien! " : bien === false ? "¡Uy! " : "") + (exp || ""));
  }
  function pregunta() {
    barra();
    const it = J.est.items[J.paso], z = $("#cp-zona");
    if (!it) return final();
    const c = cod(it, J.est);
    z.innerHTML = "";
    ({ elige, clasifica, mensaje, web, ordena, clave, perfil: perfilItem })[it.t](it, z, c);
  }

  function elige(it, z, c) {
    const orden = barajar(it.ops.map((_, i) => i));
    z.innerHTML = preg(it.txt) + `<div class="cp-ops">${orden.map((i) => `<button class="cp-op" data-i="${i}">${esc(it.ops[i])}</button>`).join("")}</div>`;
    leerAuto(it.txt, orden.map((i) => it.ops[i]));
    z.querySelectorAll(".cp-op").forEach((b) => (b.onclick = () => {
      const i = +b.dataset.i, bien = i === it.ok;
      z.querySelectorAll(".cp-op").forEach((x) => { x.disabled = true; if (+x.dataset.i === it.ok) x.classList.add("bien"); });
      if (!bien) b.classList.add("mal");
      apuntar(c, bien); feedback(z, bien, it.exp);
    }));
  }

  function clasifica(it, z) {
    const fichas = barajar(it.fichas.map((f, i) => Object.assign({ i }, f))), elec = {};
    z.innerHTML = preg(it.txt) + fichas.map((f) => `<div class="cp-ficha" data-f="${f.i}">${AC ? `<button class="cp-voz" title="Escuchar" data-voz="${esc(f.x)}">🔊</button>` : ""}<span>${esc(f.x)}</span>
      <div class="cajas">${it.cajas.map((cj, k) => `<button data-c="${k}">${esc(cj)}</button>`).join("")}</div></div>`).join("") +
      `<div class="cp-acc"><button class="btn" disabled>Comprobar</button></div>`;
    const comp = z.querySelector(".cp-acc .btn");
    leerAuto(it.txt);
    z.querySelectorAll(".cp-ficha").forEach((fd) => fd.querySelectorAll(".cajas button").forEach((b) => (b.onclick = () => {
      elec[fd.dataset.f] = +b.dataset.c;
      fd.querySelectorAll(".cajas button").forEach((x) => x.classList.toggle("on", x === b));
      comp.disabled = Object.keys(elec).length < it.fichas.length;
    })));
    comp.onclick = () => {
      let n = 0;
      it.fichas.forEach((f, i) => {
        const bien = elec[i] === f.c, fd = z.querySelector(`[data-f="${i}"]`);
        fd.classList.add(bien ? "bien" : "mal"); fd.querySelectorAll(".cajas button").forEach((x) => (x.disabled = true));
        if (!bien) fd.querySelector("span").insertAdjacentHTML("beforeend", ` <small>→ ${esc(it.cajas[f.c])}</small>`);
        apuntar(cod(Object.assign({}, it, f), J.est), bien); if (bien) n++;
      });
      comp.parentNode.remove();
      feedback(z, n === it.fichas.length, `${n} de ${it.fichas.length} bien. ${it.exp || ""}`);
    };
  }

  function mensaje(it, z, c) {
    const conPistas = J.niv.id === "medio" || J.niv.id === "dificil";
    const cab = it.tipo === "correo"
      ? `<div class="cab">De: <b>${esc(it.de)}</b><br>Asunto: <strong>${esc(it.asunto)}</strong></div>`
      : `<div class="cab">${it.tipo === "sms" ? "💬 SMS de" : "🗨️ Chat con"} <b>${esc(it.de)}</b></div>`;
    z.innerHTML = preg(conPistas ? "¿Es un mensaje fiable o una trampa? Si es trampa, después marca sus pistas." : "¿Es un mensaje fiable o una trampa?") +
      `<div class="cp-msg ${it.tipo}">${cab}<div class="txt">${esc(it.cuerpo)}</div>${it.adjunto ? `<span class="adj">📎 ${esc(it.adjunto)}</span>` : ""}</div>
      <div class="cp-dos"><button class="cp-op" data-v="0">${AC ? "👍 Lo abro" : "✅ Es fiable"}</button><button class="cp-op" data-v="1">${AC ? "🚫 Es una trampa" : "⚠️ Es una trampa"}</button></div>`;
    leerAuto(`Te escribe ${it.de}. Dice: ${it.cuerpo}. ¿Lo abres, o es una trampa?`);
    z.querySelectorAll(".cp-dos .cp-op").forEach((b) => (b.onclick = () => {
      const dice = b.dataset.v === "1", bien = dice === !!it.trampa;
      z.querySelectorAll(".cp-dos .cp-op").forEach((x) => (x.disabled = true));
      b.classList.add(bien ? "bien" : "mal");
      apuntar(c, bien);
      if (it.trampa && conPistas && bien) return pistas(it, z, c);
      if (it.trampa && conPistas) apuntar(c, false);      // la de pistas se pierde también
      feedback(z, bien, it.exp, it.trampa && (it.pistas || []).length ? `<br><small>Pistas: ${it.pistas.map((p) => esc(window.CIBER_PISTAS[p])).join(" · ")}</small>` : "");
    }));
  }
  function pistas(it, z, c) {
    const sel = new Set(), d = document.createElement("div");
    d.innerHTML = `<p class="cp-preg" style="margin-top:16px">🔍 ¡Bien visto! ¿Qué pistas lo delatan? Marca todas las que veas.</p>
      <div class="cp-pistas">${Object.entries(window.CIBER_PISTAS).map(([k, t]) => `<button data-p="${k}">${esc(t)}</button>`).join("")}</div>
      <div class="cp-acc"><button class="btn" disabled>Comprobar pistas</button></div>`;
    z.appendChild(d);
    const comp = d.querySelector(".cp-acc .btn");
    d.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => {
      sel.has(b.dataset.p) ? sel.delete(b.dataset.p) : sel.add(b.dataset.p);
      b.classList.toggle("on"); comp.disabled = !sel.size;
    }));
    comp.onclick = () => {
      const buenas = new Set(it.pistas), mal = [...sel].filter((p) => !buenas.has(p)).length;
      const bien = !mal && sel.size >= Math.min(2, buenas.size);
      d.querySelectorAll("[data-p]").forEach((b) => { b.disabled = true; b.classList.remove("on"); if (buenas.has(b.dataset.p)) b.classList.add("bien"); else if (sel.has(b.dataset.p)) b.classList.add("mal"); });
      comp.parentNode.remove(); apuntar(c, bien);
      feedback(z, bien, (bien ? "" : "Las pistas buenas son las verdes. ") + it.exp);
    };
  }

  function web(it, z, c) {
    z.innerHTML = preg("Mira la barra de direcciones. ¿Entras en esta web o sales?") +
      `<div class="cp-nav"><div class="barra"><span class="puntos"><i></i><i></i><i></i></span>
        <span class="url">${it.candado ? "🔒" : "⚠️ No es seguro ·"} ${esc(it.url)}</span></div>
        <div class="pag"><b>${esc(it.titulo)}</b>${esc(it.texto)}</div></div>
      <div class="cp-dos"><button class="cp-op" data-v="1">${AC ? "👍 Entro" : "👍 Es fiable, entro"}</button><button class="cp-op" data-v="0">${AC ? "🚪 Salgo" : "🚪 Es una trampa, salgo"}</button></div>`;
    leerAuto(`La web dice: ${it.titulo}. ${it.candado ? "Tiene candado." : "No tiene candado."} ¿Entras o sales?`);
    z.querySelectorAll(".cp-dos .cp-op").forEach((b) => (b.onclick = () => {
      const bien = (b.dataset.v === "1") === !!it.entrar;
      z.querySelectorAll(".cp-dos .cp-op").forEach((x) => (x.disabled = true));
      b.classList.add(bien ? "bien" : "mal"); apuntar(c, bien); feedback(z, bien, it.exp);
    }));
  }

  function ordena(it, z, c) {
    const todos = barajar(it.pasos.concat(it.trampas || [])), sec = [];
    z.innerHTML = preg(it.txt) + `<div class="cp-orden"><div><h3>Pasos (pulsa para añadir)</h3><div id="o-sueltos"></div></div>
      <div><h3>Lo que haría (${it.pasos.length} pasos)</h3><ol id="o-sec"></ol></div></div>
      <div class="cp-acc"><button class="btn" disabled>Comprobar</button></div>`;
    const comp = z.querySelector(".cp-acc .btn");
    function pinta() {
      $("#o-sueltos", z).innerHTML = todos.filter((p) => !sec.includes(p)).map((p) => `<button class="paso" data-p="${esc(p)}">${esc(p)}</button>`).join("");
      $("#o-sec", z).innerHTML = sec.map((p) => `<li><button class="paso" data-q="${esc(p)}">${esc(p)}</button></li>`).join("");
      $("#o-sueltos", z).querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { if (sec.length < it.pasos.length) { sec.push(b.dataset.p); pinta(); } }));
      $("#o-sec", z).querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => { sec.splice(sec.indexOf(b.dataset.q), 1); pinta(); }));
      comp.disabled = sec.length !== it.pasos.length;
    }
    pinta();
    comp.onclick = () => {
      // Cuenta cada paso bueno elegido; si rompe una regla «antes», el paso que va tarde no cuenta.
      const pos = (k) => sec.indexOf(it.pasos[k]), tarde = new Set();
      (it.antes || []).forEach(([a, b]) => { if (pos(a) >= 0 && pos(b) >= 0 && pos(a) > pos(b)) tarde.add(b); });
      let n = 0;
      it.pasos.forEach((p, k) => { const bien = pos(k) >= 0 && !tarde.has(k); apuntar(c, bien); if (bien) n++; });
      $("#o-sec", z).querySelectorAll("button").forEach((b, i) => {
        const k = it.pasos.indexOf(sec[i]); b.classList.add(k >= 0 && !tarde.has(k) ? "bien" : "mal"); b.disabled = true;
        if (k < 0) b.insertAdjacentHTML("beforeend", " <small>← esto NO se hace</small>");
        else if (tarde.has(k)) b.insertAdjacentHTML("beforeend", " <small>← va demasiado tarde</small>");
      });
      $("#o-sueltos", z).querySelectorAll("button").forEach((b) => (b.disabled = true));
      comp.parentNode.remove();
      // Si hay reglas de orden, las explica it.exp (datos.js).
      feedback(z, n === it.pasos.length, `${n} de ${it.pasos.length} pasos bien. Pasos buenos: ${it.pasos.join(" · ")}.` +
        ((it.antes || []).length ? "" : " Pueden ir en cualquier orden.") + ` ${it.exp || ""}`);
    };
  }

  // Contraseña: reglas que se comprueban (cada una es un acierto).
  function reglasDe(it) {
    const r = it.reglas, out = [["min", `Tiene ${r.min} caracteres o más`]];
    if (r.palabras) out.push(["palabras", `Tiene ${r.palabras} palabras o más`]);
    if (r.may) out.push(["may", "Tiene alguna mayúscula"]);
    if (r.num) out.push(["num", "Tiene algún número"]);
    if (r.sim) out.push(["sim", "Tiene algún símbolo"]);
    out.push(["pers", "No lleva datos personales ni claves fáciles"]);
    return out;
  }
  function clave(it, z, c) {
    const F = window.CIBER_FICHAS_CLAVE, arm = [];    // {tipo, x, v, may}
    const texto = () => arm.map((p) => p.tipo === "pal" && p.may ? p.v.charAt(0).toUpperCase() + p.v.slice(1) : p.v).join("");
    z.innerHTML = preg(it.txt) + `<div class="cp-clave-vista" id="k-vista"></div><div class="cp-fuerza"><div id="k-fuerza"></div></div>
      <small id="k-largo"></small><div class="cp-armada" id="k-arm"></div>
      <div class="cp-paleta">
        <h3>Palabras</h3><div>${F.palabras.map((p) => `<button data-t="pal" data-v="${esc(p)}">${esc(p)}</button>`).join("")}</div>
        <h3>Números</h3><div>${F.numeros.map((p) => `<button data-t="num" data-v="${esc(p)}">${esc(p)}</button>`).join("")}</div>
        <h3>Símbolos</h3><div>${F.simbolos.map((p) => `<button data-t="sim" data-v="${esc(p)}">${esc(p)}</button>`).join("")}</div>
        <h3>Otras fichas</h3><div>${F.trampas.map((p, i) => `<button data-t="tra" data-i="${i}">${esc(p.x)}</button>`).join("")}</div>
      </div><div class="cp-acc"><button class="btn" disabled>Comprobar mi contraseña</button></div>`;
    const comp = z.querySelector(".cp-acc .btn");
    function pinta() {
      const t = texto();
      $("#k-vista", z).textContent = t || "Pulsa las fichas para construirla…";
      $("#k-largo", z).textContent = `${t.length} caracteres`;
      let f = Math.min(t.length, 20) * 3;
      if (/[A-ZÁÉÍÓÚÑ]/.test(t)) f += 10; if (/\d/.test(t)) f += 10; if (/[^\wáéíóúñ]/i.test(t)) f += 10;
      if (arm.some((p) => p.tipo === "tra")) f = Math.min(f, 20);
      f = Math.min(100, f);
      const fz = $("#k-fuerza", z); fz.style.width = f + "%"; fz.style.background = f < 40 ? "#c8102e" : f < 70 ? "#e07a1f" : "#2f8f5b";
      $("#k-arm", z).innerHTML = arm.map((p, i) => `<span>${esc(p.tipo === "tra" ? p.x : p.v)}${p.tipo === "pal" ? ` <button data-may="${i}" title="Mayúscula">Aa</button>` : ""} <button data-q="${i}" title="Quitar">✕</button></span>`).join("");
      $("#k-arm", z).querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => { arm.splice(+b.dataset.q, 1); pinta(); }));
      $("#k-arm", z).querySelectorAll("[data-may]").forEach((b) => (b.onclick = () => { const p = arm[+b.dataset.may]; p.may = !p.may; pinta(); }));
      comp.disabled = !arm.length;
    }
    z.querySelectorAll(".cp-paleta button").forEach((b) => (b.onclick = () => {
      if (arm.length >= 10) return;
      if (b.dataset.t === "tra") { const p = F.trampas[+b.dataset.i]; arm.push({ tipo: "tra", x: p.x, v: p.v }); }
      else arm.push({ tipo: b.dataset.t, v: b.dataset.v, may: false });
      pinta();
    }));
    pinta();
    comp.onclick = () => {
      const t = texto(), r = it.reglas, nPal = arm.filter((p) => p.tipo === "pal").length;
      const cumple = {
        min: t.length >= r.min, palabras: nPal >= (r.palabras || 0), may: arm.some((p) => p.tipo === "pal" && p.may),
        num: arm.some((p) => p.tipo === "num"), sim: arm.some((p) => p.tipo === "sim"),
        pers: !arm.some((p) => p.tipo === "tra")
      };
      const lista = reglasDe(it); let n = 0;
      lista.forEach(([k]) => { apuntar(c, cumple[k]); if (cumple[k]) n++; });
      z.querySelectorAll("button").forEach((b) => (b.disabled = true));
      comp.parentNode.remove();
      z.insertAdjacentHTML("beforeend", `<ul class="cp-reglas">${lista.map(([k, t]) => `<li class="${cumple[k] ? "bien" : "mal"}">${esc(t)}</li>`).join("")}</ul>`);
      feedback(z, n === lista.length, n === lista.length ? "Contraseña de la Ciberpatrulla. Recuerda: no se la digas a nadie y guárdala en un sitio seguro."
        : `${n} de ${lista.length} reglas cumplidas. Tu nombre, tu cumpleaños, tu calle o «123456» son lo primero que prueba un tramposo.`);
    };
  }

  function perfilItem(it, z, c) {
    const est = it.ajustes.map((a, i) => (i % 2 ? a.on : !a.on));   // la mitad empieza mal, como los perfiles recién creados
    z.innerHTML = preg(it.txt) + `<div class="cp-perfil">${it.ajustes.map((a, i) => `<div class="cp-aj" data-a="${i}"><span>${esc(a.x)}</span>
      <button aria-pressed="${est[i]}" aria-label="${esc(a.x)}"></button></div>`).join("")}</div>
      <div class="cp-acc"><button class="btn">Guardar el perfil</button></div>`;
    z.querySelectorAll(".cp-aj button").forEach((b) => (b.onclick = () => {
      const i = +b.closest(".cp-aj").dataset.a; est[i] = !est[i]; b.setAttribute("aria-pressed", est[i]);
    }));
    const comp = z.querySelector(".cp-acc .btn");
    comp.onclick = () => {
      let n = 0;
      it.ajustes.forEach((a, i) => {
        const bien = est[i] === a.on, d = z.querySelector(`[data-a="${i}"]`);
        d.classList.add(bien ? "bien" : "mal"); d.querySelector("button").disabled = true;
        if (!bien) d.querySelector("span").insertAdjacentHTML("beforeend", ` <small>→ ${a.on ? "activado" : "desactivado"}</small>`);
        apuntar(c, bien); if (bien) n++;
      });
      comp.parentNode.remove();
      feedback(z, n === it.ajustes.length, `${n} de ${it.ajustes.length} ajustes bien. ${it.exp || ""}`);
    };
  }


  function final() {
    barra();
    const { niv, est } = J, p = perfil(), cu = curso();
    p.res[cu] = p.res[cu] || {}; p.res[cu][P.slug] = p.res[cu][P.slug] || {}; p.res[cu][P.slug][niv.id] = p.res[cu][P.slug][niv.id] || {};
    const R = p.res[cu][P.slug][niv.id], antes = R[est.id];
    const mejor = !antes || J.aciertos > antes.aciertos;
    if (mejor) R[est.id] = { ok: J.ok, aciertos: J.aciertos, total: J.total, fecha: new Date().toISOString() };
    guardarPerfil(p);
    const nota = J.aciertos / J.total * CFG.TECHO[niv.id];
    const sig = niv.estaciones[J.k + 1];
    const estrellas = AC ? "⭐".repeat(Math.max(1, Math.round(3 * J.aciertos / J.total))) : "";
    $("#cp-zona").innerHTML = `<div class="cp-final">
      <div class="sello-grande">${esc(est.ciudad)}<small>Ciberpatrulla · ${esc(niv.nombre)}</small></div>
      ${AC ? `<p class="cp-estrellas">${estrellas}</p><p style="font-size:24px"><b>${J.aciertos} de ${J.total}</b> ✅</p>`
        : `<p style="font-size:20px"><b>${J.aciertos} de ${J.total}</b> aciertos · nota de esta misión: <b>${coma(nota)}</b> (máximo ${coma(CFG.TECHO[niv.id])})</p>`}
      <p>${mejor ? (antes ? "¡Has mejorado tu marca!" : "¡Sello conseguido!") : `Tu mejor marca sigue siendo ${antes.aciertos} de ${antes.total}.`}
      ${J.aciertos < J.total ? " Puedes repetir la misión para mejorar." : ""}</p>
      <div class="cp-acc" style="justify-content:center">
        <button class="btn sec" id="f-rep">↺ Repetir</button>
        <button class="btn sec" id="f-ruta">${AC ? "🗺️ Misiones" : "Volver a la ruta"}</button>
        ${sig ? `<button class="btn" id="f-sig">Siguiente: ${esc(sig.ciudad)} →</button>` : `<button class="btn" id="f-inf">Ver mis notas</button>`}
      </div></div>`;
    $("#f-rep").onclick = () => empezar(nivelActual, J.k);
    $("#f-ruta").onclick = () => pintarRuta(nivelActual);
    if (sig) $("#f-sig").onclick = () => empezar(nivelActual, J.k + 1); else $("#f-inf").onclick = pintarInforme;
    hablar(AC ? `¡Muy bien! ${J.aciertos} de ${J.total}.` : `${J.aciertos} de ${J.total} aciertos.`);
    enviar(true);
  }

  /* ---------- Informe y envío ---------- */
  function textosInd() {
    const cu = curso() + "º";
    if (AC) return ((window.INDICADORES_AC || {})["5º"]) || {};
    return (window.INDICADORES || {})[cu] || {};
  }
  function pintarInforme() {
    cabecera();
    const IND = textosInd(), { notas: N, detalle: D } = notas();
    const cods = window.CIBER_INDICADORES(curso(), P.slug, AC);
    const celda = (c, n) => `<td class="n">${D[c] && D[c][n] != null ? coma(D[c][n]) : "–"}</td>`;
    $("#inf-tit").textContent = `Mis notas · ${P.titulo}`;
    $("#inf-intro").textContent = AC ? "Cada indicador se calcula con tus aciertos, sobre 5." :
      "Cada indicador se calcula con tus aciertos. El nivel fácil llega hasta 2,5; el medio, hasta 4; el difícil, hasta 5. Vale tu mejor nivel.";
    $("#cp-tabla").innerHTML = (AC ? `<tr><th>Indicador</th><th>Qué se evalúa</th><th>Nota</th></tr>`
      : `<tr><th>Indicador</th><th>Qué se evalúa</th><th>Fácil<br>(hasta 2,5)</th><th>Medio<br>(hasta 4)</th><th>Difícil<br>(hasta 5)</th><th>Nota</th></tr>`) +
      cods.map((c) => `<tr><td class="n">${esc(c)}</td><td>${esc((IND[c] || "").replace(/^[^:]*:\s*/, ""))}</td>${AC ? "" : celda(c, "facil") + celda(c, "medio") + celda(c, "dificil")}<td class="n fin">${N[c] != null ? coma(N[c]) : "–"}</td></tr>`).join("");
    $("#cp-envio").innerHTML = CFG.ENVIO ? `<button class="btn" id="btn-enviar">📤 Enviar mis notas a mi profe</button><span id="env-est"></span>` : "";
    const be = $("#btn-enviar"); if (be) be.onclick = () => enviar(false);
    ver("informe");
  }

  // Igual que piensa-envio.js: una fila por indicador en la pestaña Resultados de la hoja del profe.
  let enviando = false;
  async function enviar(solo) {
    if (!CFG.ENVIO || enviando || !P) return;
    const R = window.REGISTRO || {}, a = alumno(), s = leer("rumbo-sesion-alumno", null), est = $("#env-est");
    const msg = (t) => { if (est) est.textContent = " " + t; };
    if (!R.url || !a.clase) { if (!solo) msg("Entra primero en Rumbo a Europa con tus datos."); return; }
    if (AC && !(s && s.adaptado)) { if (!solo) msg("Vista previa: no se envía."); return; }
    const requiere = (() => { try { return localStorage.getItem("rumbo-sesion-requiere") !== "no"; } catch (e) { return true; } })();
    if (requiere && !(s && s.token)) { if (!solo) msg("Entra en Rumbo a Europa con tu contraseña y vuelve aquí."); return; }
    const { notas: N, detalle: D } = notas(), p = perfil();
    p.enviadoPor = p.enviadoPor || {};
    const prev = p.enviadoPor[P.slug] = p.enviadoPor[P.slug] || {};
    const cambios = Object.keys(N).filter((c) => Math.round(N[c] * 100) !== Math.round((prev[c] == null ? -1 : prev[c]) * 100));
    if (!cambios.length) { if (!solo) msg("Ya estaban enviadas."); return; }
    enviando = true; msg("Enviando…");
    const ses = s ? { token: s.token, usuario: s.usuario, nombre: s.nombre, clase: s.clase } : {};
    let ok = true;
    for (const c of cambios) {
      const mejor = Object.keys(D[c]).reduce((x, y) => (D[c][y] > D[c][x] ? y : x));
      const fila = Object.assign({ fecha: new Date().toISOString(), nombre: a.nombre || "", usuario: a.usuario || "", clase: a.clase || "",
        destino: window.CIBER_DESTINO(P), ciudad: "Ciberpatrulla · " + (NIV.find((n) => n.id === mejor) || {}).nombre, estrellas: "", bloques: "", intentos: "",
        personaje: "Piensa", programa: "Ciberpatrulla", indicador: c, valoracion: Math.round(N[c] * 100) / 100 }, ses);
      try {
        const r = await fetch(R.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(fila) });
        let t = String(await r.text() || "").trim(); if (t.charAt(0) === "{") { try { t = JSON.parse(t).ok ? "ok" : "no"; } catch (e) {} }
        if (t === "ok") prev[c] = N[c]; else ok = false;
      } catch (e) { ok = false; }
    }
    guardarPerfil(p); enviando = false;
    // Apuntado en este ordenador para «Mis notas» de Rumbo a Europa (js/rincones.js, clave ciber-<curso>-<parada>|<indicador>).
    const v = leer("rumbo-valoraciones-v1", {});
    Object.keys(prev).forEach((c) => { v[`ciber-${curso()}-${P.slug}|${c}`] = { nota: Math.round(prev[c] * 100) / 100, codigo: c, pantalla: "Piensa", actividad: `Ciberpatrulla · ${P.titulo}`, intentos: 0, fecha: new Date().toISOString() }; });
    poner("rumbo-valoraciones-v1", v);
    msg(ok ? "✓ Notas enviadas a tu profe." : "No se han podido enviar todas. Inténtalo más tarde.");
  }

  window.CiberPatrulla = { notas: () => (P ? notas().notas : {}), detalle: () => (P ? notas().detalle : {}), parada: () => P && P.slug };
  if (P) { prepararParada(); pintarNiveles(); } else pintarParadas();
})();
