/*
  REINICIO DEL 2.º TRIMESTRE EN CADA ORDENADOR (23-dic-2026, pedido del profe: «que todos empiecen el 10 de enero
  en el mismo punto»).
  En la hoja lo borra la función borrar2T del Apps Script. Pero cada navegador guarda también su copia de lo hecho
  (notas, retos terminados, avance de Piensa, programas de PiniCraft…), y con ella el alumno vería sus retos del
  2.º trimestre como hechos o podría seguir donde lo dejó. Este archivo borra SOLO eso del 2.º trimestre en este
  navegador; lo del 1.er trimestre no se toca.
    - Hasta el 10 de enero (REINICIO_2T_HASTA) se limpia cada vez que se abre la web.
    - Después se limpia una sola vez más en cada ordenador (por si no se abrió antes) y ya no vuelve a hacerlo.
  Qué es del 2.º trimestre: Crea SA2 (y su ExtraTIC), Piensa Bandeja/Netiqueta/Detectives, PiniCraft (todas las
  aventuras y el fácil), Scratch B3-B4 y los retos expertos de SPIKE Essential y Prime.
  Se carga el PRIMERO en index.html, piensa/*.html y pinicratch/index.html (antes que nada que lea el navegador).
*/
(function () {
  "use strict";
  const HASTA = "2027-01-10T00:00:00+01:00";
  const MARCA = "rumbo-reinicio-2t";
  const ID = "2026-12-23";
  const CREA_SA3 = true;    // true = borrar también lo de Crea SA3 (3.er trimestre)

  let ls;
  try { ls = window.localStorage; if (!ls) return; } catch (e) { return; }
  const hasta = Date.parse(HASTA);
  const antes = Number.isFinite(hasta) && Date.now() < hasta;
  if (!antes && ls.getItem(MARCA) === ID) return;

  const SA_CREA = CREA_SA3 ? "SA[23]" : "SA2";
  const SLUGS = "bandeja|netiqueta|detectives";
  const PRE = "BAN|NET|DET";
  // Claves dentro de las notas guardadas (rumbo-valoraciones-v1).
  const NOTA = new RegExp(
    "^crea-(hecho|abierto|ruta)-\\d-" + SA_CREA + "-" +     // Crea SA2
    "|^piensa-\\d-(" + PRE + ")\\|" +                     // Piensa 2.º trimestre
    "|^pc(\\d+|f)-\\d+$" +                                // PiniCraft (pc1, pc2, pc3 y el fácil)
    "|^scr-B[34]-" +                                      // Scratch B3 y B4
    "|^rob-(essential2|prime2)-");                        // Robótica expertos
  const ETAPA = new RegExp("^crea-\\d-" + SA_CREA + "-|^prog-pc|^prog-scratch-B[34]$|^piensa-(" + SLUGS + ")$|^rob-(essential2|prime2)$");
  // Claves enteras del navegador que se borran.
  const ENTERA = new RegExp(
    "^rumbo-pinicraft-(v1|bloques-v1)$" +
    "|^rumbo-progreso-(facil-)?(" + SLUGS + "):" +
    "|^(facil-)?(" + SLUGS + ")-" +                       // lo que guarda cada actividad de Piensa (nombre, avance…)
    "|^rumbo-crea-(intro|ruleta)-.*-" + SA_CREA + "-" +
    "|^pinicratch-borrador-.*-B[34]$");

  const leer = (k) => { try { return JSON.parse(ls.getItem(k) || "null"); } catch (e) { return null; } };
  const poner = (k, v) => { try { ls.setItem(k, JSON.stringify(v)); } catch (e) {} };
  // Quita de un objeto guardado las claves que cumplen la condición.
  function filtrar(k, fuera) {
    const o = leer(k);
    if (!o || typeof o !== "object") return;
    const quitar = Object.keys(o).filter(fuera);
    if (!quitar.length) return;
    quitar.forEach((x) => delete o[x]);
    poner(k, o);
  }

  try {
    filtrar("rumbo-valoraciones-v1", (x) => NOTA.test(x));
    // Fichas de Scratch: { usuario: { B1: {...}, B3: {...} } }
    const sc = leer("rumbo-scratch-v1");
    if (sc && typeof sc === "object") {
      Object.keys(sc).forEach((u) => { if (sc[u] && typeof sc[u] === "object") { delete sc[u].B3; delete sc[u].B4; } });
      poner("rumbo-scratch-v1", sc);
    }
    filtrar("rumbo-robotica-v1", (x) => /^(essential2|prime2)$/.test(x));
    filtrar("rumbo-robotica-ac", (x) => /^(essential2|prime2)$/.test(x));
    filtrar("rumbo-piensa-llaves", (x) => new RegExp("^(" + PRE + ")$").test(x));
    filtrar("rumbo-piensa-enviadas", (x) => new RegExp("\\|(" + PRE + ")-", "i").test(x));
    const ab = leer("rumbo-piensa-abiertas-profe");
    if (Array.isArray(ab)) poner("rumbo-piensa-abiertas-profe", ab.filter((s) => !new RegExp("^(" + SLUGS + ")$").test(s)));
    // Marcas «autoevaluación hecha» guardadas aquí: { usuario: { etapa: 1 } }
    const et = leer("rumbo-autoeval-etapas");
    if (et && typeof et === "object") {
      Object.keys(et).forEach((u) => { if (et[u] && typeof et[u] === "object") Object.keys(et[u]).forEach((e) => { if (ETAPA.test(e)) delete et[u][e]; }); });
      poner("rumbo-autoeval-etapas", et);
    }
    const todas = [];
    for (let i = 0; i < ls.length; i++) todas.push(ls.key(i));
    todas.filter((k) => k && ENTERA.test(k)).forEach((k) => { try { ls.removeItem(k); } catch (e) {} });
    ls.setItem(MARCA, ID);
  } catch (e) {}
})();
