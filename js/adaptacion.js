/*
  ADAPTACIÓN CURRICULAR (alumnado con ACI marcado en el panel del profe)
  -----------------------------------------------------------------------
  Si el alumno que ha entrado tiene adaptación (lo marca el profe en su ficha), esta hoja cambia los contenidos
  ANTES de que se pinten las pantallas:
  - Indicadores: los mismos números (mismo criterio de evaluación) adaptado a lo que hace en la app, con el nivel
    de logro de la programación de TIAC de 1.º de Primaria. Así las notas van a las mismas columnas de la hoja.
  - Crea: un texto corto con la información ya buscada y preguntas que se responden con una o dos palabras.
  - Programa: niveles cortos solo con flechas (delante, atrás, girar y saltar), con botones grandes.
  - Robótica: robot de flechas y SPIKE Essential y SPIKE Prime con bloques de iconos, con diez retos progresivos adaptados (Prime pide 🔁 Repetir en algunos).
  - Piensa: cada parada es una lectura de 2-3 líneas, un vídeo y un juego de «bien o mal» (piensa/facil.html); ITV, Contraseñas,
    Cartero, Bandeja, Netiqueta y Detectives tienen además misiones con voz, vídeos con pregunta tipo test y autoevaluación.
  Todos los textos tienen un botón 🔊 para escucharlos.
  Puedes cambiar cualquier texto aquí (o con «Editar textos» del panel del profe).
*/
(function () {
  "use strict";
  let s = null;
  try { s = JSON.parse(localStorage.getItem("rumbo-sesion-alumno") || "null"); } catch (e) {}
  const ADAPTADO = !!(s && s.adaptado);
  window.ADAPTADO = ADAPTADO;

  /* ---------- Indicadores adaptados (mismo número = mismo criterio) ----------
     Cada texto dice lo que hace en la app el alumnado con adaptación (Crea con ficha, Programa y Robótica con
     flechas, Piensa fácil), con el nivel de logro de la programación de TIAC de 1.º (entre paréntesis, el
     indicador de 1.º en que se basa). Los que no tienen actividad en la app se evalúan en clase. */
  window.INDICADORES_AC = {
    "5º": {
      "1.1.1": "Busca, con ayuda, la capital, el idioma y cómo se dice «hola» en la ficha de su país (la lee o la escucha con 🔊) y lo escribe en Crea.", // 1.º 1.1.1
      "1.1.2": "Encuentra, con ayuda, un dato de reciclaje (papel o plástico) y lo escribe con una o dos palabras o un número.", // 1.º 1.1.1-1.1.2
      "1.1.3": "Dice, con ayuda, si algo de internet es verdad o mentira y pregunta a un adulto cuando no lo sabe.", // 1.º 1.1.1
      "1.1.4": "Reconoce el icono del navegador y lo abre, y no pulsa anuncios ni premios trampa.", // 1.º 1.1.3
      "1.1.5": "Escucha con 🔊 cómo se dice «hola» en la lengua de su país, lo repite y lo escribe.", // 1.º 1.1.1
      "1.2.1": "Guarda su ficha o su trabajo en la carpeta indicada, con ayuda.", // 1.º 1.2.1
      "1.2.2": "Abre una carpeta del ordenador y encuentra su archivo, con ayuda.", // 1.º 1.2.1
      "1.2.3": "Guarda y vuelve a abrir su archivo en OneDrive, con ayuda.", // 1.º 1.2.2
      "2.1.1": "Envía, con ayuda, un correo sencillo que empieza con «Hola» y termina con «Adiós».", // 1.º 2.1.2
      "2.1.2": "Escribe con respeto (saluda, dice «por favor» y «gracias», no grita en mayúsculas) y deja, con ayuda, una palabra amable en el blog.", // 1.º 2.1.1
      "2.1.3": "Ante un mensaje de internet dice si parece verdad o mentira y no lo reenvía sin preguntar a un adulto.", // 1.º 2.1.1
      "2.1.4": "Se comunica en Teams con ayuda, saludando y escribiendo con respeto.", // 1.º 2.1.1
      "2.2.1": "Adjunta, con ayuda, su ficha o su trabajo a un correo electrónico.", // 1.º 2.1.4
      "2.2.2": "Escanea con ayuda el código QR del cartel y mira lo que aparece.", // 1.º 5.1.2
      "2.2.3": "Comparte su frase o su grabación con el docente o su equipo en Teams, con ayuda.", // 1.º 2.1.3
      "2.3.1": "Escribe su nombre y un dato de su país en el documento del equipo sin borrar lo de los demás.", // 1.º 3.1.1
      "2.3.2": "Dice o escribe su frase (capital y «hola») para el guion del pódcast del equipo.", // 1.º 3.1.1
      "3.1.1": "Escribe palabras o frases cortas en su ficha o en un correo siguiendo un modelo.", // 1.º 3.1.1
      "3.1.2": "Escribe, con ayuda, un número de reciclaje en una casilla de la tabla.", // 1.º 3.1.1
      "3.1.3": "Hace un cartel sencillo («Europa cuida») con una palabra y un dibujo, siguiendo un modelo.", // 1.º 3.1.2
      "3.1.4": "Graba con ayuda su frase con su voz (botón rojo ⏺️ y parar ⏹️) y la escucha.", // 1.º 3.1.1
      "3.2.1": "Pone flechas en orden para que Pini llegue a la bandera en las primeras pantallas de Programa (Madrid, Lisboa, París y Roma).", // 1.º 3.2.1
      "3.2.2": "Ordena flechas, giros y saltos para llegar a la bandera y recoger los sellos ⭐ (pantallas 5 a 10 de Programa) y prueba su programa.", // 1.º 3.2.1
      "3.2.3": "Programa el robot con flechas (adelante, atrás y girar) para ir de un país a otro del tapete (retos 1 a 4 de Robótica).", // 1.º 3.2.2
      "3.2.4": "Hace con ayuda un camino largo con flechas y lo repite hasta conseguirlo.", // 1.º 3.2.1
      "3.2.5": "Elige con ayuda qué hacer si hay algo en el camino (saltar o girar) y lo prueba.", // 1.º 5.1.2
      "3.2.6": "Programa con flechas un viaje del robot por varios países en orden (retos 5 a 10 de Robótica) y lo vuelve a probar si se equivoca.", // 1.º 3.2.2
      "3.2.7": "Ve su nombre en la micro:bit con ayuda.", // 1.º 3.2.1
      "3.2.8": "Agita la micro:bit y mira qué pasa, con ayuda.", // 1.º 3.2.1
      "3.2.9": "Hace que el robot SPIKE (Essential o Prime) vaya adelante, atrás y gire en el tapete con bloques de dibujos, con ayuda.", // 1.º 3.2.2
      "3.3.1": "Utiliza en su ficha o su correo imágenes con licencia Creative Commons que le da el docente.", // 1.º 3.3.1
      "3.3.2": "Usa en su cartel un dibujo o una imagen de las que le da el docente.", // 1.º 3.3.1
      "3.3.3": "Usa en su grabación una música que le da el docente.", // 1.º 3.3.1
      "3.3.4": "Participa con ayuda en el grupo de radio diciendo una frase corta.", // 1.º 2.1.1
      "3.4.1": "Reconoce, con ayuda, si una imagen se puede usar libremente (símbolo CC).", // 1.º 3.3.2
      "3.4.2": "Reconoce el símbolo CC en su grabación o en un trabajo, con ayuda.", // 1.º 3.3.2
      "4.1.1": "Memoriza su contraseña, sabe que es secreta y no la dice a nadie.", // 1.º 4.1.1-4.1.2
      "4.1.2": "Cierra sesión al terminar (botón «Salir» de la app) y al dejar el dispositivo.", // 1.º 4.1.3
      "4.1.3": "Busca el candado 🔒 en la web y no pulsa «¡Has ganado un premio!», con ayuda.", // 1.º 4.2.1
      "4.1.4": "Abre solo los correos de personas que conoce (su profe) y avisa a un adulto si uno es raro.", // 1.º 4.2.1
      "4.2.1": "Pide ayuda a un adulto cuando sale un aviso en la pantalla.", // 1.º 4.2.1
      "4.2.2": "Sabe que no debe dar su nombre, dónde vive ni su teléfono en internet, y usa un apodo o un dibujo.", // 1.º 4.2.1
      "4.2.3": "Si algo de internet le hace sentir mal, no contesta y se lo cuenta a un adulto.", // 1.º 4.2.2
      "4.3.1": "Usa los dispositivos de forma segura: sube o baja el sonido y el brillo y pide ayuda si algo falla.", // 1.º 4.2.1
      "4.3.2": "Nombra la pantalla, el teclado y el ratón.", // 1.º 4.2.1
      "4.3.3": "No abre correos ni archivos de personas que no conoce y nunca da su contraseña por correo.", // 1.º 4.1.2
      "4.3.4": "Usa los dispositivos de forma responsable: se sienta bien, descansa de la pantalla y cuida el material.", // 1.º 4.2.2
      "5.1.1": "Abre la aplicación que indica el docente desde su icono.", // 1.º 5.1.3
      "5.1.2": "Elige, con ayuda, la aplicación correcta entre dos iconos (tabla o cartel).", // 1.º 5.1.3
      "5.1.3": "Elige con ayuda un botón o sensor de la micro:bit.", // 1.º 5.1.2
      "5.2.1": "Cuando Pini o el robot no llegan a la bandera, cambia una flecha y lo vuelve a probar hasta conseguirlo.", // 1.º 5.1.2
      "5.2.2": "Si el ordenador no funciona, avisa al docente o prueba a cerrar y volver a abrir la aplicación.", // 1.º 5.1.1
      "5.2.3": "Cuando sale un error, lo vuelve a intentar con ayuda.", // 1.º 5.1.1
      "5.2.4": "Prueba otra vez su programa cuando no sale.", // 1.º 5.1.2
      "5.3.1": "Espera su turno con el robot y deja trabajar al compañero.", // 1.º 4.2.2
      "5.3.2": "Mira en su pasaporte las caras sonrientes que ha conseguido.", // 1.º 5.1.2
      "5.3.3": "Enseña a un compañero lo que ha hecho." // 1.º 2.1.1
    }
  };

  // Autoevaluación de Programa y Robótica con frases sencillas (las ve la alumna y el profe en su ficha).
  window.AUTOEVAL_AC = {
    "5º": {
      "3.2.1": "Sé poner flechas en orden para que Pini llegue a la bandera.",
      "3.2.2": "Sé usar flechas, giros y saltos y probar mi programa.",
      "3.2.3": "Sé programar el robot con flechas para llegar a un país.",
      "3.2.6": "Sé llevar el robot por varios países y, si se equivoca, cambio la flecha y lo pruebo otra vez.",
      "3.2.9": "Sé hacer que el robot vaya adelante y atrás."
    }
  };

  /* ---------- Fichas de países para Crea (información ya buscada) ---------- */
  const PAISES = {
    Francia: { flag: "🇫🇷", capital: "París", idioma: "francés", hola: "Bonjour", monumento: "la Torre Eiffel", colores: "azul, blanco y rojo", bici: "Mucha gente va en bici al trabajo.", recicla: "Separan la basura en contenedores de colores." },
    Italia: { flag: "🇮🇹", capital: "Roma", idioma: "italiano", hola: "Ciao", monumento: "el Coliseo", colores: "verde, blanco y rojo", bici: "En muchas ciudades hay carril bici.", recicla: "Reciclan el vidrio en el contenedor verde." },
    Portugal: { flag: "🇵🇹", capital: "Lisboa", idioma: "portugués", hola: "Olá", monumento: "la Torre de Belém", colores: "verde y rojo", bici: "En Lisboa hay bicicletas para alquilar.", recicla: "Reciclan el papel en el contenedor azul." },
    Alemania: { flag: "🇩🇪", capital: "Berlín", idioma: "alemán", hola: "Hallo", monumento: "la Puerta de Brandeburgo", colores: "negro, rojo y amarillo", bici: "Muchos niños van al cole en bici.", recicla: "Devuelven las botellas en la tienda." }
  };
  window.PAISES_AC = PAISES;
  // Cada reto de Crea adaptado: mismo SA, sesión, título e indicadores que el original (para que el profe ponga la nota
  // en la misma columna), con un título fácil, pasos con dibujos, la ficha ya buscada y preguntas de 1 o 2 palabras.
  // En los textos, {capital}, {idioma}… se cambian por los datos del país que elige la alumna.
  window.CREA_AC = {
    "5º": {
      "SA1-S1": {
        facil: "Mi país", pasos: ["👀 Mira la ficha de tu país.", "🔊 Escucha la ficha.", "✏️ Escribe la palabra que falta."],
        ficha: "{flag} Mi país es {pais}. La capital es {capital}. En {pais} hablan {idioma}. Para decir hola dicen «{hola}».",
        preguntas: [["¿Cuál es la capital?", "capital"], ["¿Qué idioma hablan?", "idioma"], ["¿Cómo dicen hola?", "hola"]]
      },
      "SA1-S2": {
        facil: "Un correo al consulado", pasos: ["📄 Guarda tu ficha con tu profe.", "📧 Escribe un correo corto.", "✏️ Responde aquí."],
        ficha: "{flag} El correo dice: «Hola. Me llamo … Mi país es {pais}. Adiós». Lo mandamos al consulado de {pais}.",
        preguntas: [["¿Qué palabra va al empezar el correo?", "=hola"], ["¿Qué palabra va al terminar?", "=adiós|adios"], ["¿Cuál es tu país?", "pais"]]
      },
      "SA2-S1": {
        facil: "Mi cartel: Europa cuida", pasos: ["🎨 Haz un cartel en Canva con tu profe.", "🖼️ Pon un dibujo.", "✏️ Escribe una palabra."],
        ficha: "🌍 Para cuidar Europa: 💡 apaga la luz y 🚰 cierra el grifo.",
        preguntas: [["¿Qué apagamos?", "=luz|la luz"], ["¿Qué cerramos?", "=grifo|el grifo"]]
      },
      "SA2-S2": {
        facil: "Reciclamos en el cole", pasos: ["👀 Mira la ficha.", "🔊 Escucha la ficha.", "✏️ Escribe una palabra."],
        ficha: "♻️ En el cole separamos 📄 el papel y el cartón y 🧴 los plásticos en el punto limpio. 🍎 Los restos de fruta y verdura van a la compostadora.",
        preguntas: [["¿Qué separamos además del plástico?", "=papel|carton|el papel|el carton"], ["¿Dónde echamos los restos de fruta?", "=compostadora|la compostadora|compost"]]
      },
      "SA3-S1": {
        facil: "Mi frase del pódcast", pasos: ["👀 Mira la ficha.", "🔊 Escucha la ficha.", "✏️ Escribe una palabra."],
        ficha: "{flag} Mi frase para el pódcast: «Hola, soy de {pais}. La capital es {capital}. Allí dicen «{hola}»».",
        preguntas: [["¿Cuál es la capital?", "capital"], ["¿Cómo dicen hola?", "hola"]]
      },
      "SA3-S2": {
        facil: "Grabo mi voz", pasos: ["🎙️ Con tu profe, graba tu frase.", "🔊 Escucha tu grabación.", "✏️ Responde aquí."],
        ficha: "🎙️ Para grabar: pulsa el botón rojo ⏺️, di tu frase y pulsa parar ⏹️.",
        preguntas: [["¿De qué color es el botón para grabar?", "=rojo"], ["¿Qué dices en la grabación?", "=hola|mi frase|frase"]]
      }
    }
  };

  /* ---------- Programa: niveles cortos solo con flechas ---------- */
  // Las 10 ciudades de la aventura 1, en el mismo orden (así cada pantalla va a la misma columna de la hoja y lleva
  // el mismo indicador). Bloques: avanzar, atras, izq, der, saltar. Cada reto está comprobado: se puede hacer con esos bloques.
  window.AVENTURAS_AC = [{
    nombre: "Mi viaje con flechas", resumen: "Diez pantallas con flechas para llegar a la bandera.",
    niveles: [
      { ciudad: "Madrid", pais: "España", suelo: "#e3c99a", bandera: { o: "h", c: ["#c60b1e", "#ffc400", "#c60b1e"], w: [1, 2, 1] },
        dato: "Madrid es la capital de España.", objetivo: "Pulsa la flecha ⬆️ tres veces y luego ▶ Ejecutar.", mapa: ["XXXX", "P..G", "XXXX"], dir: 0, bloques: ["avanzar"], reto: 3 },
      { ciudad: "Lisboa", pais: "Portugal", suelo: "#e8dcc2", bandera: { o: "v", c: ["#046a38", "#da291c"], w: [2, 3] },
        dato: "Lisboa tiene tranvías amarillos.", objetivo: "La bandera está detrás. Usa la flecha ⬇️ atrás.", mapa: ["XXXX", "G..P", "XXXX"], dir: 0, bloques: ["avanzar", "atras"], reto: 3 },
      { ciudad: "París", pais: "Francia", suelo: "#d8d2c4", bandera: { o: "v", c: ["#0055a4", "#ffffff", "#ef4135"], w: [1, 1, 1] },
        dato: "En París está la Torre Eiffel.", objetivo: "Avanza, gira ↪️ y avanza.", mapa: ["P.", "X.", "XG"], dir: 0, bloques: ["avanzar", "atras", "der"], reto: 4 },
      { ciudad: "Roma", pais: "Italia", suelo: "#e6c7a1", bandera: { o: "v", c: ["#009246", "#ffffff", "#ce2b37"], w: [1, 1, 1] },
        dato: "En Roma está el Coliseo.", objetivo: "¡Una maleta! Usa ⤴️ saltar.", mapa: ["XXXXX", "P.B.G", "XXXXX"], dir: 0, bloques: ["avanzar", "atras", "saltar"], reto: 3 },
      { ciudad: "Berlín", pais: "Alemania", suelo: "#d4d4cc", bandera: { o: "h", c: ["#000000", "#dd0000", "#ffce00"], w: [1, 1, 1] },
        dato: "En Berlín está la Puerta de Brandeburgo.", objetivo: "Avanza y gira ↩️ a la izquierda.", mapa: ["XXG", "XX.", "P.."], dir: 0, bloques: ["avanzar", "atras", "izq", "der"], reto: 5 },
      { ciudad: "Ámsterdam", pais: "Países Bajos", suelo: "#d9c3a5", bandera: { o: "h", c: ["#ae1c28", "#ffffff", "#21468b"], w: [1, 1, 1] },
        dato: "Ámsterdam tiene muchos canales.", objetivo: "Salta ⤴️ el canal y después gira ↪️.", mapa: ["P.W.", "XXX.", "XXXG"], dir: 0, bloques: ["avanzar", "atras", "izq", "der", "saltar"], reto: 5 },
      { ciudad: "Bruselas", pais: "Bélgica", suelo: "#ddd6c8", bandera: { o: "v", c: ["#000000", "#fdda24", "#ef3340"], w: [1, 1, 1] },
        dato: "En Bruselas hay mucho chocolate.", objetivo: "Recoge el sello ⭐ y llega a la bandera.", mapa: ["P.S.", "XXX.", "XXXG"], dir: 0, bloques: ["avanzar", "atras", "izq", "der", "saltar"], reto: 6 },
      { ciudad: "Londres", pais: "Reino Unido", suelo: "#d6d3cb", bandera: { uk: true },
        dato: "En Londres está el Big Ben, un reloj muy grande.", objetivo: "Gira ↪️ para bajar y gira ↩️ para recoger el sello ⭐.", mapa: ["P.XX", "X.XX", "X.SG"], dir: 0, bloques: ["avanzar", "atras", "izq", "der", "saltar"], reto: 7 },
      { ciudad: "Zúrich", pais: "Suiza", suelo: "#dfe3d6", bandera: { suiza: true },
        dato: "En Suiza hay montañas muy altas con nieve.", objetivo: "Salta ⤴️ la maleta, gira ↩️ y sube a por el sello ⭐.", mapa: ["XXXG", "XXXS", "P.B.", "XXXX"], dir: 0, bloques: ["avanzar", "atras", "izq", "der", "saltar"], reto: 5 },
      { ciudad: "Luxemburgo", pais: "Luxemburgo", suelo: "#e2d8c8", bandera: { o: "h", c: ["#ed2939", "#ffffff", "#00a1de"], w: [1, 1, 1] },
        dato: "Luxemburgo es un país pequeño con un castillo.", objetivo: "El reto final: recoge los dos sellos ⭐, gira dos veces ↪️ y salta ⤴️ el canal.", mapa: ["P.S.", "XXX.", "XGWS"], dir: 0, bloques: ["avanzar", "atras", "izq", "der", "saltar"], reto: 8 }
    ]
  }];
  if (ADAPTADO && window.AVENTURAS) window.AVENTURAS = window.AVENTURAS_AC;

  /* ---------- Robótica: robot de flechas y diez retos progresivos ----------
     Los mismos 10 retos valen para Robot, SPIKE Essential y SPIKE Prime adaptados (bloques de iconos).
     En SPIKE Prime (coche de 4 ruedas, 2-dic) los retos con exige.prime piden además un bloque 🔁 Repetir. */
  window.RETOS_ROB_AC = [
    { titulo: "Hasta Italia", texto: "Ve de España a Italia con la flecha adelante.", inicio: ["A5", "E"], metas: [["D5", "Italia"]] },
    { titulo: "Vuelta a España", texto: "Vuelve a España con la flecha atrás.", inicio: ["D5", "E"], metas: [["A5", "España"]] },
    { titulo: "Sube al Reino Unido", texto: "Sube hasta el Reino Unido.", inicio: ["B5", "N"], metas: [["B3", "Reino Unido"]], exige: { prime: ["repetir"] } },
    { titulo: "Hasta Alemania", texto: "Sube una casilla, gira y llega a Alemania.", inicio: ["A5", "N"], metas: [["C4", "Alemania"]] },
    { titulo: "Francia e Italia", texto: "Visita Francia y después Italia. Sigue las paradas en orden.", inicio: ["A5", "E"], metas: [["B5", "Francia"], ["C5", "Italia"]], exige: { prime: ["repetir"] } },
    { titulo: "Dos países más", texto: "Llega a Alemania y después a Chequia.", inicio: ["B4", "E"], metas: [["C4", "Alemania"], ["D4", "Chequia"]] },
    { titulo: "Camino al norte", texto: "Visita Dinamarca y Suecia. Recuerda girar antes de avanzar.", inicio: ["C4", "N"], metas: [["C3", "Dinamarca"], ["D2", "Suecia"]], exige: { prime: ["repetir"] } },
    { titulo: "Viaje mediterráneo", texto: "Pasa por Italia y termina en Grecia.", inicio: ["A6", "E"], metas: [["C5", "Italia"], ["E6", "Grecia"]] },
    { titulo: "Hacia el este", texto: "Visita Chequia, Rumanía y Turquía por ese orden.", inicio: ["C4", "E"], metas: [["D4", "Chequia"], ["E5", "Rumanía"], ["F6", "Turquía"]], exige: { prime: ["repetir"] } },
    { titulo: "La gran aventura", texto: "El reto final: Reino Unido, Suecia, Finlandia y Grecia. ¡Tú puedes!", inicio: ["A5", "N"], metas: [["B3", "Reino Unido"], ["D2", "Suecia"], ["E1", "Finlandia"], ["E6", "Grecia"]], exige: { prime: ["repetir"] } }
  ];

  /* ---------- Piensa: lectura corta, vídeo y juego de «bien o mal» ----------
     13-dic: ITV, Contraseñas y Cartero tienen además misiones (js/piensa-facil-misiones.js),
     todos sus vídeos con pregunta tipo test y autoevaluación con caras. 23-dic: también Bandeja, Netiqueta y Detectives. */
  // juego: [dibujo, frase, true si está bien]
  window.PIENSA_AC = {
    itv: { lectura: "El ordenador tiene pantalla, teclado y ratón. Si no se oye, subimos el sonido. Si algo falla, pedimos ayuda.", video: "egTWbikmo4A",
      // 9-dic: los mismos vídeos que la ITV normal. 13-dic (pedido del profe): pregunta tipo test con dibujos, sin escribir.
      // op: [dibujo, respuesta, true si es la buena]. Las misiones de esta parada están en js/piensa-facil-misiones.js.
      videos: [
        { id: "egTWbikmo4A", t: "Las partes del ordenador", q: "¿Con qué escribimos las letras?", op: [["⌨️", "Con el teclado", true], ["🖱️", "Con el ratón", false], ["🔊", "Con los altavoces", false]] },
        { id: "4iIDYca5hck", t: "Internet y el wifi", q: "¿Para qué sirve el wifi?", op: [["🖨️", "Para imprimir", false], ["🌐", "Para entrar en internet", true], ["💡", "Para dar luz", false]] },
        { id: "5-A8mvhQG7Y", t: "La barra de tareas", q: "¿Dónde está la barra de tareas?", op: [["⌨️", "En el teclado", false], ["🖱️", "Debajo del ratón", false], ["⬇️", "Abajo en la pantalla", true]] },
        { id: "cz1zgct2ADw", t: "El explorador de archivos", q: "¿Qué vemos en el explorador de archivos?", op: [["📁", "Mis carpetas y mis archivos", true], ["🌦️", "El tiempo que hace", false], ["📺", "La tele", false]] },
        { id: "RJ3VBzttVH4", t: "Crear carpetas", q: "¿Para qué sirven las carpetas?", op: [["🍎", "Para comer", false], ["🗂️", "Para ordenar mis trabajos", true], ["⚽", "Para jugar al fútbol", false]] },
        { id: "AH9shd49T-8", t: "OneDrive", q: "¿Dónde guarda OneDrive mis trabajos?", op: [["🎒", "En la mochila", false], ["📒", "En el cuaderno", false], ["☁️", "En la nube, en internet", true]] },
        { id: "0-Qg3DFtYw8", t: "De Word a PDF", q: "¿En qué convertimos el documento de Word?", op: [["📕", "En un PDF", true], ["🖼️", "En una foto", false], ["🎵", "En una canción", false]] }
      ],
      auto: {
        "1.2.2": "Sé abrir una carpeta y encontrar mi archivo.",
        "4.3.1": "Sé subir y bajar el sonido y cuidar el ordenador.",
        "5.2.2": "Si el ordenador no funciona, pido ayuda a mi profe."
      },
      juego: [["🔊", "No se oye: subo el sonido.", true], ["🔨", "El ordenador no va: le doy un golpe.", false], ["🙋", "Algo falla: pido ayuda a mi profe.", true], ["🥤", "Pongo mi zumo encima del teclado.", false]] },
    contrasenas: { lectura: "La contraseña es secreta. No se la decimos a nadie. Solo la saben mi familia y mi profe.", video: "Cp4Tiq3LOrc",
      videos: [
        { id: "Cp4Tiq3LOrc", t: "Una contraseña segura", q: "¿Cómo es una contraseña segura?", op: [["💪", "Larga, con letras, números y símbolos", true], ["🐣", "Corta, como 1234", false], ["🐶", "El nombre de mi perro", false]] },
        { id: "dRSiu13_AUk", t: "Contraseñas fáciles de recordar", q: "¿Qué me ayuda a recordar mi contraseña?", op: [["📢", "Decírsela a todos", false], ["💭", "Una frase que solo yo sé", true], ["📝", "Pegarla en la pantalla", false]] },
        { id: "dWmPIFkRHp4", t: "¿El nombre de tu mascota?", q: "¿Uso el nombre de mi mascota como contraseña?", op: [["✅", "Sí, es muy buena idea", false], ["🤷", "Da igual", false], ["🚫", "No, es fácil de adivinar", true]] },
        { id: "Ls5AvCIbZB0", t: "La verificación en dos pasos", q: "La verificación en dos pasos es…", op: [["🔐", "Un segundo candado: un código más", true], ["🚶", "Andar dos pasos", false], ["🔓", "Quitar la contraseña", false]] },
        { id: "rHDTJQKW2y8", t: "Privacidad en internet", q: "¿Qué NO decimos nunca en internet?", op: [["🦕", "Que me gustan los dinosaurios", false], ["🏠", "Mi dirección y mi contraseña", true], ["🌈", "Mi color favorito", false]] }
      ],
      auto: {
        "4.1.1": "Sé que mi contraseña es secreta y no se la digo a nadie.",
        "4.1.2": "Al terminar, pulso «Salir» y cierro la sesión."
      },
      juego: [["🤫", "Mi contraseña es un secreto.", true], ["📢", "Digo mi contraseña a mis amigos.", false], ["🚪", "Al terminar, cierro sesión.", true], ["📝", "Escribo la contraseña en la mesa.", false]] },
    cartero: { lectura: "Un correo empieza con «Hola» y termina con «Adiós». Escribimos a quien conocemos.", video: "Kdn81wnb0gY",
      videos: [
        { id: "Kdn81wnb0gY", t: "Las partes del correo", q: "¿Qué escribimos en el «Asunto»?", op: [["🏷️", "De qué trata el correo", true], ["🏠", "Mi dirección", false], ["🔑", "Mi contraseña", false]] },
        { id: "yua4dBjMJig", t: "La carta y el correo electrónico", q: "¿Cómo llega un correo electrónico?", op: [["📮", "En un buzón de la calle", false], ["⚡", "Por internet, muy rápido", true], ["🐦", "Con una paloma", false]] },
        { id: "SrDvQCcNwWQ", t: "La netiqueta", q: "¿Cómo escribimos un correo?", op: [["🔠", "TODO EN MAYÚSCULAS", false], ["😠", "Con palabras feas", false], ["🙂", "Saludo y escribo con respeto", true]] },
        { id: "uhzV5-iFb5E", t: "Correos trampa (phishing)", q: "Te llega un correo raro de alguien que no conoces. ¿Qué haces?", op: [["🙋", "No lo abro y aviso a un adulto", true], ["👆", "Pulso el enlace", false], ["🔑", "Doy mi contraseña", false]] },
        { id: "zir9KaU-Qow", t: "Las imágenes tienen autor", q: "Si uso una imagen de otra persona…", op: [["🤫", "Digo que es mía", false], ["✍️", "Escribo quién la hizo", true], ["✂️", "La rompo", false]] }
      ],
      auto: {
        "2.1.1": "Sé escribir un correo que empieza con «Hola» y termina con «Adiós».",
        "2.2.1": "Sé poner un archivo en el correo con el clip 📎, con ayuda.",
        "3.4.1": "Sé que si una imagen tiene CC puedo usarla y escribo quién la hizo."
      },
      juego: [["👋", "Empiezo el correo con «Hola».", true], ["😠", "Escribo palabras feas.", false], ["📎", "Mi profe me ayuda a poner el archivo.", true], ["❓", "Abro un correo de alguien que no conozco.", false]] },
    // 23-dic (pedido del profe): Netiqueta, Detectives y Bandeja con misiones, vídeos con pregunta tipo test y autoevaluación, como las del 1.er trimestre.
    netiqueta: { lectura: "En internet hablamos con respeto. Saludamos, damos las gracias y no gritamos.", video: "SrDvQCcNwWQ",
      videos: [
        { id: "SrDvQCcNwWQ", t: "¿Qué es la netiqueta?", q: "¿Qué es la netiqueta?", op: [["🙂", "Normas para portarnos bien en internet", true], ["🏷️", "Una etiqueta de la ropa", false], ["⚽", "Un juego de pelota", false]] },
        { id: "B_LB6mHnjGc", t: "La netiqueta (2)", q: "Antes de enviar un mensaje…", op: [["🔠", "Lo pongo TODO EN MAYÚSCULAS", false], ["👀", "Lo leo otra vez", true], ["😡", "Pongo palabras feas", false]] },
        { id: "sLmwnRIZLqg", t: "Practica la netiqueta", q: "En un chat, ¿cómo trato a los demás?", op: [["😠", "Con gritos", false], ["🙈", "No les contesto nunca", false], ["🤝", "Como me gusta que me traten a mí", true]] },
        { id: "5q1-sqTopGc", t: "Decir las cosas sin ofender", q: "Algo te ha molestado en el chat. ¿Qué haces?", op: [["🗣️", "Lo digo con calma y con respeto", true], ["🤬", "Insulto", false], ["📢", "Lo cuento a todos para reírnos", false]] }
      ],
      auto: {
        "2.1.2": "Escribo con respeto: saludo y digo «por favor» y «gracias».",
        "2.1.4": "En el chat y en la videollamada pido turno y hablo con respeto."
      },
      juego: [["🙏", "Digo «por favor» y «gracias».", true], ["🔠", "ESCRIBO TODO EN MAYÚSCULAS PARA GRITAR.", false], ["😊", "Saludo al entrar.", true], ["🤬", "Insulto a un compañero.", false]] },
    detectives: { lectura: "En internet hay cosas de verdad y cosas de mentira. Si no lo sé, pregunto a un adulto.", video: "qMRm4UE1gOc",
      videos: [
        { id: "vcXSQHUmaKE", t: "El candado de la web", q: "¿Dónde miro si una web es segura?", op: [["🔒", "En el candado, al lado de la dirección", true], ["🎨", "En los colores de la web", false], ["🖱️", "En el ratón", false]] },
        { id: "qMRm4UE1gOc", t: "Las noticias falsas", q: "No sé si una noticia es verdad. ¿Qué hago?", op: [["📤", "La envío a todos", false], ["🙋", "Pregunto a un adulto", true], ["🤷", "Me la creo", false]] },
        { id: "SRFHgUX2sF0", t: "Reconocer noticias falsas", q: "Una noticia asusta y dice «¡Pásalo a todos!». ¿Cómo es?", op: [["✅", "Siempre es verdad", false], ["🏆", "Es un premio", false], ["🤔", "Puede ser falsa", true]] },
        { id: "rHDTJQKW2y8", t: "Mis datos son privados", q: "¿Qué NO escribo nunca en una web?", op: [["🏠", "Mi dirección y mi teléfono", true], ["🐿️", "Que me gustan las ardillas", false], ["🌈", "Mi color favorito", false]] }
      ],
      auto: {
        "1.1.4": "Conozco los botones del navegador y no pulso anuncios trampa.",
        "2.1.3": "Si no sé si algo es verdad, pregunto a un adulto y no lo reenvío.",
        "4.1.3": "Busco el candado 🔒 antes de escribir en una web."
      },
      juego: [["🙋", "No sé si es verdad: pregunto a mi profe.", true], ["🦄", "Me creo todo lo que veo.", false], ["🔒", "Busco el candado en la web.", true], ["🎁", "Pulso «¡Has ganado un premio!».", false]] },
    bandeja: { lectura: "Algunos correos son trampas. Si no conozco a quien me escribe, no lo abro y aviso a un adulto.", video: "uhzV5-iFb5E",
      videos: [
        { id: "uhzV5-iFb5E", t: "Correos trampa", q: "¿Qué te pide un correo trampa?", op: [["🔑", "Mi contraseña o mis datos", true], ["🎂", "Que tenga un buen día", false], ["🖍️", "Un dibujo", false]] },
        { id: "Kdn81wnb0gY", t: "Las partes del correo", q: "¿Dónde miro quién me escribe?", op: [["📎", "En el clip", false], ["👤", "Arriba, donde pone «De»", true], ["➤", "En el botón Enviar", false]] },
        { id: "qMRm4UE1gOc", t: "Las noticias falsas", q: "Una noticia falsa…", op: [["📰", "Siempre dice la verdad", false], ["🎵", "Es una canción", false], ["🤥", "Cuenta una mentira", true]] },
        { id: "tBObvkx_nOg", t: "Uso responsable", q: "Veo algo raro en internet. ¿Qué hago?", op: [["🙋", "Se lo cuento a un adulto", true], ["🤫", "No se lo digo a nadie", false], ["👆", "Lo pulso para ver qué pasa", false]] }
      ],
      auto: {
        "4.1.4": "Abro solo los correos de personas que conozco.",
        "4.3.3": "Si un correo es raro, no lo abro, no doy mi contraseña y aviso a un adulto."
      },
      juego: [["🧑‍🏫", "Abro el correo de mi profe.", true], ["💰", "Abro «¡Gana dinero ya!».", false], ["📣", "Aviso a un adulto si algo es raro.", true], ["🔑", "Doy mi contraseña por correo.", false]] },
    escudo: { lectura: "Si algo de internet me hace sentir mal, se lo cuento a un adulto. No contesto.", video: "ZHQ03fSn9J0",
      juego: [["🗣️", "Me siento mal: se lo cuento a mi familia.", true], ["😡", "Contesto con insultos.", false], ["🛡️", "Ayudo a un compañero y aviso al profe.", true], ["📸", "Paso fotos de otros sin permiso.", false]] },
    redes: { lectura: "En internet no decimos nuestro nombre, ni dónde vivimos, ni el teléfono. Es privado.", video: "D45fI_rX8iM",
      juego: [["🦸", "Uso un apodo, no mi nombre.", true], ["🏠", "Digo dónde vivo.", false], ["🐱", "Pongo un dibujo en vez de mi foto.", true], ["📞", "Doy mi teléfono a un desconocido.", false]] },
    influencers: { lectura: "Algunos vídeos son anuncios para que compremos. No todo lo que vemos es verdad.", video: "yyQuyJObd_4",
      juego: [["🧐", "Pienso: ¿esto es un anuncio?", true], ["🛒", "Compro todo lo que sale en los vídeos.", false], ["🙋", "Pregunto a mi familia.", true], ["✨", "Todo lo de internet es verdad.", false]] },
    "uso-tic": { lectura: "Usamos la pantalla un rato y descansamos. Nos sentamos bien y cuidamos el material.", video: "tBObvkx_nOg",
      juego: [["🪑", "Me siento bien en la silla.", true], ["🌙", "Juego con la tablet toda la noche.", false], ["⏰", "Descanso de la pantalla.", true], ["💥", "Tiro el ratón al suelo.", false]] }
  };

  // Leer en voz alta (botones 🔊 con data-leer).
  window.LeerAC = function (t) {
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(t || "")); u.lang = "es-ES"; u.rate = 0.85; speechSynthesis.speak(u); } catch (e) {}
  };
  if (!ADAPTADO) return;
  document.documentElement.classList.add("adaptado");
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-leer]"); if (b) { e.preventDefault(); window.LeerAC(b.dataset.leer); } });
  // 🔊 al lado del objetivo de Programa y del reto de Robótica.
  document.addEventListener("DOMContentLoaded", () => {
    ["#texto-objetivo", "#rb-texto-reto"].forEach((sel) => {
      const el = document.querySelector(sel); if (!el) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "leer mini"; b.textContent = "🔊"; b.setAttribute("aria-label", "Escuchar");
      b.onclick = (e) => { e.preventDefault(); window.LeerAC(el.textContent); };
      el.insertAdjacentElement("beforebegin", b);
    });
  });
  const AC = window.INDICADORES_AC["5º"];
  // Las pantallas leen INDICADORES: se cambian por los básicos (mismo número de indicador).
  if (window.INDICADORES) { window.INDICADORES["5º"] = Object.assign({}, window.INDICADORES["5º"], AC); }
  if (window.AUTOEVAL) window.AUTOEVAL["5º"] = Object.assign({}, window.AUTOEVAL["5º"], window.AUTOEVAL_AC["5º"]);
  (window.PIENSA || []).forEach((p) => { p.i5 = p.i5.map(([cod]) => [cod, AC[cod] || ""]); });
  // Crea: se marca cada reto como adaptado (rincones.js pinta la versión fácil).
  ((window.CREA || {})["5º"] || []).forEach((a) => { const x = window.CREA_AC["5º"][a.sa + "-" + a.s]; if (x) a.ac = x; });
})();

/* Pinicratch fácil (19-nov): con adaptación curricular, el taller abre la versión con pocos bloques. */
(function () {
  "use strict";
  if (!window.ADAPTADO) return;
  function poner() {
    const s = document.getElementById("pinicratch-seccion"); if (!s) return;
    const a = s.querySelector("a.btn"); if (a) { a.href = "pinicratch/?facil=1"; a.textContent = "Abrir Pinicratch fácil ↗"; }
    const p = s.querySelector(".intro"); if (p) p.innerHTML = "Programa a Pini con pocos bloques: bandera verde, moverse, hablar y repetir. Para guardar: <b>Archivo → Guardar en tu ordenador</b>.";
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", poner); else poner();
})();
