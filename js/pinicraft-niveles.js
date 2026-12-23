/*
  PINICRAFT · AVENTURAS DE PROGRAMA DEL 2.º TRIMESTRE (5.º)
  ---------------------------------------------------------
  Tres aventuras de 10 pantallas cada una (Aventurero, El viaje del héroe y Viaje acuático), con niveles, dibujos e historia propios del cole
  (no son copia de ningún juego comercial). Pini recorre paisajes y monumentos de Europa.

  Leyenda del mapa (vista desde arriba):
    P = salida de Pini          G = meta (portal de llegada)
    . = suelo (hierba, nieve, arena o adoquín según el fondo)
    T = árbol (se puede ROMPER: da 1 tronco de madera)
    R = roca  (se puede ROMPER: da 1 bloque de piedra)
    A = agua  (si Pini entra, se cae; con COLOCAR se hace un puente)
    L = lava  (si Pini entra, pierde; con COLOCAR se enfría y se puede pisar)
    C = cimiento (con COLOCAR delante se levanta un muro)
    X = seto, casa o valla (no se puede romper)
    N = piña (se recoge al pisarla)     E = estrella de la bandera europea (se recoge al pisarla)
    Q = placa de presión (activa el evento «Cuando pise una placa»)
    F = flores (decoración, se puede pisar)
    S = surco de tierra (con PLANTAR encima se siembra; hay que sembrarlos todos)
    W = oveja con lana (no se puede pasar; con ESQUILAR delante da 1 ovillo de lana)
  Viaje acuático (tema "mar", bajo el agua): las mismas letras se dibujan y se explican así:
    T = alga gigante (se rompe: da 1 alga)   A = sima del fondo (se tapa con COLOCAR)
    L = fumarola volcánica (se tapa con COLOCAR)   X = coral (protegido: no se rompe)
    N = perla   E = estrella de mar   G = portal de burbujas   F = anémonas (decoración)
  dir: hacia dónde mira Pini al empezar: 0 derecha, 1 abajo, 2 izquierda, 3 arriba.
  bloques: bloques de la caja (avanzar, girar, romper, colocar, plantar, esquilar, repetir, si, sisino, hasta, mientras).
  eventos también: oveja («Cuando haya una oveja delante») y surco («Cuando pise un surco»).
  eventos: eventos que se pueden usar (placa, estrella, agua, lava, arbol).
  conds: condiciones de los bloques Si (camino, agua, lava, arbol, roca).
  madera: troncos que hay que conseguir (si se pide).   lana: ovillos de lana que hay que conseguir (si se pide).
  fijo: programa principal que ya viene puesto y no se puede tocar (pantallas de eventos).
  reto: número de bloques de la solución corta (para las 3 estrellas). Los bloques fijos no cuentan;
        cada evento («Cuando…») cuenta como un bloque.
  fondo: paisaje o monumento que se dibuja detrás (js/pinicraft.js, FONDOS).
*/
window.PINICRAFT = [
  {
    id: "pc1",
    nombre: "PiniCraft Aventurero",
    resumen: "Pini explora bosques, canales, montañas y volcanes de Europa: rompe, coloca y usa bucles y condicionales.",
    indicador: "3.2.5",
    fin: "Se abre «El viaje del héroe».",
    niveles: [
      {
        lugar: "Selva de Irati", pais: "España", fondo: "irati", suelo: "hierba",
        dato: "La Selva de Irati, en Navarra, es uno de los hayedos y abetales más grandes de Europa.",
        objetivo: "Recoge las 3 piñas y llega al portal. Usa Avanzar y Girar.",
        mapa: ["TTTTT", "PNN.T", "TTTNT", "TTTGT"], dir: 0,
        bloques: ["avanzar", "girar"], reto: 6
      },
      {
        lugar: "Selva Negra", pais: "Alemania", fondo: "selvanegra", suelo: "hierba",
        dato: "La Selva Negra es famosa por sus bosques oscuros de abetos y por sus relojes de cuco.",
        objetivo: "Consigue 3 troncos de madera: ponte delante de un árbol y usa Romper.",
        mapa: ["TTTTTTT", "P.T.T.T", "TTTTTTT"], dir: 0, madera: 3,
        bloques: ["avanzar", "girar", "romper"], reto: 8
      },
      {
        lugar: "Kinderdijk", pais: "Países Bajos", fondo: "kinderdijk", suelo: "prado",
        dato: "En Kinderdijk hay 19 molinos de viento que durante siglos sacaron el agua de los campos. Los Países Bajos son famosos por sus tulipanes.",
        objetivo: "Siembra tulipanes en los 2 surcos (ponte encima y usa Plantar) y cruza el canal con Colocar.",
        mapa: ["FXFXFXF", "P.SA.SG", "FXFXFXF"], dir: 0,
        bloques: ["avanzar", "girar", "romper", "colocar", "plantar"], reto: 9
      },
      {
        lugar: "Cervino", pais: "Suiza", fondo: "alpes", suelo: "nieve",
        dato: "El Cervino (Matterhorn) mide 4.478 metros y tiene forma de pirámide.",
        objetivo: "Sube por la escalera de roca recogiendo las piñas. Busca los 4 bloques que se repiten y usa Repetir.",
        mapa: ["RRRRRG", "RRRR.N", "RRR.NR", "RR.NRR", "R.NRRR", "P.RRRR"], dir: 0,
        bloques: ["avanzar", "girar", "romper", "colocar", "repetir"], reto: 5
      },
      {
        lugar: "Geirangerfjord", pais: "Noruega", fondo: "fiordo", suelo: "hierba",
        dato: "Los fiordos son valles excavados por glaciares que después se llenaron de agua del mar.",
        objetivo: "Cruza el fiordo con un puente largo. ¿Qué dos bloques se repiten?",
        mapa: ["RRRRRRRR", "P.AAAAAG", "AAAAAAAA"], dir: 0,
        bloques: ["avanzar", "girar", "romper", "colocar", "repetir"], reto: 5
      },
      {
        lugar: "Toscana", pais: "Italia", fondo: "toscana", suelo: "hierba",
        dato: "En la Toscana están los cipreses, los viñedos y la torre inclinada de Pisa. Con la leche de sus ovejas se hace el queso pecorino.",
        objetivo: "Esquila las 4 ovejas de tu izquierda (Esquilar con la oveja delante) y llega al portal. Mete los giros dentro del Repetir.",
        mapa: ["TTTTTT", "TWWWWT", "P....G", "TTTTTT"], dir: 0, lana: 4,
        bloques: ["avanzar", "girar", "romper", "colocar", "esquilar", "repetir"], reto: 6
      },
      {
        lugar: "Lago Ness", pais: "Reino Unido (Escocia)", fondo: "highlands", suelo: "hierba",
        dato: "El lago Ness, en las Tierras Altas de Escocia, es profundo y alargado. ¡Dicen que vive un monstruo!",
        objetivo: "Da la vuelta al lago recogiendo todas las piñas. Prueba un Repetir dentro de otro Repetir.",
        mapa: ["P.N.N", "NAAA.", ".AAAN", "NAAA.", ".N.N."], dir: 0,
        bloques: ["avanzar", "girar", "romper", "colocar", "repetir"], reto: 4
      },
      {
        lugar: "Volcán Hekla", pais: "Islandia", fondo: "islandia", suelo: "roca",
        dato: "Islandia tiene más de 30 volcanes activos. El Hekla es uno de los que más veces ha entrado en erupción.",
        objetivo: "¡Ríos de lava! Usa Si hay lava delante → Colocar, dentro de un Repetir.",
        mapa: ["RRRRRRRRR", "P.L.LL.LG", "LLLLLLLLL"], dir: 0,
        bloques: ["avanzar", "girar", "romper", "colocar", "repetir", "si"], conds: ["lava", "camino", "agua", "arbol"], reto: 4
      },
      {
        lugar: "Laponia", pais: "Finlandia", fondo: "laponia", suelo: "nieve",
        dato: "En Laponia, en invierno, se ven auroras boreales: luces de colores que bailan en el cielo.",
        objetivo: "Camino en espiral: si hay camino delante, avanza; si no, gira a la derecha. Repite hasta llegar.",
        mapa: ["P....", "TTTT.", ".NGT.", ".TTT.", "....."], dir: 0,
        bloques: ["avanzar", "girar", "romper", "colocar", "sisino", "hasta"], conds: ["camino", "arbol", "agua", "lava"], reto: 4
      },
      {
        lugar: "Acueducto de Segovia", pais: "España", fondo: "segovia", suelo: "arena",
        dato: "El acueducto de Segovia lo construyeron los romanos hace casi 2.000 años sin usar cemento.",
        objetivo: "Reto final: vuelve a Castilla. Rompe los árboles, haz puentes, recoge las piñas y repite hasta llegar.",
        mapa: ["XXXXXXXXXXX", "P.TNA.TANAG", "XXXXXXXXXXX"], dir: 0,
        bloques: ["avanzar", "girar", "romper", "colocar", "repetir", "si", "sisino", "hasta"], conds: ["arbol", "agua", "camino", "lava"], reto: 6
      }
    ]
  },
  {
    id: "pc2",
    nombre: "PiniCraft: El viaje del héroe",
    resumen: "Las 12 estrellas de la bandera europea se han perdido. Pini las recupera programando eventos: «Cuando pise una placa», «Cuando haya agua delante»…",
    indicador: "3.2.4",
    fin: "¡La bandera europea vuelve a tener sus 12 estrellas! Se abre «Viaje acuático».",
    niveles: [
      {
        lugar: "Atomium", pais: "Bélgica", fondo: "bruselas", suelo: "adoquin",
        dato: "El Atomium de Bruselas representa un cristal de hierro aumentado 165.000 millones de veces.",
        objetivo: "Empieza el viaje: recoge la primera estrella de la bandera europea.",
        mapa: ["XXXXX", "P..XX", "XX.XX", "XX..E"], dir: 0,
        bloques: ["avanzar", "girar"], reto: 8
      },
      {
        lugar: "Luxemburgo", pais: "Luxemburgo", fondo: "luxemburgo", suelo: "adoquin",
        dato: "Luxemburgo fue uno de los seis países que fundaron lo que hoy es la Unión Europea.",
        objetivo: "Dos estrellas en la muralla. Hazlo con un Repetir.",
        mapa: ["XXXXXX", "P.E..E", "XXXXXX"], dir: 0,
        bloques: ["avanzar", "girar", "repetir"], reto: 2
      },
      {
        lugar: "Torre Eiffel", pais: "Francia", fondo: "paris", suelo: "adoquin",
        dato: "La Torre Eiffel se construyó en 1889 y tiene más de 18.000 piezas de hierro.",
        objetivo: "Nuevo: los EVENTOS. El programa principal ya está puesto. Añade «Cuando pise una placa» y dile a Pini que gire.",
        mapa: ["P...Q", "XXXX.", "XXXX.", "G.E.Q"], dir: 0,
        bloques: ["girar"], eventos: ["placa"], fijo: "hasta-avanzar", reto: 2
      },
      {
        lugar: "Venecia", pais: "Italia", fondo: "venecia", suelo: "adoquin",
        dato: "Venecia está construida sobre 118 islas unidas por más de 400 puentes.",
        objetivo: "Cada vez que haya agua delante, Pini tiene que hacer un puente. Programa el evento.",
        mapa: ["AAAAAAAA", "P.A.EA.G", "AAAAAAAA"], dir: 0,
        bloques: ["girar", "romper", "colocar"], eventos: ["agua", "placa"], fijo: "hasta-avanzar", reto: 2
      },
      {
        lugar: "Bosque de Viena", pais: "Austria", fondo: "viena", suelo: "hierba",
        dato: "En Viena vivieron Mozart y Beethoven. Su noria gigante del Prater tiene más de 100 años.",
        objetivo: "Tres eventos a la vez: gira en las placas, rompe los árboles que te cortan el paso y siembra en cada surco que pises.",
        mapa: ["TTGEQT", "TTTTTT", "TTTT.T", "PSTSQT", "TTTTTT"], dir: 0,
        bloques: ["girar", "romper", "colocar", "plantar"], eventos: ["placa", "arbol", "surco", "agua"], fijo: "hasta-avanzar", reto: 6
      },
      {
        lugar: "Partenón", pais: "Grecia", fondo: "atenas", suelo: "arena",
        dato: "El Partenón de Atenas es un templo de hace 2.400 años dedicado a la diosa Atenea.",
        objetivo: "Ahora escribes tú el programa principal: Repetir hasta llegar → Avanzar, y el evento de las placas.",
        mapa: ["P...Q", "GXXX.", ".XXX.", "Q.E.Q"], dir: 0,
        bloques: ["avanzar", "girar", "repetir", "hasta"], eventos: ["placa", "estrella"], reto: 4
      },
      {
        lugar: "Puente de Carlos", pais: "Chequia", fondo: "praga", suelo: "adoquin",
        dato: "El Puente de Carlos de Praga cruza el río Moldava y tiene 30 estatuas.",
        objetivo: "Placas y agua: dos eventos y un programa principal muy corto.",
        mapa: ["P.A.Q", "XXXX.", "XXXXA", "XXXX.", "GEA.Q"], dir: 0,
        bloques: ["avanzar", "girar", "colocar", "romper", "repetir", "hasta"], eventos: ["placa", "agua", "arbol"], reto: 6
      },
      {
        lugar: "Etna", pais: "Italia (Sicilia)", fondo: "etna", suelo: "roca",
        dato: "El Etna, en Sicilia, es el volcán activo más alto de Europa: mide unos 3.300 metros.",
        objetivo: "Cuando recojas la estrella, gira; cuando haya lava delante, enfríala con Colocar.",
        mapa: ["RRRRG", "RRRR.", "RRRRL", "P.L.E"], dir: 0,
        bloques: ["avanzar", "girar", "colocar", "romper", "repetir", "hasta"], eventos: ["estrella", "lava", "placa"], reto: 6
      },
      {
        lugar: "Nyhavn", pais: "Dinamarca", fondo: "copenhague", suelo: "adoquin",
        dato: "Nyhavn es el puerto de Copenhague con casas de colores. Allí vivió Hans Christian Andersen.",
        objetivo: "Al coger una estrella, si no hay camino delante, Pini da media vuelta. Usa un Si dentro del evento.",
        mapa: ["XXXXXX", "GEP..E", "XXXXXX"], dir: 0,
        bloques: ["avanzar", "girar", "repetir", "sisino", "hasta"], eventos: ["estrella", "placa"], conds: ["camino", "agua", "arbol"], reto: 6
      },
      {
        lugar: "Parlamento Europeo", pais: "Francia (Estrasburgo)", fondo: "estrasburgo", suelo: "adoquin",
        dato: "En Estrasburgo se reúne el Parlamento Europeo, donde se sientan representantes de todos los países de la UE.",
        objetivo: "¡La última estrella! Usa todos los eventos que necesites: placas, agua y árboles.",
        mapa: ["P.T.A.Q", "XXXXXX.", "XXXXXXA", "GE.T..Q"], dir: 0,
        bloques: ["avanzar", "girar", "colocar", "romper", "repetir", "si", "hasta"], eventos: ["placa", "agua", "arbol", "lava", "estrella"], conds: ["camino", "agua", "arbol"], reto: 8
      }
    ]
  },
  {
    id: "pc3",
    nombre: "PiniCraft: Viaje acuático",
    resumen: "Pini se pone las gafas de buceo y recorre los mares de Europa: perlas, algas gigantes, simas y fumarolas. Bucles dentro de bucles, «si / si no», «repetir mientras» y eventos. Es la aventura del sobresaliente.",
    indicador: "3.2.5",
    tema: "mar",
    fin: "¡Has recorrido los mares de Europa de punta a punta!",
    niveles: [
      {
        lugar: "Cabo de Gata", pais: "España (Almería)", fondo: "cabogata", suelo: "mar",
        dato: "El fondo marino de Cabo de Gata es reserva marina: allí viven praderas de posidonia, meros y pulpos.",
        objetivo: "Primera inmersión: recoge las 3 perlas y entra en el portal de burbujas. Usa Repetir para no poner tantos Avanzar.",
        mapa: ["P.N.N.N", "XXXXXX.", "XXXXXXG"], dir: 0,
        bloques: ["avanzar", "girar", "repetir"], reto: 5
      },
      {
        lugar: "Islas Cíes", pais: "España (Galicia)", fondo: "cies", suelo: "mar",
        dato: "Las Islas Cíes forman parte del Parque Nacional de las Islas Atlánticas. Su playa de Rodas tiene arena blanquísima.",
        objetivo: "Baja la escalera de rocas submarinas recogiendo perlas. ¿Qué 4 bloques se repiten?",
        mapa: ["P.XXX", "XN.XX", "XXN.X", "XXXN.", "XXXXG"], dir: 0,
        bloques: ["avanzar", "girar", "repetir"], reto: 5
      },
      {
        lugar: "Azores", pais: "Portugal", fondo: "azores", suelo: "mar",
        dato: "En las islas Azores, en mitad del Atlántico, se pueden ver ballenas y delfines casi todo el año.",
        objetivo: "Da la vuelta al arrecife y recoge todas las perlas. Necesitas un Repetir DENTRO de otro Repetir.",
        mapa: ["PNNN", "NXXN", "NXXN", "NNNN"], dir: 0,
        bloques: ["avanzar", "girar", "repetir"], reto: 4
      },
      {
        lugar: "Posidonia de Formentera", pais: "España (Baleares)", fondo: "formentera", suelo: "mar",
        dato: "La pradera de posidonia entre Ibiza y Formentera es uno de los seres vivos más grandes y antiguos del planeta.",
        objetivo: "Las algas gigantes cortan el paso y hay 2 huecos sin posidonia. Dentro de un Repetir: si hay un alga delante, Romper; Avanzar; y Plantar (solo planta donde hay hueco).",
        mapa: ["XXXXXXXXX", "P.T.ST.SG", "XXXXXXXXX"], dir: 0,
        bloques: ["avanzar", "girar", "romper", "plantar", "repetir", "si"], conds: ["arbol", "camino", "agua"], reto: 5
      },
      {
        lugar: "Bosque de laminarias", pais: "Francia (Bretaña)", fondo: "bretana", suelo: "mar",
        dato: "En la costa de Bretaña están los bosques de algas laminarias más grandes de Europa: ¡algunas miden más de 3 metros!",
        objetivo: "Recoge 3 algas: están encima del camino. Mete los giros DENTRO del Repetir.",
        mapa: ["XTXTXTX", "P.....G", "XXXXXXX"], dir: 0, madera: 3,
        bloques: ["avanzar", "girar", "romper", "repetir"], reto: 6
      },
      {
        lugar: "Gruta Azul de Capri", pais: "Italia", fondo: "capri", suelo: "mar",
        dato: "En la Gruta Azul de Capri la luz del sol entra por debajo del agua y lo tiñe todo de azul brillante.",
        objetivo: "Nuevo: Repetir hasta llegar. Si hay una sima delante, tápala con Colocar; si no, Avanzar.",
        mapa: ["XXXXXXXXX", "P.A.AA.AG", "XXXXXXXXX"], dir: 0,
        bloques: ["avanzar", "girar", "colocar", "repetir", "si", "sisino", "hasta"], conds: ["agua", "camino", "arbol"], reto: 4
      },
      {
        lugar: "Grieta de Silfra", pais: "Islandia", fondo: "silfra", suelo: "mar",
        dato: "Silfra es una grieta entre dos placas de la Tierra: buceando puedes tocar América con una mano y Europa con la otra.",
        objetivo: "Nuevo bloque: «Repetir mientras hay camino delante». Los pasillos de la grieta miden distinto: avanza mientras puedas y gira a la derecha.",
        mapa: ["P.....", "XXXXX.", ".NNGX.", ".XXXX.", "......"], dir: 0,
        bloques: ["avanzar", "girar", "repetir", "mientras"], conds: ["camino", "roca", "agua"], reto: 4
      },
      {
        lugar: "Volcán Kolumbo", pais: "Grecia (Santorini)", fondo: "santorini", suelo: "mar",
        dato: "Kolumbo es un volcán submarino junto a Santorini. Sus fumarolas echan agua caliente llena de burbujas.",
        objetivo: "Fumarolas, simas y algas mezcladas. Piensa al revés: si hay camino, Avanzar; si no… ¿qué dos bloques lo arreglan todo?",
        mapa: ["XXXXXXXXXXX", "P.LAT.LTA.G", "XXXXXXXXXXX"], dir: 0,
        bloques: ["avanzar", "girar", "romper", "colocar", "repetir", "si", "sisino", "hasta", "mientras"], conds: ["camino", "agua", "lava", "arbol"], reto: 5
      },
      {
        lugar: "Islas Lofoten", pais: "Noruega", fondo: "lofoten", suelo: "mar",
        dato: "Junto a las islas Lofoten, en invierno, llegan bancos enormes de bacalao y detrás vienen las orcas.",
        objetivo: "Eventos con condición: en cada placa Pini gira a la derecha, pero si después tiene una roca delante, da media vuelta.",
        mapa: ["P..QXXX", "XXX.XXX", "XXX.XXX", "XXRQ.EG"], dir: 0,
        bloques: ["avanzar", "girar", "repetir", "si", "sisino", "hasta", "mientras"], eventos: ["placa", "estrella"], conds: ["roca", "camino", "agua"], reto: 7
      },
      {
        lugar: "Estrecho de Gibraltar", pais: "España", fondo: "gibraltar", suelo: "mar",
        dato: "Por el Estrecho de Gibraltar el agua del Atlántico entra en el Mediterráneo. Solo 14 km separan Europa de África.",
        objetivo: "Reto final: recorre el laberinto con «Repetir mientras» y usa eventos para las algas y las simas que te encuentres.",
        mapa: ["P.T.A..", "XXXXXX.", ".NEGXX.", ".XXXXXA", "...T..."], dir: 0,
        bloques: ["avanzar", "girar", "romper", "colocar", "repetir", "si", "sisino", "hasta", "mientras"], eventos: ["arbol", "agua", "lava", "placa"], conds: ["camino", "arbol", "agua"], reto: 8
      }
    ]
  }
];

