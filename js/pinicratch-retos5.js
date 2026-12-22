/*
  RETOS PINICRATCH DE 5.º (3.er trimestre · Programa)
  ----------------------------------------------------
  Cuatro retos sencillos en Pinicratch (pinicratch/, editor de bloques con Pini), del estilo de los retos Scratch de 6.º
  (js/scratch-retos.js) pero más fáciles: animar las letras del nombre de un país, Pini saluda en otro idioma, letras en fiesta
  con bucles y una postal animada de Europa.
  - ★ CERRADOS hasta el 3.er trimestre: interruptor window.PINICRATCH_5_ABIERTO en js/sa-abiertas.js (false → cerrado).
  - Se ven en #programa (apartado propio «3.er trimestre») y cada reto en #programa-pinicratch-P1…P4.
  - Cada reto se abre al terminar el anterior y hacer su autoevaluación (window.Autoeval).
  - En Pinicratch (pinicratch/?reto=P1…) hay «🔍 Comprobar» y «📤 Entregar a la profe»: la corrección automática
    está en pinicratch/pinicratch-rubricas.js (P1–P4) y pone la nota del indicador del reto (cuenta la mejor entrega).
  - Filas a la hoja: «Programación · Pinicratch P1 · Un nombre de país cobra vida» con Programa «Terminado · Ruta sencilla»
    y otra con el billete de salida (igual que los retos Scratch de 6.º). No hace falta tocar el Apps Script.
  Indicadores (5.º, js/indicadores.js): 3.2.4 = eventos para que los personajes reaccionen; 3.2.2 = bucles.
*/
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const V = () => window.Valoraciones;
  const HASH = /^#programa-pinicratch-(P[1-4])$/;
  const LOCAL = "rumbo-pinicratch5-v1";

  const RETOS = [
    {
      id: "P1", titulo: "Un nombre de país cobra vida", ico: "🔤",
      mision: "Elige un país de Europa, escribe su nombre con las letras de Pinicratch y haz que cada letra haga algo cuando la pulses.",
      antes: ["Abre Pinicratch (botón de abajo).", "Borra a Pini (clic derecho → borrar) o déjalo para que te acompañe.", "Elige un país de Europa con un nombre corto (Italia, Francia, Grecia, Malta…) y añade una a una sus letras: Elige un objeto → Letras.", "Colócalas en fila en el escenario."],
      rutas: [["Sencilla", "Al hacer clic en cada letra, cambia de color."], ["Intermedia", "Además, la letra gira o se hace más grande."], ["Avanzada", "Además, la letra suena cuando la pulsas."]],
      compruebo: ["Al menos 3 letras reaccionan al hacer clic.", "Pruebo cada letra y arreglo la que no funciona."],
      ind: [["3.2.4", "Uso el bloque «al hacer clic en este objeto» para que cada letra reaccione."]],
      billete: "¿Qué país has elegido y qué bloque amarillo hace que una letra reaccione cuando la pulsas?"
    },
    {
      id: "P2", titulo: "Pini saluda en otro idioma", ico: "👋",
      mision: "Pini llega a un país de Europa y saluda a todo el mundo en el idioma de allí.",
      antes: ["Abre Pinicratch: Pini ya está en el escenario.", "Elige un fondo (botón de abajo a la derecha) que recuerde a un país: una ciudad, una playa, un castillo…", "Piensa cómo se dice «hola» en ese país: Bonjour, Ciao, Hallo, Olá, Hello…"],
      rutas: [["Sencilla", "Al hacer clic en la bandera verde, Pini dice «hola» en el idioma del país."], ["Intermedia", "Además, Pini se mueve con las flechas del teclado."], ["Avanzada", "Además, Pini cambia de disfraz al moverse."]],
      compruebo: ["He elegido un fondo para el país.", "Pini saluda al pulsar la bandera verde."],
      ind: [["3.2.4", "Uso eventos (bandera verde y teclas) para que Pini salude y se mueva."]],
      billete: "¿Qué pasa en tu proyecto cuando pulsas la bandera verde?"
    },
    {
      id: "P3", titulo: "Letras en fiesta", ico: "🎉",
      mision: "Las letras del nombre de tu país se van de fiesta: bailan una y otra vez sin que tengas que copiar los bloques.",
      antes: ["Abre tu proyecto del reto P1 (Archivo → Cargar desde tu ordenador) o escribe otra vez el nombre de un país con las Letras.", "Busca en Control (naranja) los bloques «repetir» y «por siempre».", "Recuerda: lo que metes dentro de «repetir» se hace varias veces."],
      rutas: [["Sencilla", "Al pulsar la bandera verde, una letra da vueltas: gira dentro de un «repetir»."], ["Intermedia", "Además, al menos 2 letras cambian de color «por siempre»."], ["Avanzada", "Además, al pulsar la tecla espacio las letras saltan: suben y bajan dentro de un «repetir»."]],
      compruebo: ["Uso «repetir» en lugar de copiar el mismo bloque muchas veces.", "Pulso la bandera verde y lo pruebo todo."],
      ind: [["3.2.2", "Uso bucles («repetir» y «por siempre») en lugar de repetir bloques."]],
      billete: "¿Para qué sirve el bloque «repetir»?"
    },
    {
      id: "P4", titulo: "Postal animada de Europa", ico: "💌",
      mision: "Haz una postal animada de un país de Europa: un personaje cuenta cosas del país y se pasea por la postal.",
      antes: ["Elige un fondo del país (o de un paisaje parecido).", "Elige un personaje: Pini u otro de la biblioteca.", "Piensa 2 cosas que quieras contar del país (su capital, una comida, un monumento…)."],
      rutas: [["Sencilla", "Al pulsar la bandera verde, el personaje cuenta 2 cosas del país."], ["Intermedia", "Además, el personaje se desliza de un lugar a otro de la postal."], ["Avanzada", "Además, suena un sonido y la postal cambia a otro fondo."]],
      compruebo: ["Lo que cuenta el personaje es verdad y está bien escrito.", "Pruebo la postal desde el principio con la bandera verde."],
      ind: [["3.2.4", "Programo con eventos lo que pasa en la postal: hablar, deslizarse, sonar y cambiar de fondo."]],
      billete: "¿Qué has contado del país en tu postal?"
    }
  ];
  window.RETOS_PINICRATCH5 = RETOS;

  const alumno = () => (V() ? V().alumno() : { nombre: "", usuario: "", clase: "" });
  const curso = () => (V() ? V().curso() : "5º");
  const esQuinto = () => curso() === "5º" && !window.ADAPTADO;
  const destino = (r) => `Programación · Pinicratch ${r.id} · ${r.titulo}`.slice(0, 60);
  const actividad = (r) => `Pinicratch ${r.id} · ${r.titulo}`;
  const codigos = (r) => r.ind.map((x) => x[0]);
  const etapa = (r) => ({ etapa: "prog-pinicratch-" + r.id, titulo: `Programa · Pinicratch ${r.id} · ${r.titulo}`, rincon: `Programa · Pinicratch ${r.id}`, codigos: codigos(r) });
  const quien = () => { const a = alumno(); return (a.usuario || a.nombre || "anonimo").toLowerCase(); };
  function leerLocal() { try { return JSON.parse(localStorage.getItem(LOCAL) || "{}") || {}; } catch (e) { return {}; } }
  const mio = () => leerLocal()[quien()] || {};
  function guardarMio(id, datos, nube) {
    const o = leerLocal(), u = quien(); o[u] = o[u] || {}; o[u][id] = Object.assign({}, o[u][id] || {}, datos, nube ? {} : { t: Date.now() });
    try { localStorage.setItem(LOCAL, JSON.stringify(o)); } catch (e) {}
    // También en la hoja, para recuperarlo en otro ordenador (js/fichas-nube.js).
    if (!nube && window.FichaNube) { const { ruta, ok, billete, enlace, fin, t } = o[u][id]; window.FichaNube.guardar("ficha-pinicratch-" + id, { ruta, ok, billete, enlace, fin, t }); }
  }
  // Trae de la hoja la ficha guardada en otro ordenador, si es más reciente que la de aquí.
  async function traerFicha(r) {
    if (!window.FichaNube) return;
    const n = await window.FichaNube.leer("ficha-pinicratch-" + r.id);
    if (n && (n.t || 0) > ((mio()[r.id] || {}).t || 0)) guardarMio(r.id, n, true);
  }
  const hoja = {};   // retos terminados según la hoja
  const terminado = (r) => !!((mio()[r.id] || {}).fin || hoja[r.id]);
  const trimAbierto = () => !!window.PINICRATCH_5_ABIERTO;   // js/sa-abiertas.js
  const abierto = (k) => !!window.VISTA_TODO || trimAbierto() && (k === 0 || terminado(RETOS[k]) || terminado(RETOS[k - 1]));
  const AVISO = "🔒 Los retos de Pinicratch son del 3.er trimestre: tu profe los abrirá más adelante.";

  // «Mis notas», Excel e insignias: un apartado por reto con su indicador.
  if (V() && V().añadirActividades) V().añadirActividades("prog", () => esQuinto() ? [].concat(...RETOS.map((r) => codigos(r).map((cod) => ({
    clave: `pcr5-${r.id}-${cod}`, pantalla: "Programación", actividad: actividad(r), destino: destino(r), ciudad: r.titulo, tipo: "fijo", ref: cod
  })))) : []);
  // Panel del profe (js/profe.js, catalogo) y familias: los retos como actividades de Programa de 5.º que se terminan.
  const extraAnterior = window.PROG_EXTRA;
  window.PROG_EXTRA = function (c, a) {
    const L = extraAnterior ? extraAnterior(c, a) || [] : [];
    if (c !== "5º" || (a && a.adaptado === true)) return L;
    RETOS.forEach((r) => L.push({ rincon: "prog", titulo: `Pinicratch ${r.id} · ${r.titulo}`, destino: destino(r), ciudad: r.titulo, inds: codigos(r), grupo: "pinicratch5", nombreGrupo: "Retos Pinicratch", terminable: true, cerrado: !trimAbierto() }));
    return L;
  };

  let ultima = 0;
  async function recuperarHoja(forzar) {
    const R = window.REGISTRO || {}, s = window.Acceso && window.Acceso.sesion ? window.Acceso.sesion() : null;
    if (!R.url || !s || !s.token) return;
    if (!forzar && Date.now() - ultima < 30000) return;
    ultima = Date.now();
    try {
      const resp = await fetch(R.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ accion: "alumnoResultados", usuario: s.usuario, token: s.token }) });
      const j = JSON.parse(await resp.text());
      if (!j || !j.ok) return;
      (j.hechos || []).forEach((h) => { const r = RETOS.find((x) => destino(x) === String(h[0])); if (r) hoja[r.id] = String(h[1] || "").replace(/^Terminado ·\s*/, "") || true; });
      const notas = window.Profe && window.Profe.notasDe ? window.Profe.notasDe(j.cab || [], j.fila || [], curso()) : {};
      RETOS.forEach((r) => codigos(r).forEach((cod) => {
        const col = destino(r) + " · Ind. " + cod;
        if (Number.isFinite(notas[col]) && V()) V().registrar(`pcr5-${r.id}-${cod}`, { nota: notas[col], codigo: cod, pantalla: "Programación", actividad: actividad(r) }, true);
      }));
    } catch (e) { /* sin conexión */ }
  }

  /* ---------- Apartado «3.er trimestre» en #programa ---------- */
  function seccion() {
    let s = $("#pcr5-seccion");
    if (s) return s;
    const ref = $("#pc-seccion") || ($("#lista-destinos") && $("#lista-destinos").closest("section"));
    if (!ref) return null;
    s = document.createElement("section");
    s.className = "seccion pc-seccion"; s.id = "pcr5-seccion";
    s.innerHTML = `<div class="envoltura"><span class="etiqueta">3.er trimestre</span><h2>Retos Pinicratch</h2><p class="intro">Cuatro retos para programar en <b>Pinicratch</b>, el editor de bloques con Pini: animar las letras del nombre de un país, saludar en otro idioma, hacer una fiesta con bucles y una postal animada. Cada reto tiene ruta sencilla, intermedia y avanzada.</p><div id="pcr5-lista"></div></div>`;
    ref.parentNode.insertBefore(s, ref.nextSibling);
    return s;
  }
  function pintarLista() {
    const s = seccion(); if (!s) return;
    s.hidden = !esQuinto();
    if (!esQuinto()) return;
    const L = $("#pcr5-lista", s);
    L.innerHTML = `<div class="aventura sc-aventura"><div class="aventura-cab"><span class="etiqueta">Pinicratch</span><h3>Mis primeros proyectos</h3><p>${trimAbierto() ? "Haz cada reto en Pinicratch: con «🔍 Comprobar» ves lo que te falta y con «📤 Entregar a la profe» se guarda tu proyecto. Las rutas se suman: para la intermedia, haz antes la sencilla; para la avanzada, la intermedia." : esc(AVISO)}</p><span class="aventura-cuenta">${RETOS.filter(terminado).length} / ${RETOS.length}</span></div>
      <div class="destinos sc-retos">${RETOS.map((r, k) => {
        const ok = abierto(k), fin = terminado(r), ruta = (mio()[r.id] || {}).ruta || (typeof hoja[r.id] === "string" ? hoja[r.id] : "");
        return `<button class="destino sc-reto" data-id="${r.id}" ${ok ? "" : "disabled"}><span class="num">${esc(r.id)} · 3.er trimestre</span><span class="sc-ico" aria-hidden="true">${r.ico}</span><strong>${esc(r.titulo)}</strong><span class="ind-mini">Ind. ${esc(codigos(r).join(" · "))}</span><span class="estrellas">${!trimAbierto() && !window.VISTA_TODO ? "🔒 3.er trimestre" : !ok ? "Bloqueado" : fin ? `<b>✓ Terminado${ruta && ruta !== true ? " · " + esc(ruta) : ""}</b>` : "Por hacer"}</span></button>`;
      }).join("")}</div></div>`;
    L.querySelectorAll(".sc-reto").forEach((b) => (b.onclick = () => { location.hash = "programa-pinicratch-" + b.dataset.id; }));
  }

  /* ---------- Ficha de un reto ---------- */
  let raiz = null;
  function montar() {
    if (raiz) return raiz;
    raiz = document.createElement("main"); raiz.id = "pinicratch5-reto"; raiz.hidden = true;
    const juego = $("#juego");
    (juego && juego.parentNode ? juego.parentNode : document.body).insertBefore(raiz, juego ? juego.nextSibling : null);
    return raiz;
  }
  function pintarReto(r) {
    montar();
    ["#inicio", "#juego", "#robotica", "#rincones", "#pinicraft", "#scratch-reto"].forEach((s) => { const e = $(s); if (e) e.hidden = true; });
    raiz.hidden = false;
    document.body.dataset.seccion = "programa";
    const m = mio()[r.id] || {}, fin = terminado(r), k = RETOS.indexOf(r);
    const textoInd = (cod) => ((((window.INDICADORES || {})["5º"] || {})[cod]) || "");
    raiz.innerHTML = `
      <div class="barra-juego"><div class="envoltura"><button class="volver" id="pcr5-volver">← Programa</button><div><h2>${esc(r.titulo)}</h2><div class="pais">Pinicratch ${esc(r.id)} de ${RETOS.length} · 3.er trimestre</div></div>${fin ? `<div class="contador">✓ Terminado</div>` : ""}</div></div>
      <div class="envoltura sc-ficha">
        <section class="sc-caja sc-mision"><h3>${r.ico} Misión</h3><p>${esc(r.mision)}</p>
          <p class="sc-botones"><a class="btn" href="pinicratch/?reto=${esc(r.id)}" target="_blank" rel="noopener">Abrir Pinicratch ↗</a></p></section>
        <section class="sc-caja"><h3>🧳 Antes de empezar</h3><ol>${r.antes.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></section>
        <section class="sc-caja"><h3>🛫 Elige tu ruta</h3><div class="sc-rutas">${r.rutas.map(([n, t]) => `<label class="sc-ruta"><input type="radio" name="pcr5-ruta" value="${esc(n)}" ${m.ruta === n ? "checked" : ""}><span><b>● Ruta ${esc(n.toLowerCase())}</b>${esc(t)}</span></label>`).join("")}</div><p class="sc-nota">Las rutas se suman: para la intermedia, haz antes la sencilla; para la avanzada, la intermedia.</p></section>
        <section class="sc-caja"><h3>✅ Compruebo antes de terminar</h3>${r.compruebo.map((t, j) => `<label class="sc-check"><input type="checkbox" data-j="${j}" ${m.ok && m.ok[j] ? "checked" : ""}> ${esc(t)}</label>`).join("")}</section>
        <section class="sc-caja"><h3>📋 Mi indicador</h3><ul class="sc-ind">${r.ind.map(([cod, t]) => `<li><span class="cod">Ind. ${esc(cod)}</span> <b>${esc(t)}</b>${textoInd(cod) ? `<small>${esc(textoInd(cod))}</small>` : ""}</li>`).join("")}</ul><p class="sc-nota">En Pinicratch, «🔍 Comprobar» te dice qué te falta y «📤 Entregar a la profe» guarda tu proyecto y pone sola la nota (sencilla = 3, intermedia = 4, avanzada = 5; cuenta tu mejor entrega). Si tu profe corrige la nota, vale la suya.</p></section>
        <section class="sc-caja"><h3>💾 Guarda tu proyecto</h3><p>Además de entregarlo, guárdalo tú: en Pinicratch, Archivo → Guardar en tu ordenador. Nombre: <code>${esc(r.id)}_tu-nombre.sb3</code></p></section>
        <section class="sc-caja"><h3>🎟️ Billete de salida</h3><label class="sc-campo">${esc(r.billete)}<textarea id="pcr5-billete" rows="3" maxlength="300">${esc(m.billete || "")}</textarea></label></section>
        <div class="enviar-fila"><button class="btn" id="pcr5-fin">${fin ? "Volver a enviar" : "✓ He terminado el reto"}</button><span class="estado" id="pcr5-estado" aria-live="polite">${fin ? "Ya lo marcaste como terminado." : ""}</span></div>
        ${k < RETOS.length - 1 ? `<p class="sc-nota">Al terminarlo y hacer tu autoevaluación se abre <b>${esc(RETOS[k + 1].id)} · ${esc(RETOS[k + 1].titulo)}</b>.</p>` : ""}
      </div>`;
    $("#pcr5-volver").onclick = () => { location.hash = "programa"; };
    raiz.onchange = (e) => {
      if (e.target.name === "pcr5-ruta") guardarMio(r.id, { ruta: e.target.value });
      if (e.target.matches(".sc-check input")) { const ok = Object.assign({}, (mio()[r.id] || {}).ok || {}); ok[e.target.dataset.j] = e.target.checked; guardarMio(r.id, { ok }); }
    };
    raiz.oninput = (e) => { if (e.target.id === "pcr5-billete") guardarMio(r.id, { billete: e.target.value }); };
    $("#pcr5-fin").onclick = () => terminar(r);
    window.scrollTo(0, 0);
  }
  async function terminar(r) {
    const est = $("#pcr5-estado"), b = $("#pcr5-fin"), m = mio()[r.id] || {};
    const pon = (t, cl) => { est.textContent = t; est.className = "estado" + (cl ? " " + cl : ""); };
    if (!m.ruta) { pon("Elige la ruta que has hecho.", "error"); return; }
    if (r.compruebo.some((_, j) => !(m.ok && m.ok[j]))) { pon("Marca las comprobaciones de la lista antes de terminar.", "error"); return; }
    if (!String(m.billete || "").trim()) { pon("Contesta el billete de salida.", "error"); return; }
    b.disabled = true; pon("Enviando a tu profe…");
    const ok = V() ? await V().enviar({ destino: destino(r), ciudad: r.titulo.slice(0, 40), personaje: "Pinicratch reto", programa: "Terminado · Ruta " + m.ruta.toLowerCase() }) : false;
    if (ok && V()) V().enviar({ destino: destino(r), ciudad: r.titulo.slice(0, 40), personaje: "Pinicratch reto", programa: `Billete: ${String(m.billete).trim()}`.slice(0, 490) });
    b.disabled = false;
    if (!ok) { pon("No se ha podido enviar. Comprueba que has entrado con tu contraseña y la conexión, y vuelve a pulsar.", "error"); return; }
    guardarMio(r.id, { fin: new Date().toISOString() });
    hoja[r.id] = "Ruta " + m.ruta.toLowerCase();
    pon("✓ Reto terminado y enviado a tu profe.", "ok");
    const k = RETOS.indexOf(r);
    if (window.Autoeval && window.Autoeval.asegurar) { try { await window.Autoeval.asegurar(etapa(r), true); } catch (e) {} }
    if (k < RETOS.length - 1) pon(`✓ Reto terminado. Ya puedes abrir ${RETOS[k + 1].id} · ${RETOS[k + 1].titulo}.`, "ok");
  }

  async function enrutar() {
    const m = HASH.exec(location.hash);
    if (!m) {
      if (raiz && !raiz.hidden) { raiz.hidden = true; if (location.hash === "#programa") { const i = $("#inicio"); if (i) i.hidden = false; } }
      if (location.hash === "#programa") { pintarLista(); recuperarHoja().then(pintarLista); }
      return;
    }
    if (window.Candado && window.Candado.cerrado && window.Candado.cerrado()) { location.replace("#"); return; }
    const k = RETOS.findIndex((x) => x.id === m[1]);
    if (!esQuinto() || !alumno().nombre) { location.replace("#programa"); return; }
    await recuperarHoja();
    if (!abierto(k)) { alert(!trimAbierto() ? AVISO : "Este reto está bloqueado: termina antes el anterior."); location.replace("#programa"); return; }
    if (k > 0 && !terminado(RETOS[k]) && !window.VISTA_TODO && window.Autoeval && window.Autoeval.asegurar) {
      let ok = true; try { ok = await window.Autoeval.asegurar(etapa(RETOS[k - 1])); } catch (e) {}
      if (!ok) { location.replace("#programa"); return; }
    }
    await traerFicha(RETOS[k]);
    pintarReto(RETOS[k]);
  }
  window.addEventListener("hashchange", enrutar);
  ["alumno-cambiado", "progreso-remoto"].forEach((e) => window.addEventListener(e, () => { if (location.hash === "#programa") pintarLista(); }));
  pintarLista();
  enrutar();
  window.RetosPinicratch5 = { RETOS, pintarLista, recuperarHoja, terminado };
})();
