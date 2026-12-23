/*
  SITUACIONES DE APRENDIZAJE ABIERTAS AL ALUMNADO
  ------------------------------------------------
  ★ INTERRUPTOR DEL PROFE ★  Cambia solo esta línea:
      ["SA1"]                → solo la SA1 (desde el 24-nov-2026)
      ["SA1", "SA2"]         → SA1 y SA2
      ["SA1", "SA2", "SA3"]  → todo abierto
  Vale para los 4 rincones y para 5.º y 6.º. Lo que ya está hecho no se borra: las notas siguen en la hoja
  y en el panel; solo se cierra la entrada a las pantallas y retos de las SA cerradas.
*/
window.SA_ABIERTAS = ["SA1"];
// Actividades «ExtraTIC» de Piensa: abiertas todo el curso (lo pidió el profe el 24-nov). false = cerradas.
window.EXTRATIC_ABIERTO = true;
// Retos ExtraTIC de Crea (23-dic, p. ej. «Las aves de nuestro patio» en la SA2): sin poner nada se abren con su SA.
// true = abiertos ya aunque su SA esté cerrada · false = cerrados aunque su SA esté abierta.
// window.CREA_EXTRATIC_ABIERTO = true;
/* ★ PIENSA POR TRIMESTRES (22-dic-2026, pedido del profe) ★
   Cada parada de Piensa es de un trimestre, en 5.º y 6.º (no se mira su SA ni si es ExtraTIC).
   Dentro de cada trimestre van en orden: la siguiente se abre al superar la anterior (js/piensa-orden.js).
     1.er trimestre: ITV → Contraseñas → Cartero
     2.º trimestre:  Bandeja Trampa → Netiqueta → Detectives
     3.er trimestre: Escudo → Redes → Influencers → Uso de las TIC
   Para abrir un trimestre, añade su número:  [1] → solo el 1.º · [1, 2] → 1.º y 2.º · [1, 2, 3] → todos. */
window.PIENSA_TRIMESTRES_ABIERTOS = [1];   // 23-dic: 2.º cerrado otra vez (se abre solo el 10 de enero, ver abajo)
// 23-dic (pedido del profe): el 2.º trimestre de Piensa (empieza por Bandeja Trampa) se abre SOLO el 10 de enero
// de 2027 a las 00:00 (hora de Madrid), igual que los retos expertos de Robótica. Depende del reloj del ordenador.
window.PIENSA_T2_DESDE = "2027-01-10T00:00:00+01:00";
(function () {
  const t = Date.parse(window.PIENSA_T2_DESDE || "");
  if (Number.isFinite(t) && Date.now() >= t && window.PIENSA_TRIMESTRES_ABIERTOS.indexOf(2) < 0) window.PIENSA_TRIMESTRES_ABIERTOS.push(2);
})();
window.PIENSA_TRIMESTRE = { itv: 1, contrasenas: 1, cartero: 1, bandeja: 2, netiqueta: 2, detectives: 2, escudo: 3, redes: 3, influencers: 3, "uso-tic": 3 };
// Paradas de Piensa cerradas aunque su trimestre esté abierto (normalmente vacío).
window.PIENSA_CERRADAS = [];

// ★ RETOS EXPERTOS DE ROBÓTICA (SPIKE Essential experto y SPIKE Prime experto, 22-dic): false = cerrados · true = abiertos.
// Para probarlos antes de abrirlos, entra en la web con «?probar-expertos» al final de la dirección.
window.ROBOTICA_EXPERTOS_ABIERTO = false;
// 23-dic (pedido del profe): se abren SOLOS el 10 de enero de 2027 a las 00:00 (hora de Madrid), en 5.º y 6.º.
// Para cambiar el día, cambia la fecha (el +01:00 es la hora de Madrid en invierno). Con true arriba se abren ya.
window.ROBOTICA_EXPERTOS_DESDE = "2027-01-10T00:00:00+01:00";
window.robotExpertosAbiertos = function () {
  if (window.ROBOTICA_EXPERTOS_ABIERTO) return true;
  const t = Date.parse(window.ROBOTICA_EXPERTOS_DESDE || "");
  return Number.isFinite(t) && Date.now() >= t;
};

// ★ RETOS PINICRATCH DE 5.º (3.er trimestre, js/pinicratch-retos5.js): false = cerrados · true = abiertos.
window.PINICRATCH_5_ABIERTO = false;   // 22-dic: cerrados hasta el 3.er trimestre

