/*
  FICHAS DE RETO EN LA HOJA (22-dic)
  ----------------------------------
  Lo que el alumno va rellenando en la ficha de un reto de Scratch (6.º, js/scratch-retos.js) o de Pinicratch (5.º,
  js/pinicratch-retos5.js): ruta elegida, casillas de «Compruebo», billete de salida y enlace. Se guarda también en la
  pestaña «Progreso Piensa» de la hoja (acciones progresoGuardar / progresoLeer que ya tiene el Apps Script; parada
  «ficha-scratch-B1», «ficha-pinicratch-P1»…) para recuperarlo en cualquier ordenador. Vale lo más reciente (campo t).
*/
(function () {
  "use strict";
  const sesion = () => (window.Acceso && window.Acceso.sesion ? window.Acceso.sesion() : null);
  const url = () => (window.REGISTRO || {}).url;
  const esperas = {};
  async function llamar(cuerpo) {
    const r = await fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(cuerpo) });
    return JSON.parse(await r.text());
  }
  // Guarda (con 3 s de espera para no enviar cada letra) el estado de la ficha.
  function guardar(parada, datos) {
    const s = sesion(); if (!s || !s.token || !url() || window.VISTA_TODO) return;
    clearTimeout(esperas[parada]);
    esperas[parada] = setTimeout(() => {
      llamar({ accion: "progresoGuardar", parada, estado: JSON.stringify(datos), usuario: s.usuario, token: s.token }).catch(() => {});
    }, 3000);
  }
  // Devuelve el estado guardado en la hoja (o null).
  async function leer(parada) {
    const s = sesion(); if (!s || !s.token || !url()) return null;
    try {
      const j = await llamar({ accion: "progresoLeer", parada, usuario: s.usuario, token: s.token });
      return j && j.ok && j.estado ? JSON.parse(j.estado) : null;
    } catch (e) { return null; }
  }
  window.FichaNube = { guardar, leer };
})();