// PINICRAFT FÁCIL (23-dic-2026): para el alumnado con adaptación curricular de 5.º (window.ADAPTADO, js/adaptacion.js).
// Una sola aventura de 10 pantallas cortas que recorre las tres: bosque (Aventurero), estrellas y puentes (El viaje
// del héroe) y fondo del mar (Viaje acuático). Bloques: Avanzar, Girar, Romper, Colocar y, al final, Repetir.
// Textos cortos de nivel de 1.º (se pueden escuchar con 🔊). ind = indicador de cada pantalla (mismos códigos que 5.º,
// con el texto fácil de INDICADORES_AC). Sin tope de nota. Se abre con la SA2, como el PiniCraft normal.
// Cada pantalla está comprobada con el motor (la solución corta está en js/pistas-pinicraft.js, «pcf»).
window.PINICRAFT_AC = [
  {
    id: "pcf",
    nombre: "PiniCraft fácil",
    resumen: "Diez pantallas cortas por el bosque, los monumentos y el fondo del mar. Usa las flechas para llegar al portal.",
    indicador: "3.2.4",
    fin: "¡Has terminado PiniCraft fácil!",
    niveles: [
      { lugar: "Bosque de Irati", pais: "España", fondo: "irati", suelo: "hierba", ind: "3.2.4", dir: 0, bloques: ["avanzar"], reto: 4,
        mapa: ["XXXXX", "P...G", "XXXXX"], objetivo: "Pulsa ⬆️ Avanzar 4 veces y llega al portal.", dato: "Irati es un bosque muy grande de Navarra." },
      { lugar: "Selva Negra", pais: "Alemania", fondo: "selvanegra", suelo: "hierba", ind: "3.2.4", dir: 0, bloques: ["avanzar"], reto: 3,
        mapa: ["XXXX", "PNNG", "XXXX"], objetivo: "Recoge las 2 piñas 🌰 y llega al portal.", dato: "La Selva Negra tiene muchos árboles." },
      { lugar: "Alpes", pais: "Suiza", fondo: "alpes", suelo: "nieve", ind: "3.2.4", dir: 0, bloques: ["avanzar", "girar"], reto: 4,
        mapa: ["P.X", "X.X", "XGX"], objetivo: "Avanza, gira a la derecha ↪️ y baja hasta el portal.", dato: "En los Alpes hay montañas con nieve." },
      { lugar: "Tierras Altas", pais: "Escocia (Reino Unido)", fondo: "highlands", suelo: "hierba", ind: "3.2.4", dir: 0, bloques: ["avanzar", "girar"], reto: 5,
        mapa: ["XXG", "XX.", "PN."], objetivo: "Recoge la piña 🌰, gira a la izquierda ↩️ y sube al portal.", dato: "En Escocia hay castillos y lagos." },
      { lugar: "Toscana", pais: "Italia", fondo: "toscana", suelo: "hierba", ind: "3.2.5", dir: 0, bloques: ["avanzar", "girar", "romper"], reto: 4,
        mapa: ["XXXX", "P.TG", "XXXX"], objetivo: "¡Un árbol! Ponte delante y usa ⛏ Romper.", dato: "En la Toscana hay campos y colinas." },
      { lugar: "Venecia", pais: "Italia", fondo: "venecia", suelo: "adoquin", ind: "3.2.5", dir: 0, bloques: ["avanzar", "girar", "colocar"], reto: 5,
        mapa: ["XXXXX", "P.AEG", "XXXXX"], objetivo: "¡Agua! Usa 🧱 Colocar para hacer un puente. Coge la estrella ⭐.", dato: "Venecia tiene canales en vez de calles." },
      { lugar: "Atenas", pais: "Grecia", fondo: "atenas", suelo: "arena", ind: "3.2.5", dir: 0, bloques: ["avanzar", "girar", "romper", "colocar"], reto: 6,
        mapa: ["PTE", "XX.", "XXG"], objetivo: "Rompe el árbol ⛏, coge la estrella ⭐, gira ↪️ y llega al portal.", dato: "En Atenas está el Partenón, un templo muy antiguo." },
      { lugar: "Cabo de Gata", pais: "España", fondo: "cabogata", suelo: "mar", tema: "mar", ind: "3.2.4", dir: 0, bloques: ["avanzar", "repetir"], reto: 2,
        mapa: ["XXXXXXX", "P.....G", "XXXXXXX"], objetivo: "Bajo el mar: mete ⬆️ Avanzar dentro de 🔁 Repetir 6 veces.", dato: "En Cabo de Gata el mar es muy limpio." },
      { lugar: "Islas Azores", pais: "Portugal", fondo: "azores", suelo: "mar", tema: "mar", ind: "3.2.4", dir: 0, bloques: ["avanzar", "girar", "repetir"], reto: 5,
        mapa: ["PNN", "XXN", "XXG"], objetivo: "Recoge las 3 perlas 🦪, gira ↪️ y llega al portal de burbujas.", dato: "Las Azores son islas en medio del océano." },
      { lugar: "Estrecho de Gibraltar", pais: "España", fondo: "gibraltar", suelo: "mar", tema: "mar", ind: "3.2.5", dir: 0, bloques: ["avanzar", "girar", "romper", "colocar", "repetir"], reto: 7,
        mapa: ["XXXXXX", "P.T.AG", "XXXXXX"], objetivo: "Reto final: rompe el alga ⛏, tapa la sima 🧱 y llega al portal.", dato: "Desde Gibraltar se ve África." }
    ]
  }
];