/* ---------- A qué SA pertenece cada cosa (normalmente no hace falta tocarlo) ---------- */
window.SA_DE = {
  // Programa: las 3 aventuras de los países (Occidental, Norte, Este) son de la SA1 (lo dijo el profe el 24-nov).
  programa: [1, 1, 1],
  // PiniCraft (5.º, 2.º trimestre): Aventurero, El viaje del héroe y Viaje acuático.
  pinicraft: [2, 2, 2],
  // Robótica: las 3 modalidades (Robot, SPIKE Essential, SPIKE Prime) son de la SA1 en 5.º y 6.º (profe, 24-nov).
  // Si algún reto fuera de otra SA, pon aquí su número, p. ej. "5º": { prime: [1, 1, 2, 2, ...] }.
  robotica: {}
};

window.SA = (function () {
  // 22-dic: paradas de Piensa que el profe ha abierto a todos desde su panel (llegan con los textos de la hoja).
  const CLAVE_AB = "rumbo-piensa-abiertas-profe";
  const abiertasProfe = () => { try { return JSON.parse(localStorage.getItem(CLAVE_AB) || "[]") || []; } catch (e) { return []; } };
  const abiertaProfe = (slug) => !!slug && abiertasProfe().indexOf(slug) >= 0;
  function ponerAbiertasProfe(l) {
    const antes = JSON.stringify(abiertasProfe()), ahora = JSON.stringify((l || []).slice().sort());
    try { localStorage.setItem(CLAVE_AB, ahora); } catch (e) {}
    if (antes !== ahora) document.dispatchEvent(new CustomEvent("piensa-abiertas-profe"));
  }
  const num = (sa) => { const m = /SA\s*·?\s*(\d)|SdA\s*(\d)/i.exec(String(sa == null ? "" : sa)); return m ? +(m[1] || m[2]) : (typeof sa === "number" ? sa : 0); };
  const abierta = (sa) => {
    const n = num(sa);
    if (!n) return true; // sin SA: no se toca
    return (window.SA_ABIERTAS || []).some((x) => num(x) === n);
  };
  const curso = () => (window.Valoraciones && window.Valoraciones.curso ? window.Valoraciones.curso() : "5º");
  return {
    num, abierta,
    // Texto corto para las tarjetas cerradas.
    aviso: (sa) => `🔒 Es de la SA${num(sa) || ""}: tu profe la abrirá más adelante. Ahora toca la ${(window.SA_ABIERTAS || []).join(" y ")}.`,
    etiqueta: (sa) => `SA${num(sa)}`,
    programa: (ai) => abierta((window.SA_DE.programa || [])[ai] || 1),
    pinicraft: (ai) => abierta((window.SA_DE.pinicraft || [])[ai] || 2),
    robotica: (modo, i) => { if (/2$/.test(String(modo))) return window.robotExpertosAbiertos(); const t = ((window.SA_DE.robotica || {})[curso()] || {})[modo]; return abierta(t ? t[i] || 1 : 1); },
    saRobotica: (modo, i) => { const t = ((window.SA_DE.robotica || {})[curso()] || {})[modo]; return t ? t[i] || 1 : 1; },
    // Piensa: por trimestre (PIENSA_TRIMESTRE); si una parada no tiene trimestre, por su SA ("SA1 · S8" → SA1; "ExtraTIC" → EXTRATIC_ABIERTO).
    trimestrePiensa: (slug) => +((window.PIENSA_TRIMESTRE || {})[slug] || 0),
    abiertasProfe, piensaAbiertaProfe: abiertaProfe, ponerAbiertasProfe,
    piensa: (texto, slug) => {
      if (abiertaProfe(slug)) return true;   // abierta por el profe a todos (gana a todo)
      if (slug && (window.PIENSA_CERRADAS || []).indexOf(slug) >= 0) return false;
      const t = +((window.PIENSA_TRIMESTRE || {})[slug] || 0);
      if (t) return (window.PIENSA_TRIMESTRES_ABIERTOS || []).map(Number).indexOf(t) >= 0;
      return /extra/i.test(String(texto || "")) ? !!window.EXTRATIC_ABIERTO : abierta(texto);
    },
    // Trimestre por el que está cerrada la parada (0 si no está cerrada por trimestre).
    piensaCerradaTrimestre: (slug) => { if (abiertaProfe(slug)) return 0; const t = +((window.PIENSA_TRIMESTRE || {})[slug] || 0); return t && (window.PIENSA_TRIMESTRES_ABIERTOS || []).map(Number).indexOf(t) < 0 ? t : 0; },
    piensaTrimestre2: (slug) => !!window.SA.piensaCerradaTrimestre(slug) || (window.PIENSA_CERRADAS || []).indexOf(slug) >= 0,
    // Lista de SA abiertas para los textos ("SA1", "SA1 y SA2"…).
    lista: () => (window.SA_ABIERTAS || []).join(" y ")
  };
})();
