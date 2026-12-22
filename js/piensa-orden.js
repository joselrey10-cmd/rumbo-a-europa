/*
  PIENSA · PARADAS UNA A UNA (1-dic-2026, pedido del profe)
  ---------------------------------------------------------
  De las paradas de Piensa que están abiertas por SA (js/sa-abiertas.js), solo la PRIMERA está abierta.
  Cada parada siguiente se abre cuando el alumno SUPERA la anterior:
    llave enviada a la hoja y media de sus indicadores de 2,5 o más (el mismo criterio que la insignia).
  Con adaptación curricular basta con haber enviado la parada anterior.
  - Una parada que el alumno ya envió antes sigue abierta (no se le quita nada de lo hecho).
  - Las notas salen de este ordenador y de la hoja (se recuperan al entrar en el rincón Piensa), así que la
    nota que ponga el profe en el panel también cuenta.
  - Se carga en index.html y en piensa/*.html (allí tapa la actividad si está cerrada).
  - Para volver a abrirlas todas: pon UNA_A_UNA = false.
*/
window.PiensaOrden = (function () {
  "use strict";
  const UNA_A_UNA = true;
  const MEDIA_MINIMA = 2.5;
  const leerJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
  const alumno = () => (leerJSON("rumbo-a-europa-v1", {}).alumno || {});
  const cursoN = () => (/6/.test(String(alumno().clase || "")) ? "6" : "5");
  const inds = (p) => (cursoN() === "6" ? p.i6 : p.i5) || [];
  const sesion = (p) => (cursoN() === "6" ? p.sa6 : p.sa5) || "";
  const abiertaSA = (p) => !window.SA || window.SA.piensa(sesion(p), p.slug);
  const ac = () => !!(window.ADAPTADO && window.PIENSA_AC);

  function notas(p) {
    const v = leerJSON("rumbo-valoraciones-v1", {}), c = cursoN();
    return inds(p).map(([cod]) => { const r = v[`piensa-${c}-${p.pre}|${cod}`]; const n = r ? Number(r.nota) : NaN; return r && r.nota !== "" && r.nota != null && Number.isFinite(n) ? n : null; });
  }
  const enviada = (p) => { const n = notas(p); return n.length > 0 && n.every((x) => x !== null); };
  const media = (p) => { const n = notas(p); return enviada(p) ? n.reduce((s, x) => s + x, 0) / n.length : null; };
  // Ya empezada en este ordenador (avance guardado por js/piensa-progreso.js): no se le cierra a medias (15-dic).
  const empezada = (p) => {
    const s = leerJSON("rumbo-sesion-alumno", null), a = alumno();
    const u = String((s && s.usuario) || a.usuario || "").trim().toLowerCase(); if (!u) return false;
    const st = leerJSON("rumbo-progreso-" + p.slug + ":" + u, null);
    return !!(st && ((Array.isArray(st.log) && st.log.length) || (st.ok && Object.keys(st.ok).length)));
  };
  const superada = (p) => enviada(p) && (ac() || media(p) >= MEDIA_MINIMA - 1e-9);
  // Paradas que cuentan en la cadena: las abiertas por SA (y, con adaptación, las que tienen versión fácil).
  // Desde el 22-dic, una cadena por trimestre (js/sa-abiertas.js): la 1.ª parada de cada trimestre está abierta.
  const trim = (p) => (window.SA && window.SA.trimestrePiensa ? window.SA.trimestrePiensa(p.slug) : 0);
  const cadena = (q) => (window.PIENSA || []).filter((p) => abiertaSA(p) && (!ac() || window.PIENSA_AC[p.slug]) && (!q || trim(p) === trim(q)));

  // { abierta, porSA, anterior } — anterior = parada que hay que superar para abrir esta.
  function estado(p) {
    if (window.VISTA_TODO) return { abierta: true };   // vista de alumno del profe (js/vista-alumno.js)
    if (window.SA && window.SA.piensaAbiertaProfe && window.SA.piensaAbiertaProfe(p.slug)) return { abierta: true, profe: true };   // 22-dic
    if (!abiertaSA(p)) return { abierta: false, porSA: true, anterior: null };
    if (!UNA_A_UNA) return { abierta: true };
    const c = cadena(p), i = c.indexOf(p);
    if (i <= 0 || enviada(p) || empezada(p) || superada(c[i - 1])) return { abierta: true };
    return { abierta: false, porSA: false, anterior: c[i - 1] };
  }
  // Parada que se abre al superar p (o null).
  function siguiente(p) { const c = cadena(p), i = c.indexOf(p); return i >= 0 && i + 1 < c.length ? c[i + 1] : null; }

  /* En piensa/*.html: si la parada está cerrada, se tapa la actividad con un aviso. */
  function taparActividad() {
    if (typeof VAL_CFG === "undefined") return;
    const a = alumno(); if (!a.usuario && !a.nombre) return;       // sin alumno (profe mirando): no se cierra
    const p = (window.PIENSA || []).find((x) => x.pre === VAL_CFG.pre); if (!p) return;
    const e = estado(p); if (e.abierta) return;
    const msg = e.porSA ? "Esta parada todavía no está abierta: tu profe la abrirá más adelante."
      : `Esta parada se abre cuando superes la anterior: «${e.anterior.titulo}» (envía su llave con ${String(MEDIA_MINIMA).replace(".", ",")} de media o más).`;
    const capa = document.createElement("div");
    capa.id = "piensa-cerrada";
    capa.style.cssText = "position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:rgba(20,34,90,.92);padding:20px";
    capa.innerHTML = `<div style="background:#fff;color:#14225a;max-width:520px;border-radius:18px;padding:26px 24px;text-align:center;font:600 1.1rem/1.5 system-ui,sans-serif">
      <div style="font-size:3rem">🔒</div><p style="margin:8px 0 18px">${msg.replace(/[<>&]/g, "")}</p>
      <a href="../index.html#piensa" style="display:inline-block;background:#8a4fd8;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px;font-weight:800">← Volver al rincón Piensa</a></div>`;
    document.body.appendChild(capa);
    document.documentElement.style.overflow = "hidden";
  }
  // 22-dic: si el profe abre o cierra paradas mientras la actividad está abierta, se quita o se pone la tapa.
  document.addEventListener("piensa-abiertas-profe", () => {
    const c = document.getElementById("piensa-cerrada");
    if (c) { c.remove(); document.documentElement.style.overflow = ""; }
    taparActividad();
  });
  if (typeof VAL_CFG !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", taparActividad); else taparActividad();
  }

  return { estado, siguiente, superada, enviada, media, MEDIA_MINIMA, cerrada: () => !!document.getElementById("piensa-cerrada") };
})();
