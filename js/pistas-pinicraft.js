// PINICRAFT · SOLUCIONES PARA LAS PISTAS (23-dic-2026, pedido del profe: «pistas como en el trimestre anterior»)
// Un programa que resuelve cada pantalla con 3 estrellas (bloques ≤ reto), comprobado con js/pinicraft-motor.js.
// Lo usa el botón «💡 Pista» de js/pinicraft.js (pista 2 = programa con huecos, pista 3 = programa entero + recorrido).
// Si se cambia el mapa de una pantalla, pinicraft.js comprueba la solución antes de enseñarla: si ya no sirve, no la enseña.
// Formato del motor: {t:"avanzar"|"romper"|"colocar"|"plantar"|"esquilar"}, {t:"girar", d:"izq"|"der"},
// {t:"repetir", n, cuerpo}, {t:"hasta", cuerpo}, {t:"si"|"mientras", c, cuerpo}, {t:"sisino", c, cuerpo, sino}.
// main = programa principal; eventos = {placa:[…], agua:[…]…}. fijo:1 = bloque que ya viene puesto con candado.
(function () {
  const A = { t: "avanzar" }, D = { t: "girar", d: "der" }, I = { t: "girar", d: "izq" }, R = { t: "romper" }, C = { t: "colocar" }, P = { t: "plantar" }, E = { t: "esquilar" };
  const rep = (n, ...c) => ({ t: "repetir", n, cuerpo: c }), si = (c, ...b) => ({ t: "si", c, cuerpo: b }), sn = (c, a, b) => ({ t: "sisino", c, cuerpo: a, sino: b });
  const h = (...c) => ({ t: "hasta", cuerpo: c }), mi = (c, ...b) => ({ t: "mientras", c, cuerpo: b });
  const FIJO = { t: "hasta", fijo: 1, cuerpo: [{ t: "avanzar", fijo: 1 }] };
  window.SOLUCIONES_PC = {
    pc1: [
      { main: [A, A, A, D, A, A] },                                   // Selva de Irati
      { main: [A, R, A, A, R, A, A, R] },                             // Selva Negra
      { main: [A, A, P, C, A, A, A, P, A] },                          // Kinderdijk
      { main: [rep(5, A, I, A, D)] },                                 // Cervino
      { main: [A, rep(5, C, A), A] },                                 // Geirangerfjord
      { main: [rep(4, A, I, E, D), A] },                              // Toscana
      { main: [rep(4, rep(4, A), D)] },                               // Lago Ness
      { main: [rep(8, si("lava", C), A)] },                           // Volcán Hekla
      { main: [h(sn("camino", [A], [D]))] },                          // Laponia
      { main: [h(si("arbol", R), si("agua", C), A)] }                 // Acueducto de Segovia
    ],
    pc2: [
      { main: [A, A, D, A, A, I, A, A] },                             // Atomium
      { main: [rep(5, A)] },                                          // Luxemburgo
      { main: [FIJO], eventos: { placa: [D] } },                      // Torre Eiffel
      { main: [FIJO], eventos: { agua: [C] } },                       // Venecia
      { main: [FIJO], eventos: { placa: [I], arbol: [R], surco: [P] } }, // Bosque de Viena
      { main: [h(A)], eventos: { placa: [D] } },                      // Partenón
      { main: [h(A)], eventos: { placa: [D], agua: [C] } },           // Puente de Carlos
      { main: [h(A)], eventos: { estrella: [I], lava: [C] } },        // Etna
      { main: [h(A)], eventos: { estrella: [sn("camino", [], [D, D])] } }, // Nyhavn
      { main: [h(A)], eventos: { placa: [D], arbol: [R], agua: [C] } } // Parlamento Europeo
    ],
    pc3: [
      { main: [rep(6, A), D, rep(2, A)] },                            // Cabo de Gata
      { main: [rep(4, A, D, A, I)] },                                 // Islas Cíes
      { main: [rep(4, rep(3, A), D)] },                               // Azores
      { main: [rep(8, si("arbol", R), A, P)] },                       // Posidonia de Formentera
      { main: [rep(3, A, I, R, D, A)] },                              // Bosque de laminarias
      { main: [h(sn("agua", [C], [A]))] },                            // Gruta Azul de Capri
      { main: [h(mi("camino", A), D)] },                              // Grieta de Silfra
      { main: [h(sn("camino", [A], [R, C]))] },                       // Volcán Kolumbo
      { main: [h(A)], eventos: { placa: [D, si("roca", I, I)] } },    // Islas Lofoten
      { main: [h(mi("camino", A), D)], eventos: { arbol: [R], agua: [C] } } // Estrecho de Gibraltar
    ],
    // PiniCraft fácil (adaptación curricular)
    pcf: [
      { main: [A, A, A, A] },                                         // Bosque de Irati
      { main: [A, A, A] },                                            // Selva Negra
      { main: [A, D, A, A] },                                         // Alpes
      { main: [A, A, I, A, A] },                                      // Tierras Altas
      { main: [A, R, A, A] },                                         // Toscana
      { main: [A, C, A, A, A] },                                      // Venecia
      { main: [R, A, A, D, A, A] },                                   // Atenas
      { main: [rep(6, A)] },                                          // Cabo de Gata
      { main: [A, A, D, A, A] },                                      // Islas Azores
      { main: [A, R, A, A, C, A, A] }                                 // Estrecho de Gibraltar
    ]
  };
})();
