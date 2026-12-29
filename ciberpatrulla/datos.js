/*
  CIBERPATRULLA PINI · CONTENIDO DEL JUEGO (editable)
  ---------------------------------------------------
  Juego propio de ciberseguridad para 5.º y 6.º (solo alumnado). Va REPARTIDO POR PARADAS de Piensa (29-dic, pedido del profe):
  cada parada abre solo su parte (ciberpatrulla/index.html?parada=<slug>), con tres niveles (fácil, medio y difícil)
  de 5 misiones cada uno (las 3 primeras aquí y las 2 últimas en misiones-extra.js).
    Contraseñas Seguras (1.er trim.) · La Bandeja Trampa y Detectives de la Red (2.º) · Escudo Digital y Redes Sociales (3.º)

  · Cada pregunta o ficha lleva el indicador de 5.º (i5) y de 6.º (i6) que evalúa (códigos de js/indicadores.js).
    Si no lo dice, vale el de la misión; si la misión no lo dice, el de la parada. Son los indicadores de esa parada de Piensa.
  · Nota de cada indicador en un nivel = aciertos ÷ preguntas de ese indicador (de las misiones hechas) × techo del nivel.
    Cada pregunta se contesta una sola vez: los fallos cuentan. Vale el mejor nivel.
  · TECHO (pedido del profe, 29-dic): fácil hasta 2,5 · medio hasta 4 · difícil hasta 5.
  · Adaptación curricular (alumnado con ACI): un nivel «Con dibujos» por parada, con voz, dibujos y botones grandes, sin techo.
    Notas a los mismos números con los textos de INDICADORES_AC (js/adaptacion.js).
  · En la hoja cada parada va aparte: «Piensa · Ciberpatrulla · SA<trimestre> <parada>» (así va a su trimestre del Excel
    y no pisa las notas de otra parada con el mismo indicador).

  Tipos de actividad:
    elige     → pregunta con opciones (ok = número de la buena, desde 0)
    clasifica → fichas que van a una de dos cajas (c = 0 o 1)
    mensaje   → correo, SMS o chat: ¿fiable o trampa? (en medio y difícil, además, marcar las pistas)
    web       → barra del navegador: ¿entro o salgo?
    ordena    → elegir los pasos buenos (no los trampa); antes: [[a, b]] = el paso a tiene que ir antes que el b (lo demás, en cualquier orden)
    clave     → construir una contraseña con fichas (cada regla cumplida es un acierto)
    perfil    → ajustes de privacidad de un perfil (on = cómo debe quedar)
*/
window.CIBER_CONFIG = {
  TECHO: { facil: 2.5, medio: 4, dificil: 5, ac: 5 },
  NIVELES_EN_ORDEN: true,     // dentro de cada parada: el medio se abre al terminar el fácil con media ≥ MEDIA_MINIMA (sobre 5); el difícil, igual
  MEDIA_MINIMA: 2.5,
  ENVIO: true                 // manda las notas a la hoja del profe (false = solo se ven en este ordenador)
};

window.CIBER_GUIAS = {
  pini:     { nombre: "Pini",     foto: "../img/pini.png",   rol: "Líder de la Ciberpatrulla" },
  caramelo: { nombre: "Caramelo", foto: "img/caramelo.jpg",  rol: "Experto en convivir en la red" },
  cartonio: { nombre: "Cartonio", foto: "img/cartonio.jpg",  rol: "Inventor de escudos digitales" },
  max:      { nombre: "Max",      foto: "img/max.jpg",       rol: "Olfateador de mensajes trampa" },
  frijolito:{ nombre: "Frijolito",foto: "img/frijolito.jpg", rol: "Vigía de las webs" }
};

window.CIBER_NIVEL_INFO = {
  facil:   { nombre: "Fácil",   titulo: "Patrulla junior",            color: "#2f8f5b" },
  medio:   { nombre: "Medio",   titulo: "Agente de la red",           color: "#e07a1f" },
  dificil: { nombre: "Difícil", titulo: "Experto en ciberseguridad",  color: "#c8102e" },
  ac:      { nombre: "Con dibujos", titulo: "Patrulla con dibujos",   color: "#3a7bd5" }
};

// Pistas que se pueden marcar en un mensaje trampa.
window.CIBER_PISTAS = {
  rem:    "🕵️ Remitente raro o desconocido",
  enl:    "🔗 Enlace extraño",
  prisa:  "⏰ Mete prisa o asusta",
  premio: "🎁 Regalo o premio increíble",
  datos:  "🔑 Pide contraseñas, códigos o datos",
  adj:    "📎 Archivo peligroso"
};

// Fichas para construir contraseñas.
window.CIBER_FICHAS_CLAVE = {
  palabras: ["nube", "tigre", "baila", "verde", "pino", "luna", "salta", "cometa", "jota", "río"],
  numeros: ["3", "7", "42", "19"],
  simbolos: ["!", "#", "&", "-", "?"],
  trampas: [
    { x: "👤 tu nombre", v: "Lucas" },
    { x: "🎂 tu cumpleaños", v: "0512" },
    { x: "🏠 tu calle", v: "CalleMayor" },
    { x: "123456", v: "123456" }
  ]
};

// Atajos para escribir menos (mismo resultado que objetos { t: "elige", … }). También los usa misiones-extra.js.
window.CIBER_ATAJOS = {
  E: (txt, ops, ok, exp, o) => Object.assign({ t: "elige", txt, ops, ok, exp }, o),
  M: (tipo, de, asunto, cuerpo, trampa, pistas, exp, o) => Object.assign({ t: "mensaje", tipo, de, asunto, cuerpo, trampa, pistas, exp }, o),
  W: (url, candado, titulo, texto, entrar, exp, o) => Object.assign({ t: "web", url, candado, titulo, texto, entrar, exp }, o),
  CL: (txt, cajas, fichas, exp, o) => Object.assign({ t: "clasifica", txt, cajas, fichas: fichas.map((f) => Object.assign({ x: f[0], c: f[1] }, f[2])), exp }, o),
  I: (i5, i6) => (i6 ? { i5, i6 } : { i5 }),
  SI_NO: ["👍 Sí", "👎 No"]
};

(function () {
  const { E, M, W, CL, I, SI_NO } = window.CIBER_ATAJOS;

  window.CIBER_PARADAS = [
  /* =============================================================================================================
     CONTRASEÑAS SEGURAS (1.er trimestre) · 5.º 4.1.1, 4.1.2 · 6.º 4.1.1, 4.1.2
     ============================================================================================================= */
  {
    slug: "contrasenas", titulo: "Contraseñas Seguras", corto: "Contraseñas", trimestre: 1, i5: "4.1.1", i6: "4.1.1",
    intro: "Misiones de contraseñas, frases secretas, verificación en dos pasos y cerrar sesión.",
    niveles: {
      facil: [
        { id: "clave", ciudad: "Lisboa", nombre: "La caja fuerte de claves", guia: "cartonio",
          intro: "¡Hola! Soy Cartonio. Guardo los secretos en cajas de cartón muy fuertes… pero la mejor caja fuerte es una buena contraseña.",
          items: [
            E("¿Cuál de estas contraseñas es más difícil de adivinar?", ["123456", "pini", "nubeTigre7salta"], 2,
              "Varias palabras juntas con un número son mucho más difíciles de adivinar que «123456» o un nombre."),
            E("Tu mejor amigo te pide tu contraseña de Educacyl para ayudarte con un juego. ¿Qué haces?",
              ["Se la doy, es mi amigo", "No se la doy: mi contraseña solo la sabemos mi familia y yo", "Se la escribo en un papel"], 1,
              "Las contraseñas no se comparten, ni con los amigos. Si alguien la sabe, puede entrar como si fueras tú."),
            { t: "clave", txt: "Construye una contraseña con al menos 2 palabras y un número. Tiene que tener 10 letras o más.", reglas: { min: 10, palabras: 2, num: true } },
            E("¿Dónde NO debes apuntar tu contraseña?", ["En un pósit pegado en la pantalla", "En un sitio seguro que conoce mi familia", "En mi memoria"], 0,
              "Un pósit en la pantalla lo puede leer cualquiera que pase por delante."),
            E("Has olvidado tu contraseña. ¿Qué haces?", ["Pruebo la de un amigo", "Pido ayuda a mi profe o a mi familia para cambiarla", "Escribo 123456 a ver si entra"], 1,
              "Si se te olvida, un adulto te ayuda a poner una nueva. Nunca uses la de otra persona.")
          ] },
        { id: "secretos", ciudad: "Oporto", nombre: "Secretos de la patrulla", guia: "pini",
          intro: "En la patrulla guardamos los secretos como las ardillas guardan bellotas: ¡bien escondidos!",
          items: [
            E("¿Por qué no debes decir tu contraseña a tus amigos?", ["Porque podrían entrar en tu cuenta y hacerse pasar por ti", "Porque se enfadan", "Porque es muy larga"], 0,
              "Con tu contraseña, cualquiera puede escribir, borrar o cambiar cosas como si fuera tú."),
            E("¿Cuál NO es una buena contraseña?", ["Tu nombre", "lunaVerde19!", "cometaRíoSalta3"], 0,
              "Tu nombre es lo primero que probaría alguien que quiere entrar en tu cuenta."),
            { t: "clave", txt: "Contraseña nueva para la biblioteca: al menos 2 palabras y un número, 10 caracteres o más.", reglas: { min: 10, palabras: 2, num: true } },
            E("Tu hermano pequeño mira cómo escribes tu contraseña. ¿Qué haces?", ["Nada", "La tapo al escribirla y, si la ha visto, la cambio con ayuda", "Se la explico"], 1,
              "Las contraseñas se escriben sin que nadie mire. Si alguien la ve, se cambia."),
            E("¿Qué contraseña es más larga y fuerte?", ["sol", "solverde", "solVerdeBaila7"], 2,
              "Cuantas más palabras, letras y números, más difícil es adivinarla.")
          ] },
        { id: "sesion", ciudad: "Madrid", nombre: "Sin dejar la puerta abierta", guia: "frijolito", i5: "4.1.2", i6: "4.1.2",
          intro: "Soy Frijolito. Los gatos siempre cerramos la puerta al salir… y las sesiones también.",
          items: [
            E("Terminas en el ordenador del cole. ¿Qué haces?", ["Pulso «Cerrar sesión» o «Salir»", "Me voy corriendo", "Apago solo la pantalla"], 0,
              "Cerrar sesión es como cerrar la puerta con llave al salir de casa."),
            E("¿Por qué hay que cerrar la sesión?", ["Para que nadie use mi cuenta", "Porque se gasta la batería", "Para que el ordenador se limpie"], 0,
              "Si la dejas abierta, el siguiente que se siente puede usar tu cuenta."),
            E("En un ordenador del cole, el navegador pregunta: «¿Guardar contraseña?». ¿Qué pulsas?", ["Guardar", "No guardar", "Guardar dos veces"], 1,
              "En un ordenador que usan otras personas, la contraseña no se guarda."),
            E("Ves la sesión de un compañero abierta. ¿Qué haces?", ["Escribo cosas en su nombre", "Se lo digo para que la cierre", "Leo sus mensajes"], 1,
              "Las cuentas de los demás no se tocan. Avisar es lo correcto."),
            E("¿Dónde guardas el papel con tu usuario y contraseña del cole?", ["Encima de la mesa de clase", "En casa, en un sitio que conoce mi familia", "En la pizarra"], 1,
              "Si lo apuntas, que sea en un sitio seguro y privado.", I("4.1.1", "4.1.1"))
          ] }
      ],
      medio: [
        { id: "clave", ciudad: "Bruselas", nombre: "La caja fuerte de claves", guia: "cartonio",
          intro: "Mis cajas de cartón ahora llevan triple cerrojo. ¿Sabes hacer una frase secreta?",
          items: [
            { t: "clave", txt: "Construye una frase secreta: 3 palabras o más, alguna mayúscula (botón Aa), un número y un símbolo. Mínimo 12 caracteres y sin datos personales.",
              reglas: { min: 12, palabras: 3, may: true, num: true, sim: true } },
            E("Si cogemos la primera letra de cada palabra de «Mi perro Toby come 3 galletas» y añadimos un símbolo, sale…", ["MpTc3g!", "toby", "123galletas"], 0,
              "Es un truco para recordar contraseñas largas: una frase que solo tú sabes se convierte en una clave difícil."),
            E("¿Es buena idea usar la misma contraseña para todo (correo, juegos, Teams)?", ["Sí, así no se me olvida", "No: si la descubren en un sitio, pueden entrar en todos", "Solo si es larga"], 1,
              "Cada cuenta, su contraseña. Si una se escapa, las demás siguen a salvo."),
            E("Has terminado de trabajar en un ordenador del cole. ¿Qué haces antes de irte?", ["Me voy y ya está", "Cierro sesión en todas mis cuentas", "Apago la pantalla"], 1,
              "Si no cierras sesión, el siguiente que se siente puede entrar con tu cuenta.", I("4.1.2", "4.1.2")),
            E("Crees que alguien sabe tu contraseña. ¿Qué haces?", ["Nada, seguro que no la usa", "La cambio cuanto antes y se lo cuento a un adulto", "Se la digo a más gente para despistar"], 1,
              "Cámbiala enseguida. Así la contraseña vieja ya no sirve.")
          ] },
        { id: "frases", ciudad: "Ámsterdam", nombre: "Frases secretas", guia: "pini",
          intro: "Una frase secreta es como el camino a mi escondite de bellotas: solo yo lo sé.",
          items: [
            { t: "clave", txt: "Frase secreta para Teams: 3 palabras, una mayúscula, un número y un símbolo; 12 caracteres o más.", reglas: { min: 12, palabras: 3, may: true, num: true, sim: true } },
            E("¿Qué es una frase secreta?", ["Varias palabras que solo tú relacionas, convertidas en contraseña", "Un secreto que cuentas a todos", "La pregunta del profe"], 0,
              "Palabras sin relación aparente para los demás, pero fáciles de recordar para ti."),
            E("¿Qué cambio hace más fuerte la contraseña «gatoazul»?", ["Ponerla en mayúsculas: GATOAZUL", "Añadir palabras, números y símbolos: gatoAzul-Baila7!", "Quitarle letras: gato"], 1,
              "Más largo y con más tipos de caracteres = más difícil de adivinar."),
            E("¿Cuándo hay que cambiar la contraseña?", ["Cuando creo que alguien la sabe o me lo pide el cole", "Cada hora", "Nunca, aunque la sepan"], 0,
              "No hace falta cambiarla cada día, pero sí en cuanto haya peligro."),
            E("Una web de juegos te pide tu contraseña de Educacyl para jugar. ¿Qué haces?", ["La escribo", "No la escribo: la contraseña del cole solo se usa en las webs del cole", "Pongo la de mi hermano"], 1,
              "Una web que no es del cole no tiene por qué saber tu contraseña del cole.")
          ] },
        { id: "cuentas", ciudad: "Luxemburgo", nombre: "Cuentas a salvo", guia: "frijolito", i5: "4.1.2", i6: "4.1.2",
          intro: "¡Miau! Una sesión olvidada es una puerta abierta. Vamos a cerrarlas todas.",
          items: [
            E("Usas el ordenador de la biblioteca. Al terminar…", ["Cierro sesión y cierro el navegador", "Lo dejo todo abierto para el siguiente", "Apago la luz"], 0,
              "Cerrar sesión y el navegador evita que el siguiente entre en tus cuentas."),
            E("En la tablet de clase, ¿qué hace la casilla «Mantener la sesión iniciada»?", ["Deja la cuenta abierta aunque cierres: en aparatos compartidos, no la marques", "Hace que vaya más rápido", "Te da premios"], 0,
              "En tu casa puede ser cómodo; en un aparato compartido, es peligroso."),
            E("Te llega un correo: «Han entrado en tu cuenta desde otro país». ¿Qué haces?", ["Lo ignoro", "Lo cuento a un adulto y cambio la contraseña desde la web oficial, no desde el enlace", "Pulso el enlace del correo y pongo mi contraseña"], 1,
              "Si el aviso es falso, el enlace es la trampa. Entra siempre por la web oficial, con un adulto.", I("4.1.1", "4.1.1")),
            E("Tu amiga ha olvidado cerrar sesión en el ordenador del aula. Lo correcto es…", ["Cerrársela y avisarla", "Escribir una broma en su nombre", "Cambiarle la contraseña"], 0,
              "Ayudar a cerrar la sesión, sin tocar nada, es de buen compañero."),
            E("¿Qué contraseña eliges para un juego online?", ["La misma que la del cole", "Una distinta y fuerte solo para el juego", "«juego»"], 1,
              "Una contraseña diferente para cada sitio.", I("4.1.1", "4.1.1"))
          ] }
      ],
      dificil: [
        { id: "clave", ciudad: "Viena", nombre: "La caja fuerte de claves", guia: "cartonio",
          intro: "He inventado un escudo de dos capas. ¿Sabes qué es la verificación en dos pasos?",
          items: [
            { t: "clave", txt: "Contraseña de experto: 3 palabras o más, mayúscula, número y símbolo, 14 caracteres o más y sin datos personales.",
              reglas: { min: 14, palabras: 3, may: true, num: true, sim: true } },
            E("¿Qué es la verificación en dos pasos?", ["Escribir la contraseña dos veces", "Además de la contraseña, pedir un código que llega a otro aparato o a una app", "Tener dos cuentas"], 1,
              "Aunque alguien sepa tu contraseña, sin el segundo código no puede entrar."),
            E("Te llega un código de verificación que no has pedido y alguien te escribe pidiéndotelo. ¿Qué haces?",
              ["Se lo doy, será un error", "No lo doy nunca y aviso a un adulto: alguien intenta entrar en mi cuenta", "Lo publico para saber de quién es"], 1,
              "Si te llega un código sin pedirlo, alguien tiene tu contraseña: no lo des y cámbiala con ayuda."),
            E("¿Qué contraseña es mejor?", ["Pini2015!", "Ardilla2015", "Tres-Pinos-Bailan-Jota#8"], 2,
              "Las dos primeras usan el nombre de la mascota y un año fácil de adivinar. La frase larga con símbolos es la más fuerte."),
            E("Tu familia guarda las contraseñas en un gestor de contraseñas protegido con una clave maestra. Eso es…", ["Una forma segura de guardarlas", "Peligrosísimo", "Lo mismo que un pósit"], 0,
              "Un gestor guarda las claves cifradas. Solo hay que recordar una, la maestra, ¡y que sea muy fuerte!")
          ] },
        { id: "cerrojo", ciudad: "Praga", nombre: "Doble cerrojo", guia: "pini",
          intro: "Mi escondite tiene dos puertas: la contraseña y el código. ¡Nadie entra sin las dos!",
          items: [
            { t: "clave", txt: "Clave maestra para el gestor de contraseñas: 3 palabras o más, mayúscula, número y símbolo; 14 caracteres o más.", reglas: { min: 14, palabras: 3, may: true, num: true, sim: true } },
            E("Activas la verificación en dos pasos. ¿Qué necesitará alguien para entrar en tu cuenta?", ["Solo tu nombre", "Tu contraseña y además el código de tu otro aparato", "Nada"], 1,
              "Dos llaves distintas: algo que sabes (la contraseña) y algo que tienes (el móvil o la app)."),
            E("¿Cuál de estos es un segundo paso de verificación?", ["Un código que llega a la app del móvil de la familia", "Escribir el nombre al revés", "El color favorito"], 0,
              "El código cambia cada vez y solo llega a un aparato de confianza."),
            E("Una web publica por error las contraseñas de sus usuarios y tú usabas esa misma en otra web. ¿Qué haces?", ["Nada", "La cambio en TODAS las webs donde la usaba", "La apunto en un pósit"], 1,
              "Por eso conviene una contraseña distinta en cada sitio."),
            E("¿Qué es más difícil de adivinar para un programa que prueba miles de claves por segundo?", ["Pini2026", "Tigre-Nube-Jota-Baila#42", "123456789"], 1,
              "La longitud es lo que más cuenta: cada carácter más multiplica las combinaciones.")
          ] },
        { id: "huellas", ciudad: "Berlín", nombre: "Huellas de sesión", guia: "frijolito", i5: "4.1.2", i6: "4.1.2",
          intro: "Mis ojos de gato encuentran sesiones abiertas escondidas. ¡Vamos a cerrarlas!",
          items: [
            E("Entras en Teams desde el ordenador de un amigo. Al terminar…", ["Cierro sesión y no dejo que guarde la contraseña", "Lo dejo abierto para la próxima vez", "Le dejo mi contraseña apuntada"], 0,
              "En un aparato que no es tuyo: cerrar sesión y no guardar nada."),
            E("En tu cuenta pone «Sesiones abiertas: 3 aparatos» y tú solo usas uno. ¿Qué haces?", ["Nada", "Cierro las que no reconozco y cambio la contraseña con un adulto", "Abro más sesiones"], 1,
              "Una sesión que no reconoces puede ser de alguien que ha entrado en tu cuenta."),
            E("¿Qué hace la ventana de incógnito del navegador?", ["No guarda el historial en ese ordenador, pero no te hace invisible en internet", "Te hace invisible para todos", "Es un antivirus"], 0,
              "Incógnito no es invisible: las webs y la red del cole siguen viendo lo que haces."),
            E("Te llaman diciendo que son «del cole» y te piden la contraseña para «arreglar tu cuenta». ¿Qué haces?", ["Se la doy", "Cuelgo y se lo cuento a un adulto: nadie de verdad pide tu contraseña", "Le doy solo la mitad"], 1,
              "Ni por teléfono, ni por correo, ni por chat: la contraseña no se da.", I("4.1.1", "4.1.1")),
            E("¿Por qué no conviene usar tu fecha de cumpleaños en la contraseña?", ["Porque mucha gente la sabe o la puede encontrar", "Porque es muy larga", "Porque no tiene números"], 0,
              "Los datos personales son lo primero que prueba un tramposo.", I("4.1.1", "4.1.1"))
          ] }
      ]
    },
    ac: [
      { id: "ac-clave", ciudad: "Lisboa", nombre: "Mi contraseña es secreta", guia: "cartonio", i5: "4.1.1",
        intro: "Hola, soy Cartonio. Tu contraseña es un secreto.",
        items: [
          E("Tu contraseña es…", ["🤫 Secreta", "📢 Para todos"], 0, "¡Sí! Es secreta. Solo para ti y tu familia."),
          E("¿A quién le dices tu contraseña?", ["👨‍👩‍👧 A mi familia", "🧒 A un amigo", "👽 A alguien que no conozco"], 0, "Solo a tu familia."),
          E("¿Qué contraseña es más fuerte?", ["🐯🌙7 tigre luna 7", "1️⃣2️⃣3️⃣ uno dos tres"], 0, "Palabras y números juntos: ¡más fuerte!"),
          E("Un amigo te pide tu contraseña.", ["🙅 No se la digo", "😀 Se la digo"], 0, "Muy bien. No se la digas.")
        ] },
      { id: "ac-salir", ciudad: "Madrid", nombre: "Pulso Salir", guia: "frijolito", i5: "4.1.2",
        intro: "Soy Frijolito. Al terminar, pulso Salir.",
        items: [
          E("Terminas en el ordenador. ¿Qué pulsas?", ["🚪 Salir", "🏃 Me voy sin pulsar"], 0, "¡Bien! Pulsa Salir para cerrar tu cuenta."),
          E("¿Guardar la contraseña en el ordenador del cole?", ["👍 Sí, guardar", "👎 No guardar"], 1, "No se guarda. Así nadie entra con tu cuenta."),
          E("Ves la cuenta de un amigo abierta.", ["✍️ Escribo cosas", "🙋 Le aviso"], 1, "Muy bien. Le avisas y no tocas nada."),
          E("¿Alguien mira cuando escribes tu contraseña?", ["✋ La tapo", "👀 Le dejo mirar"], 0, "¡Eso es! Tápala con la mano.", I("4.1.1"))
        ] }
    ]
  },

  /* =============================================================================================================
     LA BANDEJA TRAMPA (2.º trimestre) · 5.º 4.1.4, 4.3.3 · 6.º 4.1.3, 1.1.3, 1.1.2
     ============================================================================================================= */
  {
    slug: "bandeja", titulo: "La Bandeja Trampa", corto: "Bandeja Trampa", trimestre: 2, i5: "4.1.4", i6: "4.1.3",
    intro: "Misiones de correos, SMS y chats trampa, archivos peligrosos y cadenas falsas.",
    niveles: {
      facil: [
        { id: "buzon", ciudad: "Dublín", nombre: "El buzón de Max", guia: "max",
          intro: "¡Guau! Soy Max y tengo muy buen olfato para las trampas. Ayúdame a separar los mensajes fiables de los peligrosos.",
          items: [
            M("correo", "Tu profe de TIAC <profe.tiac@educa.jcyl.es>", "Tarea de mañana", "Hola, tripulación: mañana traed los auriculares para grabar el pódcast. ¡Un saludo!", false, null,
              "Es de una dirección del cole (@educa.jcyl.es), no pide datos ni mete prisa: es fiable."),
            M("correo", "Premios Superjuegos <premios@super-juegos-gratis.xyz>", "¡¡HAS GANADO UNA CONSOLA!!", "Pulsa aquí en los próximos 5 minutos y escribe tu dirección de casa para recibirla.", true, ["rem", "premio", "prisa", "datos"],
              "Nadie regala consolas por correo. Remitente raro, premio, prisa y te pide la dirección: ¡trampa!"),
            M("sms", "Número desconocido", "", "Hola, soy tu primo, he cambiado de número. Pásame el código de 6 cifras que te acaba de llegar.", true, ["rem", "datos"],
              "Los códigos que te llegan al móvil no se dan nunca. Si de verdad es tu primo, que te llame tu familia."),
            M("correo", "Biblioteca del cole <biblioteca@educa.jcyl.es>", "Libros nuevos en la biblioteca", "Han llegado 20 libros nuevos de aventuras. Podéis pedirlos en el recreo.", false, null,
              "Remitente del cole, información normal y sin pedir nada: fiable."),
            M("chat", "Abuela 👵 (en tus contactos)", "", "¿Vienes a merendar el domingo? Hago bizcocho.", false, null,
              "Una persona que conoces, en tus contactos y con un mensaje normal: fiable.")
          ] },
        { id: "spam", ciudad: "Edimburgo", nombre: "Spam y cadenas", guia: "max",
          intro: "Hay mensajes que llegan sin que nadie los pida. ¡A olfatearlos!",
          items: [
            M("correo", "Ofertas Mundiales <ofertas@ofertasmundiales.biz>", "Compra 3 y llévate 300", "Zapatillas a 1 euro, solo hoy. ¡Pulsa aquí ya!", true, ["rem", "premio", "prisa"],
              "Es spam: publicidad que no has pedido, con un precio imposible y prisa."),
            M("sms", "Biblioteca municipal", "", "Recuerda: tu libro se devuelve el viernes. ¡Gracias!", false, null,
              "Un aviso normal que no pide nada ni tiene enlaces raros: fiable."),
            M("chat", "Grupo de clase", "", "Si no reenvías este mensaje a 10 personas, tendrás mala suerte 😱", true, ["prisa"],
              "Es una cadena: asusta para que la reenvíes. Se rompe la cadena y no se reenvía.", I("4.1.4", "1.1.3")),
            E("¿Qué es el spam?", ["Correos de publicidad que no has pedido", "Correos de tu profe", "Una comida"], 0,
              "El spam es correo basura: se borra o se marca como spam."),
            E("Tienes un correo trampa en tu bandeja. ¿Qué haces?", ["Lo abro y pulso todo", "No pulso nada, lo marco como spam o lo borro y aviso a un adulto", "Lo reenvío a mis amigos"], 1,
              "Ni enlaces ni archivos: a la papelera y se lo cuentas a un adulto.")
          ] },
        { id: "archivos", ciudad: "Londres", nombre: "Archivos con sorpresa", guia: "cartonio", i5: "4.3.3",
          intro: "Soy Cartonio. Las cajas que no esperas pueden traer sorpresas malas. ¡Los archivos también!",
          items: [
            M("correo", "Desconocido <sorpresa@regalos-ya.top>", "Mira esta foto 😂", "Abre el archivo adjunto, ¡te vas a reír!", true, ["rem", "adj"],
              "«foto.exe» no es una foto: es un programa. Puede ser un virus.", { adjunto: "foto.exe" }),
            M("correo", "Tu profe de TIAC <profe.tiac@educa.jcyl.es>", "Ficha del viernes", "Os dejo la ficha que hicimos en clase.", false, null,
              "Remitente del cole, lo que se hizo en clase y un PDF: fiable.", { adjunto: "ficha_viernes.pdf", i5: "4.1.4" }),
            E("¿Qué puede traer un archivo de alguien que no conoces?", ["Un virus que estropea el ordenador o roba datos", "Siempre un regalo", "Nada, los archivos son seguros"], 0,
              "Por eso no se abren archivos de desconocidos."),
            E("Antes de abrir un archivo adjunto, ¿qué miras?", ["Quién lo manda y si lo esperaba", "Si tiene colores bonitos", "Nada"], 0,
              "Remitente conocido + archivo esperado = se puede abrir. Si no, se pregunta."),
            E("¿Qué es un virus informático?", ["Un programa malo que se mete en el ordenador", "Un resfriado del ratón", "Una app de dibujo"], 0,
              "Los virus estropean archivos, espían o roban datos.")
          ] }
      ],
      medio: [
        { id: "buzon", ciudad: "Copenhague", nombre: "El buzón de Max", guia: "max",
          intro: "Los tramposos copian nombres de verdad. Fíjate bien en cada detalle y marca las pistas.",
          items: [
            M("correo", "Soporte Educacyl <soporte@educacyl-cuentas.com>", "Tu cuenta se cerrará HOY", "Para no perder tu cuenta, escribe tu usuario y tu contraseña en este enlace: educacyl-cuentas.com/entrar", true, ["rem", "enl", "prisa", "datos"],
              "Las cuentas del cole son @educa.jcyl.es. Nadie de verdad te pide la contraseña por correo."),
            M("correo", "Club de ajedrez <ajedrez@educa.jcyl.es>", "Torneo del viernes", "Os esperamos el viernes a las 16:00 en el gimnasio. Traed la autorización firmada por vuestra familia.", false, null,
              "Remitente del cole y un aviso normal. Fiable."),
            M("correo", "Tienda MegaCromos <ofertas@megacromos.shop>", "Sobres GRATIS para ti", "Descarga el archivo adjunto y consigue 50 sobres.", true, ["rem", "premio", "adj"],
              "Un archivo .exe es un programa: puede meter un virus en el ordenador. ¡No lo abras!", { adjunto: "cromos_gratis.exe", i5: "4.3.3" }),
            M("chat", "LeoGamer_99 (no lo conoces)", "", "Te regalo 5000 gemas del juego si me dices tu usuario y tu contraseña 😉", true, ["rem", "premio", "datos"],
              "Un desconocido con un regalo a cambio de tu contraseña: es para robarte la cuenta."),
            E("Un archivo que termina en «.exe» y te llega de alguien que no conoces puede ser…", ["Un programa que instala un virus", "Una foto inofensiva", "Un mensaje de voz"], 0,
              "Los .exe son programas. Si no sabes de dónde vienen, no se abren.", I("4.3.3"))
          ] },
        { id: "disfraces", ciudad: "Oslo", nombre: "Remitentes disfrazados", guia: "max",
          intro: "¡Guau! Algunos remitentes se disfrazan. Olfatea la dirección entera.",
          items: [
            M("correo", "Juegos Pinar <soporte@juegos-pinar.help>", "Tu cuenta del juego será BORRADA", "Confirma tu contraseña en las próximas 2 horas: juegos-pinar.help/confirmar", true, ["rem", "enl", "prisa", "datos"],
              "Prisa, amenaza y te pide la contraseña en un enlace raro: phishing."),
            M("correo", "Biblioteca del cole <biblioteca@educa.jcyl.es>", "Concurso de marcapáginas", "Entregad los dibujos en la biblioteca antes del día 20.", false, null,
              "Remitente del cole, sin enlaces ni datos: fiable."),
            M("sms", "SuperPremios", "", "¡Enhorabuena! Has sido elegido. Responde con tu dirección para enviarte un móvil nuevo.", true, ["rem", "premio", "datos"],
              "Nadie te elige al azar para regalarte un móvil. Quieren tus datos."),
            M("chat", "Influencer_Famosa_Oficial (no la sigues)", "", "Te regalo 1000 seguidores si me das tu usuario y contraseña ✨", true, ["rem", "premio", "datos"],
              "Los famosos de verdad no piden contraseñas. Es un perfil falso."),
            E("¿Qué es el phishing?", ["Engañar con mensajes falsos para robar contraseñas o datos", "Un tipo de pez", "Un juego de pesca"], 0,
              "Viene de «pescar»: lanzan un cebo (premio, susto) para que piques.")
          ] },
        { id: "cadenas", ciudad: "Estocolmo", nombre: "Cadenas y bulos en el buzón", guia: "pini", i6: "1.1.3",
          intro: "Por el buzón también llegan bulos. ¡Rompamos las cadenas!",
          items: [
            M("chat", "Grupo de la clase", "", "URGENTE: mañana apagan internet en todo el mundo. ¡¡Pásalo!!", true, ["prisa"],
              "Un bulo que asusta y mete prisa para que lo reenvíes. No se reenvía."),
            M("chat", "Primo Javi (en tus contactos)", "", "Este fin de semana vamos al pueblo, ¿te vienes?", false, null,
              "Alguien que conoces y un mensaje normal: fiable.", I("4.1.4", "4.1.3")),
            M("correo", "Club de lectura <clublectura@educa.jcyl.es>", "Libro del mes", "Este mes leemos un libro de aventuras. Os esperamos el jueves.", false, null,
              "Remitente del cole y sin pedir nada: fiable.", I("4.1.4", "4.1.3")),
            E("Te reenvían un audio que dice que el agua del grifo es peligrosa, sin decir quién lo dice. ¿Qué haces?", ["Lo reenvío a todos", "No lo reenvío y lo compruebo con un adulto o en una web oficial", "Me asusto y no bebo agua"], 1,
              "Sin fuente, no hay que creerlo ni reenviarlo."),
            E("Una IA te prepara un texto para el trabajo con datos que no sabes si son verdad. ¿Qué haces?", ["Lo envío tal cual", "Compruebo los datos en fuentes fiables antes de usarlo", "Le pido que invente más"], 1,
              "La IA puede equivocarse o inventar datos: siempre se comprueba.", I("4.1.4", "1.1.2"))
          ] }
      ],
      dificil: [
        { id: "buzon", ciudad: "Helsinki", nombre: "El buzón de Max", guia: "max",
          intro: "Estos tramposos son profesionales. Algunos casi copian la dirección del cole. ¡Lupa en mano!",
          items: [
            M("sms", "PAQUETES-24", "", "Tu paquete está retenido. Paga 1,99 € hoy o se devolverá: paquetes-envio24.info/pago", true, ["enl", "prisa", "datos"],
              "Un enlace raro para pagar con prisa: así roban los datos de las tarjetas."),
            M("correo", "Tu profe de TIAC <profe.tiac@educa.jcyl.es>", "Rúbrica del pódcast", "Como os dije en clase, os adjunto la rúbrica del pódcast en PDF.", false, null,
              "Remitente del cole, lo que se habló en clase y un PDF: fiable.", { adjunto: "rubrica_podcast.pdf" }),
            M("correo", "Tu profe de TIAC <profe.tiac@educa-jcyl.net>", "URGENTE: tu nota de TIAC", "Abre el archivo y activa las macros para ver tu nota antes de esta noche.", true, ["rem", "adj", "prisa"],
              "¡Fíjate! «educa-jcyl.net» no es «educa.jcyl.es». Copia el nombre del profe, mete prisa y trae un archivo peligroso.", { adjunto: "notas.zip" }),
            M("chat", "Grupo «5.º oficial» (nuevo)", "", "Instala esta app para ver quién mira tu perfil 👀", true, ["enl", "adj", "premio"],
              "Las apps de fuera de la tienda oficial pueden ser espías (spyware). Y nadie puede ver quién mira tu perfil.", { adjunto: "miraperfil.apk", i5: "4.3.3" }),
            E("Un programa escondido dentro de un juego «gratis» que abre la puerta de tu ordenador a otros se llama…", ["Troyano", "Antivirus", "Cookie"], 0,
              "Como el caballo de Troya: parece un regalo, pero dentro trae una trampa.", I("4.3.3")),
            E("Un programa que espía lo que escribes y lo que miras se llama…", ["Adware", "Spyware", "Navegador"], 1,
              "Spyware = programa espía. El adware es el que te llena la pantalla de anuncios.", I("4.3.3"))
          ] },
        { id: "casi", ciudad: "Tallin", nombre: "Correos casi perfectos", guia: "max",
          intro: "Estos mensajes parecen de verdad. Solo una nariz experta los descubre.",
          items: [
            M("correo", "Educacyl <no-responder@educa.jcyI.es>", "Actualiza tu contraseña", "Por seguridad, cambia tu contraseña aquí: educa.jcyI.es/cambio", true, ["rem", "enl", "datos"],
              "¡Lupa! «jcyI» lleva una I mayúscula en lugar de la l. Es una dirección disfrazada."),
            M("correo", "Secretaría del cole <secretaria@educa.jcyl.es>", "Calendario de enero", "Os enviamos el calendario del trimestre. No hace falta responder.", false, null,
              "Dirección correcta del cole, sin prisas ni enlaces raros: fiable.", { adjunto: "calendario.pdf" }),
            M("sms", "+34 6XX XXX XXX", "", "Hola, soy tu profe. He perdido el móvil y este es mi número nuevo. ¿Me pasas el código que te va a llegar?", true, ["rem", "datos"],
              "Te suplantan para robarte la cuenta con el código. Tu profe nunca te lo pediría."),
            M("chat", "Tienda de juegos", "", "Oferta: 10.000 monedas gratis. Descarga ya el instalador 💰", true, ["premio", "adj"],
              "Monedas gratis + instalador de fuera de la tienda oficial = posible virus.", { adjunto: "MonedasGratis.apk", i5: "4.3.3" }),
            E("¿Qué es el «smishing»?", ["Phishing por SMS", "Un juego de móviles", "Un antivirus"], 0,
              "Es el mismo engaño, pero por mensaje de texto.")
          ] },
        { id: "detector", ciudad: "Riga", nombre: "Detector de cadenas y virus", guia: "cartonio",
          intro: "Mi último invento: un detector de cadenas y virus. ¿Me ayudas a probarlo?",
          items: [
            M("chat", "Grupo «Familia»", "", "La empresa del juego regala 500 € a quien reenvíe esto a 20 contactos 🤑", true, ["premio"],
              "Ninguna empresa regala dinero por reenviar mensajes. Es una cadena falsa.", I("4.1.4", "1.1.3")),
            M("correo", "Ana, tu compañera <ana.c@educa.jcyl.es>", "Apuntes de Ciencias", "Te paso los apuntes que me pediste en clase.", false, null,
              "Una compañera del cole, algo que pediste y un documento: fiable.", { adjunto: "apuntes.docx" }),
            E("Te llega un vídeo de un famoso pidiendo dinero «para una causa». La voz suena rara. ¿Qué piensas?", ["Seguro que es él", "Puede ser un montaje hecho con IA: no pago nada y lo compruebo", "Le mando dinero rápido"], 1,
              "Con IA se pueden imitar caras y voces. Se comprueba siempre en fuentes oficiales.", I("4.1.4", "1.1.2")),
            E("¿Qué hace un antivirus?", ["Busca y bloquea programas peligrosos", "Borra todos los archivos", "Envía correos"], 0,
              "Es como un vigilante del ordenador.", I("4.3.3")),
            E("¿Por qué hay que actualizar el ordenador y las apps?", ["Porque las actualizaciones arreglan fallos de seguridad", "Para que cambien de color", "No hace falta"], 0,
              "Cada actualización tapa agujeros por los que podrían entrar los virus.", I("4.3.3"))
          ] }
      ]
    },
    ac: [
      { id: "ac-buzon", ciudad: "Dublín", nombre: "¿Lo abro?", guia: "max", i5: "4.1.4",
        intro: "Guau. Soy Max. Mira quién te escribe.",
        items: [
          M("chat", "👩‍🏫 Tu profe", "", "Mañana traemos los cascos 🎧", false, null, "Es tu profe. ¡Lo puedes abrir!"),
          M("chat", "👾 Alguien que no conoces", "", "¡Has ganado una consola! 🎮 Pulsa aquí", true, null, "No lo conoces y promete un premio. ¡Es una trampa!"),
          M("chat", "👵 Tu abuela", "", "Te quiero mucho ❤️", false, null, "Es tu abuela. ¡Puedes abrirlo!"),
          M("chat", "👾 Alguien que no conoces", "", "Dime tu contraseña 🔑", true, null, "Nunca des tu contraseña. Avisa a un adulto.", I("4.3.3"))
        ] },
      { id: "ac-archivos", ciudad: "Londres", nombre: "Archivos raros", guia: "cartonio", i5: "4.3.3",
        intro: "Soy Cartonio. Hay archivos que traen virus.",
        items: [
          E("Un archivo de alguien que no conoces. ¿Lo abres?", SI_NO, 1, "No lo abras. Puede traer un virus."),
          E("Ves un correo raro. ¿Qué haces?", ["🙋 Aviso a un adulto", "👆 Lo abro"], 0, "¡Muy bien! Avisa a un adulto.", I("4.1.4")),
          E("Un virus es…", ["🦠 Algo malo para el ordenador", "🎁 Un regalo"], 0, "Sí, el virus estropea el ordenador."),
          E("Tu profe te manda la ficha de clase. ¿La abres?", SI_NO, 0, "Sí. Es tu profe y la esperabas.", I("4.1.4"))
        ] }
    ]
  },

  /* =============================================================================================================
     DETECTIVES DE LA RED (2.º trimestre) · 5.º 4.1.3, 2.1.3, 1.1.4 · 6.º 4.1.3, 1.1.3
     ============================================================================================================= */
  {
    slug: "detectives", titulo: "Detectives de la Red", corto: "Detectives", trimestre: 2, i5: "4.1.3", i6: "4.1.3",
    intro: "Misiones de webs falsas, anuncios trampa y bulos.",
    niveles: {
      facil: [
        { id: "web", ciudad: "París", nombre: "El navegador vigía", guia: "frijolito",
          intro: "Soy Frijolito. Desde debajo de mi sombrero lo veo todo: antes de entrar en una web, mira la dirección y el candado.",
          items: [
            W("https://www.educa.jcyl.es", true, "Portal de Educación de Castilla y León", "Noticias, calendario escolar y acceso a tu cuenta Educacyl.", true,
              "Dirección conocida, con candado y «https»: es la web oficial."),
            W("http://juegos-gratis-ya.win/descarga", false, "¡¡1000 JUEGOS GRATIS!!", "Escribe la contraseña de tu correo para empezar la descarga.", false,
              "Sin candado, nombre raro y te pide la contraseña del correo. ¡Sal de ahí y avisa a un adulto!"),
            E("¿Qué significa el candado 🔒 al lado de la dirección de una web?", ["Que lo que escribo viaja protegido (cifrado)", "Que la web es de la policía", "Que no puedo entrar"], 0,
              "El candado y el «https» dicen que la conexión va protegida. Aun así, hay que mirar que la dirección sea la de verdad."),
            W("https://www.rae.es", true, "Real Academia Española", "Diccionario de la lengua española. Busca el significado de una palabra.", true,
              "Web oficial conocida, con candado: puedes entrar a buscar palabras.")
          ] },
        { id: "anuncios", ciudad: "Lyon", nombre: "Anuncios trampa", guia: "frijolito", i5: "1.1.4",
          intro: "¡Miau! Algunos botones gigantes no son lo que parecen.",
          items: [
            E("En una web sale un botón gigante que parpadea: «¡DESCARGAR!». ¿Qué es seguramente?", ["Un anuncio trampa", "El botón del cole", "Un dibujo"], 0,
              "Los anuncios trampa se disfrazan de botones para que pulses sin pensar."),
            E("Sale un aviso: «Tu ordenador tiene 5 virus, pulsa aquí». ¿Qué haces?", ["Pulso rápido", "No pulso, cierro la pestaña y aviso a un adulto", "Pulso dos veces"], 1,
              "Las webs no pueden saber si tu ordenador tiene virus. Es un anuncio que asusta.", I("1.1.4", "4.1.3")),
            CL("¿Es contenido de la web o un anuncio?", ["📄 Contenido", "📢 Anuncio"],
              [["El texto que explica los planetas", 0], ["¡Gana un móvil! Pulsa aquí", 1], ["Las fotos del artículo con su pie de foto", 0], ["Descarga este juego GRATIS ya", 1]],
              "Los anuncios prometen cosas, meten prisa y suelen llevar la palabra «Publicidad» o «Anuncio»."),
            E("¿Qué significa «Download» en una web?", ["Descargar", "Borrar", "Salir"], 0,
              "Download = descargar. Upload = subir. Share = compartir.")
          ] },
        { id: "bulos", ciudad: "Marsella", nombre: "Cazabulos", guia: "pini", i5: "2.1.3", i6: "1.1.3",
          intro: "Aquí cazamos noticias falsas, los bulos.",
          items: [
            E("Te llega: «¡URGENTE! Mañana no hay cole en toda España. Reenvía a todos». ¿Qué haces?", ["Lo reenvío a toda la clase", "Lo compruebo en la web del cole o pregunto a un adulto antes", "Me quedo en casa"], 1,
              "Antes de compartir, se comprueba en un sitio fiable. Si es un bulo, no lo reenvíes."),
            CL("¿Te fías o lo compruebas antes?", ["👍 Me fío", "🔍 Lo compruebo"],
              [["El ayuntamiento anuncia en su web, con fecha, que la biblioteca abre el sábado", 0], ["¡¡INCREÍBLE!! Un gato aprende a hablar inglés en 3 días", 1],
               ["Si no reenvías este mensaje, tu móvil se borrará", 1], ["El cole publica en su web el menú del comedor de enero", 0]],
              "Si viene de una web oficial con fecha, es fiable. Si es increíble, asusta o pide reenviar, compruébalo."),
            E("¿Cuál es una pista de que una noticia puede ser falsa?", ["Tiene autor, fecha y fuente", "El titular está en MAYÚSCULAS y mete prisa", "Sale en varios periódicos serios"], 1,
              "Los bulos suelen gritar (mayúsculas), asustar y meter prisa para que los compartas sin pensar."),
            E("¿Quién te puede ayudar a saber si una noticia es verdad?", ["Un adulto de confianza o una web oficial", "Un desconocido de un chat", "Nadie"], 0,
              "Ante la duda, pregunta a un adulto o busca la fuente oficial.")
          ] }
      ],
      medio: [
        { id: "web", ciudad: "Roma", nombre: "El navegador vigía", guia: "frijolito",
          intro: "¡Miau, ojo! Algunas webs trampa también tienen candado. Mira bien el nombre.",
          items: [
            W("https://www.educa-jcyl-premios.top/login", true, "Gana una tablet", "Escribe tu usuario y contraseña de Educacyl para participar en el sorteo.", false,
              "Tiene candado, pero el nombre no es el del cole y te pide la contraseña. El candado solo no basta."),
            W("https://www.aemet.es", true, "Agencia Estatal de Meteorología", "Consulta el tiempo de mañana en tu pueblo.", true,
              "Web oficial del tiempo, con candado. Puedes entrar."),
            E("Entras en una web y sale: «Usamos cookies». [Aceptar todas] [Rechazar las no necesarias] [Configurar]. ¿Qué pulsas?", ["Aceptar todas", "Rechazar las no necesarias", "Cierro el ordenador"], 1,
              "Rechazando las no necesarias, la web funciona igual y guarda menos datos sobre ti."),
            E("¿Qué son las cookies de una web?", ["Pequeños archivos que guardan lo que haces en esa web", "Galletas que te mandan a casa", "Un tipo de antivirus"], 0,
              "Las cookies recuerdan lo que haces (idioma, lo que miras…). Algunas sirven para enseñarte publicidad."),
            W("http://www.pinitienda.es/pago", false, "Paga tu pedido", "Escribe el número de la tarjeta de tus padres.", false,
              "Sin candado y pidiendo una tarjeta: sal y avisa a tu familia. Las compras las hace un adulto.")
          ] },
        { id: "navegador", ciudad: "Florencia", nombre: "Navegador a fondo", guia: "frijolito",
          intro: "Hoy miramos cada letra de la dirección. ¡Que no se escape ninguna trampa!",
          items: [
            W("https://www.museodelprado.es", true, "Museo del Prado", "Visita virtual de las obras del museo.", true,
              "Web oficial de un museo, con candado: puedes entrar."),
            W("http://descargas-gratis-juegos.net/juego.exe", false, "Juego completo GRATIS", "Pulsa para descargar juego.exe", false,
              "Sin candado y descargando un programa de una web desconocida: peligro de virus."),
            W("https://www.superjuegos-premio.win/ganador", true, "¡Eres el visitante 1.000.000!", "Escribe tu nombre y tu teléfono para recibir tu premio.", false,
              "Los «visitantes premiados» son un truco clásico para conseguir datos."),
            E("¿Qué significa «https» al principio de la dirección?", ["Que la conexión va cifrada", "Que la web es gratis", "Que es una web de juegos"], 0,
              "La «s» es de «seguro»: lo que escribes viaja protegido."),
            E("Dos webs dicen cosas distintas sobre un dato de tu trabajo. ¿En cuál confías más?", ["En la de una institución oficial o una enciclopedia con autor y fecha", "En la que tiene más anuncios", "En la primera que sale"], 0,
              "Las fuentes oficiales y con autor son más fiables.", I("2.1.3", "1.1.3"))
          ] },
        { id: "bulos", ciudad: "Venecia", nombre: "Cazabulos", guia: "pini", i5: "2.1.3", i6: "1.1.3",
          intro: "Los bulos corren más que yo saltando de pino en pino. ¡A cazarlos!",
          items: [
            CL("¿Te fías o lo compruebas antes?", ["👍 Me fío", "🔍 Lo compruebo"],
              [["Noticia con autor y fecha que también sale en otros medios", 0], ["Audio: «Mi tío, que es médico, dice que…» (no dice quién es)", 1],
               ["Foto de un tiburón nadando por una calle inundada, sin fuente", 1], ["La web del Ministerio de Educación publica el calendario escolar", 0]],
              "Sin autor ni fuente, o con algo increíble, toca comprobar."),
            E("Una inteligencia artificial te da un dato para tu trabajo. ¿Qué haces?", ["Lo copio tal cual", "Lo compruebo en otra web fiable antes de usarlo", "Le pregunto otra vez hasta que me guste"], 1,
              "Las IA a veces se equivocan o se inventan datos. Siempre se comprueba en una fuente fiable."),
            E("¿Qué haces ANTES de compartir una noticia?", ["Miro quién la escribe, la fecha y si sale en otro medio", "La comparto si tiene muchos «me gusta»", "La comparto si me la manda un amigo"], 0,
              "Autor, fecha y otra fuente: los tres superpoderes del cazabulos."),
            E("Un titular dice: «Científicos confirman que los dinosaurios siguen vivos». ¿Qué haces?", ["Lo comparto", "Busco si lo dicen otros medios serios y miro la fecha", "Me lo creo"], 1,
              "Una noticia tan increíble la publicarían todos los medios serios. Si no, es un bulo.")
          ] }
      ],
      dificil: [
        { id: "web", ciudad: "Atenas", nombre: "El navegador vigía", guia: "frijolito",
          intro: "Mis ojos de gato ven letras cambiadas y nombres escondidos. ¡Lee la dirección entera!",
          items: [
            W("https://www.educa.jcyl.es.cuentas-seguras.top/entrar", true, "Educacyl · Inicia sesión", "Tu sesión ha caducado. Vuelve a escribir tu usuario y contraseña.", false,
              "Lo que manda es el final: «…cuentas-seguras.top». Empieza como la del cole para engañarte."),
            W("https://www.bibIiotecapini.es", true, "Biblioteca Pini", "Inicia sesión con tu cuenta del cole para reservar libros.", false,
              "Mira bien: «bibIiotecapini» tiene una I mayúscula en lugar de una l. Es una web disfrazada."),
            W("https://www.educa.jcyl.es/es/calendario-escolar", true, "Calendario escolar", "Días festivos y vacaciones del curso.", true,
              "Es la web oficial (termina en educa.jcyl.es y luego viene la página). Puedes entrar."),
            E("Pulsas «Aceptar todas las cookies» en muchas webs. ¿Qué puede pasar?", ["Nada, no sirven para nada", "Varias empresas guardan lo que haces para enseñarte publicidad", "El ordenador se apaga"], 1,
              "Las cookies de publicidad siguen lo que haces de web en web para conocer tus gustos."),
            E("¿Cómo se borran las cookies del navegador?", ["Apagando la pantalla", "En Configuración → Privacidad → Borrar datos de navegación", "No se pueden borrar"], 1,
              "En la configuración del navegador puedes borrar cookies e historial.")
          ] },
        { id: "gemelas", ciudad: "Sofía", nombre: "Webs gemelas", guia: "frijolito",
          intro: "Hay webs que son gemelas falsas de otras. ¿Sabrás distinguirlas?",
          items: [
            W("https://www.ine.es", true, "Instituto Nacional de Estadística", "Datos de población de España y de cada provincia.", true,
              "Web oficial de datos, perfecta para comprobar cifras de un trabajo."),
            W("https://www.educa.jcyl-es.com/login", true, "Educacyl", "Inicia sesión con tu usuario y contraseña.", false,
              "«jcyl-es.com» no es «jcyl.es». Un guion y un «.com» lo cambian todo."),
            W("https://www.aemet.es.tiempo-gratis.click", true, "El tiempo GRATIS", "Instala nuestra app para ver el tiempo.", false,
              "El nombre real es «tiempo-gratis.click»; «aemet.es» solo es el disfraz del principio."),
            E("En la dirección «https://www.ejemplo.es/noticias», ¿cuál es el nombre de la web?", ["ejemplo.es", "noticias", "https"], 0,
              "El nombre es lo que va justo antes de la primera barra «/»."),
            E("Un buscador muestra arriba un resultado con la palabra «Patrocinado». ¿Qué es?", ["Un anuncio que alguien ha pagado", "La web más fiable", "Una web del cole"], 0,
              "Los resultados patrocinados son publicidad: no siempre son lo que buscas.", I("1.1.4", "4.1.3"))
          ] },
        { id: "bulos", ciudad: "Bucarest", nombre: "Cazabulos experto", guia: "pini", i5: "2.1.3", i6: "1.1.3",
          intro: "¡Bulos hechos con inteligencia artificial! Si superas esta misión, eres casi experto.",
          items: [
            CL("¿Te fías o lo compruebas antes?", ["👍 Me fío", "🔍 Lo compruebo"],
              [["Vídeo de un famoso diciendo algo increíble; la boca no va a la vez que la voz", 1], ["Artículo de una enciclopedia con las fuentes al final", 0],
               ["Captura de una «noticia» sin enlace a la web original", 1], ["Noticia del periódico de tu provincia con autor y fecha de hoy", 0],
               ["Cadena: «Una empresa regala 500 € si reenvías esto a 10 personas»", 1]],
              "Sin fuente original, con detalles raros o con premios por reenviar: se comprueba antes."),
            E("Las imágenes hechas con inteligencia artificial…", ["Siempre se notan", "Pueden parecer reales: hay que mirar detalles raros (manos, letras, sombras) y buscar la fuente", "Siempre son verdad"], 1,
              "Las IA hacen imágenes muy reales. Busca detalles raros y de dónde sale la imagen."),
            E("¿Qué hace un buen detective de bulos?", ["Busca la fuente original, mira la fecha y lo contrasta en otro medio", "Se fía si tiene muchas visitas", "Comparte primero y pregunta después"], 0,
              "Fuente, fecha y contraste: los tres superpoderes."),
            E("Ves una foto increíble. ¿Cómo puedes buscar de dónde sale?", ["Con la búsqueda por imagen del buscador", "Mirándola más fuerte", "Preguntando a desconocidos en un chat"], 0,
              "La búsqueda por imagen enseña dónde se publicó antes y si está trucada.")
          ] }
      ]
    },
    ac: [
      { id: "ac-web", ciudad: "París", nombre: "¿Entro o salgo?", guia: "frijolito", i5: "4.1.3",
        intro: "Soy Frijolito. Busca el candado.",
        items: [
          W("https://www.educa.jcyl.es", true, "🏫 Mi cole", "", true, "Es la web del cole y tiene candado. ¡Puedes entrar!"),
          W("http://premio-gratis.win", false, "🎁 ¡¡PREMIO!! Pulsa aquí", "", false, "No tiene candado y promete un premio. ¡Sal!"),
          E("¿Qué buscas antes de entrar en una web?", ["🔒 El candado", "🎁 Un premio", "🌈 Colores"], 0, "¡Muy bien! El candado."),
          E("Sale un botón gigante que parpadea. ¿Lo pulsas?", SI_NO, 1, "No. Es un anuncio trampa.", I("1.1.4"))
        ] },
      { id: "ac-bulos", ciudad: "Marsella", nombre: "¿Verdad o mentira?", guia: "pini", i5: "2.1.3",
        intro: "Soy Pini. En internet hay mentiras.",
        items: [
          E("Un mensaje dice: ¡un gato que habla! 🐱🗣️", ["🤔 Pregunto a un adulto", "✅ Es verdad seguro"], 0, "Muy bien. Pregunta a un adulto."),
          E("Un mensaje dice: ¡Reenvía esto a todos!", ["✋ No lo reenvío", "📤 Lo reenvío"], 0, "¡Eso es! No lo reenvíes."),
          CL("¿Me fío o pregunto?", ["👍 Me fío", "🤔 Pregunto"],
            [["🏫 La web del cole: menú del comedor", 0], ["🦄 Hay un unicornio en la calle", 1], ["📢 ¡TODOS A REENVIAR!", 1]],
            "La web del cole es de fiar. Lo raro, se pregunta.")
        ] }
    ]
  },

  /* =============================================================================================================
     ESCUDO DIGITAL (3.er trimestre) · 5.º 4.2.3 · 6.º 4.2.2, 4.1.3, 4.2.1
     ============================================================================================================= */
  {
    slug: "escudo", titulo: "Escudo Digital", corto: "Escudo Digital", trimestre: 3, i5: "4.2.3", i6: "4.2.2",
    intro: "Misiones de suplantación de identidad, cuentas robadas y fotos con permiso.",
    niveles: {
      facil: [
        { id: "protocolo", ciudad: "Berna", nombre: "Parar, comprobar, pedir ayuda", guia: "caramelo",
          intro: "¡Hola! Soy Caramelo. Cuando algo raro pasa en la red, tengo un escudo de tres pasos.",
          items: [
            { t: "ordena", txt: "Te llega un mensaje raro que te pide algo con prisa. Elige los 3 pasos del escudo (hay uno que NO se hace).",
              pasos: ["Paro: no hago nada con prisa", "Compruebo si es verdad", "Pido ayuda a un adulto"], trampas: ["Hago lo que me dice el mensaje"], antes: [],
              exp: "Parar, comprobar y pedir ayuda: así se frenan casi todas las trampas." },
            E("Te escribe alguien con la foto de tu amigo, pero con un número nuevo, y te pide dinero. ¿Qué haces?", ["Le mando dinero", "Paro y lo compruebo llamando a mi amigo a su número de siempre, con un adulto", "Le doy mi contraseña"], 1,
              "Pueden copiar la foto de tu amigo. Comprueba por otro camino."),
            E("¿Cómo se llama hacerse pasar por otra persona en internet?", ["Suplantación de identidad", "Netiqueta", "Un juego"], 0,
              "Suplantar es hacerse pasar por otro. Se puede denunciar."),
            E("Alguien usa tu nombre en un juego para insultar a otros. ¿Qué haces?", ["Insulto yo también", "Se lo cuento a un adulto y lo denunciamos en el juego", "Me callo"], 1,
              "Contarlo y denunciarlo protege tu nombre.")
          ] },
        { id: "disfrazados", ciudad: "Zúrich", nombre: "Mensajes disfrazados", guia: "max", i6: "4.1.3",
          intro: "¡Guau! Hay quien se disfraza de alguien que conoces. Mi nariz lo descubre.",
          items: [
            M("chat", "Pini_oficial_cole (perfil nuevo)", "", "¡Hola! Soy Pini, la mascota del cole. Dame tu contraseña para darte una insignia.", true, null,
              "Pini nunca te pediría la contraseña. Es un perfil que suplanta a la mascota."),
            M("sms", "Tu profe (número que no conoces)", "", "Pásame tu usuario y contraseña de Educacyl, que los necesito.", true, null,
              "Ningún profe pide contraseñas, y menos desde un número desconocido."),
            M("correo", "Tu profe de TIAC <profe.tiac@educa.jcyl.es>", "Recuerda", "Mañana es la excursión. Traed gorra y agua.", false, null,
              "Dirección del cole y aviso normal: fiable."),
            E("¿Te pide tu profe la contraseña por mensaje?", ["Nunca", "Siempre", "Los lunes"], 0,
              "Si alguien que dice ser tu profe te la pide, es una trampa.")
          ] },
        { id: "fotos", ciudad: "Ginebra", nombre: "Fotos con permiso", guia: "caramelo",
          intro: "Mi imagen es mía y la tuya es tuya. ¡Pedimos permiso!",
          items: [
            E("Quieres subir una foto en la que sale tu prima. ¿Qué haces?", ["La subo", "Le pido permiso antes", "La subo y la borro luego"], 1,
              "Cada persona decide sobre sus fotos.", I("4.2.3", "4.2.1")),
            E("Un compañero sube una foto tuya sin permiso. ¿Qué haces?", ["Le pido que la quite y, si no lo hace, se lo cuento a un adulto", "Subo yo una suya", "Nada"], 0,
              "Pedir que la quite y avisar a un adulto, sin vengarse."),
            CL("¿Necesitas permiso para publicarlo?", ["✅ Puedo sin preguntar", "🙋 Pido permiso"],
              [["Una foto de mi dibujo", 0], ["Una foto de mis amigos en el recreo", 1], ["Un vídeo de mi hermano bailando", 1], ["Una foto del paisaje de la excursión, sin personas", 0]],
              "Si sale otra persona, se pide permiso.", I("4.2.3", "4.2.1"))
          ] }
      ],
      medio: [
        { id: "robada", ciudad: "Varsovia", nombre: "Cuenta robada", guia: "caramelo",
          intro: "Si te roban la cuenta, ¡no pasa nada si sabes qué hacer!",
          items: [
            { t: "ordena", txt: "Alguien ha entrado en tu cuenta. Elige los 4 pasos que harías (sobran dos que NO se hacen).",
              pasos: ["Paro y no contesto a nada raro", "Cambio la contraseña con ayuda de un adulto", "Aviso a mis contactos de que no era yo", "Lo denuncio en la red social o en el juego"],
              trampas: ["Creo otra cuenta y me olvido", "Escribo cosas feas a quien fue"], antes: [],
              exp: "Recuperar la cuenta, avisar y denunciar. Pueden ir en otro orden; lo importante es hacerlos todos con un adulto." },
            E("Tus amigos reciben mensajes raros desde tu cuenta que no has escrito tú. ¿Qué ha pasado seguramente?", ["Alguien ha entrado en mi cuenta y me está suplantando", "Mi cuenta se ha vuelto loca", "Nada"], 0,
              "Hay que cambiar la contraseña y avisar enseguida."),
            E("¿Cómo puede alguien robarte la cuenta?", ["Si le das tu contraseña o la escribes en una web falsa", "Mirando tu foto", "Por tu color favorito"], 0,
              "Casi siempre es porque alguien consigue la contraseña con engaños.", I("4.2.3", "4.1.3")),
            E("Recibes un mensaje de «tu amiga» desde otra cuenta pidiéndote fotos tuyas. ¿Qué haces?", ["Se las mando", "Compruebo con ella en persona o por su número de siempre y aviso a un adulto", "Le pido las suyas"], 1,
              "Primero se comprueba que de verdad es ella.")
          ] },
        { id: "phishing", ciudad: "Cracovia", nombre: "Cebos para pescar cuentas", guia: "max", i6: "4.1.3",
          intro: "Algunos lanzan cebos para pescar cuentas. ¡No piques!",
          items: [
            M("correo", "Soporte del juego <ayuda@juego-soporte.online>", "Has ganado la skin legendaria", "Entra con tu usuario y contraseña en juego-soporte.online para recogerla.", true, ["rem", "enl", "premio", "datos"],
              "Premio + enlace raro + contraseña = te quieren robar la cuenta."),
            M("chat", "Tu amigo Leo (en tus contactos)", "", "¿Vienes al parque después de comer?", false, null,
              "Un amigo de tus contactos con un mensaje normal: fiable."),
            M("chat", "Leo_2 (perfil nuevo)", "", "Soy Leo, me han cerrado la cuenta. Dame tu contraseña para entrar en la tuya y jugar.", true, ["rem", "datos"],
              "Perfil nuevo que se hace pasar por Leo y te pide la contraseña: suplantación."),
            E("¿Qué pista dice que un perfil puede ser falso?", ["Es nuevo, tiene pocas fotos y te pide cosas raras", "Tiene tu misma edad", "Usa emojis"], 0,
              "Perfil nuevo + peticiones raras = desconfía.", I("4.2.3", "4.2.2"))
          ] },
        { id: "blindado", ciudad: "Vilna", nombre: "Perfil blindado", guia: "caramelo", i6: "4.2.1",
          intro: "Un buen perfil es un escudo. ¡Vamos a blindarlo!",
          items: [
            { t: "perfil", txt: "Blinda este perfil para que nadie pueda suplantarte con tus datos.",
              ajustes: [{ x: "🔒 Cuenta privada", on: true }, { x: "👀 Que mi perfil salga a desconocidos en las búsquedas", on: false },
                { x: "🖼️ Foto de perfil: un avatar", on: true }, { x: "📍 Poner mi ubicación en cada foto", on: false }, { x: "🏫 Mostrar en qué cole estudio", on: false }],
              exp: "Cuantos menos datos se vean, más difícil es que alguien se haga pasar por ti." },
            E("¿Qué nombre de usuario es más seguro?", ["lucia.garcia.2015", "ArdillaVeloz", "lucia_calle_mayor_3"], 1,
              "Un apodo no dice quién eres ni dónde vives."),
            E("Alguien que no conoces quiere ser tu amigo y dice que tiene tu edad. ¿Qué haces?", ["Lo acepto", "No lo acepto sin preguntar a mi familia: puede no ser quien dice", "Le paso mi número"], 1,
              "En internet cualquiera puede mentir sobre su edad.", I("4.2.3", "4.2.2"))
          ] }
      ],
      dificil: [
        { id: "protocolo", ciudad: "Budapest", nombre: "Protocolo escudo", guia: "caramelo",
          intro: "Protocolo completo de la Ciberpatrulla. ¡Esto es de expertos!",
          items: [
            { t: "ordena", txt: "Alguien se hace pasar por ti en una red social. Elige los 5 pasos y ponlos en orden (sobran dos).",
              pasos: ["Paro y no hago nada con prisa", "Guardo pruebas (capturas)", "Compruebo qué ha pasado con un adulto", "Cambio las contraseñas y cierro las sesiones", "Lo denunciamos en la red social"],
              trampas: ["Pago lo que me piden", "Borro todo sin contarlo"], antes: [[1, 4]],
              exp: "Lo importante: guardar las pruebas ANTES de denunciar, porque las necesitarás. Lo demás puede ir en otro orden." },
            E("Alguien crea un perfil falso de tu profe y escribe a la clase. ¿Qué hacéis?", ["Seguirle el juego", "No contestar, hacer capturas y avisar al profe de verdad y a la familia", "Escribirle cosas feas"], 1,
              "No contestar, guardar pruebas y avisar."),
            E("¿La suplantación de identidad puede ser un delito?", ["Sí, y se puede denunciar", "No, es una broma", "Solo si es de un famoso"], 0,
              "Hacerse pasar por otra persona para hacer daño puede ser delito."),
            E("Un mensaje dice: «Si no me mandas 20 €, publico tus fotos». ¿Qué haces?", ["Pago para que pare", "No pago, no contesto, guardo pruebas y se lo cuento a un adulto (y al 017)", "Le mando más fotos"], 1,
              "Nunca se paga ni se negocia. Se guarda todo y se pide ayuda.")
          ] },
        { id: "anzuelos", ciudad: "Zagreb", nombre: "Anzuelos de experto", guia: "max", i6: "4.1.3",
          intro: "Los mejores anzuelos parecen oficiales. ¡Olfato a tope!",
          items: [
            M("correo", "Equipo de seguridad <seguridad@cuenta-escolar-verificacion.com>", "Actividad sospechosa en tu cuenta", "Verifica tu identidad en 24 horas o perderás tus archivos: cuenta-escolar-verificacion.com", true, ["rem", "enl", "prisa", "datos"],
              "Te asustan con perder tus archivos para que escribas la contraseña en su web."),
            M("correo", "Tu profe de TIAC <profe.tiac@educa.jcyl.es>", "Recuerda cerrar sesión", "En los ordenadores del aula, cerrad siempre la sesión al terminar.", false, null,
              "Un consejo de tu profe desde la dirección del cole: fiable."),
            M("chat", "Soporte_Oficial_Juego ✔️ (te escribe por privado)", "", "Tu cuenta tiene un error. Envíanos una foto del código que te llega al móvil.", true, ["rem", "datos"],
              "El soporte de verdad no escribe por privado pidiendo códigos. Aunque lleve ✔️."),
            E("Un QR pegado en la calle promete «wifi gratis» y te pide tu usuario y contraseña del cole. ¿Qué haces?", ["Lo escaneo y la escribo", "No escribo nada: puede llevarme a una web falsa", "Lo comparto"], 1,
              "Un QR también puede llevar a una web trampa.")
          ] },
        { id: "identidad", ciudad: "Liubliana", nombre: "Identidad a salvo", guia: "caramelo", i6: "4.2.1",
          intro: "Una prueba difícil del escudo: proteger quién eres.",
          items: [
            CL("¿Te protege o ayuda a que te suplanten?", ["🛡️ Me protege", "⚠️ Ayuda a suplantarme"],
              [["Tener activada la verificación en dos pasos", 0], ["Publicar mi fecha de nacimiento y mi cole", 1], ["Contestar un test «¿cómo se llama tu mascota y tu calle?»", 1],
               ["Cuenta privada y apodo", 0], ["Aceptar a desconocidos", 1]],
              "Los datos personales sirven de pistas para robar cuentas o hacerse pasar por ti."),
            E("¿Por qué son peligrosos los test tipo «tu nombre de superhéroe es tu mascota + tu calle»?", ["Porque esas respuestas se usan como pistas para robar cuentas", "Porque son aburridos", "No lo son"], 0,
              "Mascota, calle o cole son las preguntas de seguridad de muchas cuentas."),
            E("Ves que están suplantando a un compañero. ¿Qué haces?", ["No lo difundo, le aviso y se lo cuento a un adulto", "Me río", "Lo comparto"], 0,
              "Ayudar a quien lo sufre también es parte del escudo.", I("4.2.3", "4.2.2"))
          ] }
      ]
    },
    ac: [
      { id: "ac-escudo", ciudad: "Berna", nombre: "Paro y pido ayuda", guia: "caramelo", i5: "4.2.3",
        intro: "Soy Caramelo. Si algo es raro, paro y pido ayuda.",
        items: [
          E("Algo de internet te da miedo 😟. ¿Qué haces?", ["🙋 Se lo cuento a un adulto", "🤐 Me lo callo"], 0, "¡Muy bien! Cuéntaselo a un adulto."),
          E("Alguien dice que es tu amigo, pero no lo conoces.", ["✋ Paro y pregunto", "😀 Le hago caso"], 0, "Muy bien. Para y pregunta a un adulto."),
          M("chat", "👾 Alguien que no conoces", "", "Soy Pini 🐿️. Dame tu contraseña.", true, null, "Pini no pide contraseñas. ¡Es una trampa!"),
          E("¿Subes una foto de tu amiga sin preguntar?", SI_NO, 1, "No. Primero le preguntas.")
        ] },
      { id: "ac-fotos", ciudad: "Ginebra", nombre: "Fotos con permiso", guia: "caramelo", i5: "4.2.3",
        intro: "Las fotos de otras personas, con permiso.",
        items: [
          CL("¿Pido permiso?", ["✅ No hace falta", "🙋 Pido permiso"], [["🖍️ Mi dibujo", 0], ["👫 Mis amigos", 1], ["🌳 Un árbol", 0], ["👦 Mi hermano", 1]],
            "Si sale una persona, pides permiso."),
          E("Alguien sube tu foto y no te gusta.", ["🙋 Se lo cuento a un adulto", "😡 Me enfado y grito"], 0, "Muy bien. Un adulto te ayuda."),
          E("Alguien te escribe cosas feas. ¿Contestas?", SI_NO, 1, "No contestes. Cuéntaselo a un adulto.")
        ] }
    ]
  },

  /* =============================================================================================================
     REDES SOCIALES (3.er trimestre) · 5.º 4.2.2, 4.2.3 · 6.º 4.2.1, 4.2.2
     ============================================================================================================= */
  {
    slug: "redes", titulo: "Redes Sociales", corto: "Redes Sociales", trimestre: 3, i5: "4.2.2", i6: "4.2.1",
    intro: "Misiones de datos personales, perfil seguro, huella digital y ciberacoso.",
    niveles: {
      facil: [
        { id: "datos", ciudad: "Barcelona", nombre: "La mochila de datos", guia: "caramelo",
          intro: "¡Hola! Soy Caramelo. En mi mochila llevo cosas que puedo enseñar… y otras que me guardo solo para mí.",
          items: [
            CL("¿Lo puedes contar en internet o te lo guardas?", ["😀 Lo puedo contar", "🔒 Me lo guardo"],
              [["Mi color favorito", 0], ["Mi dirección de casa", 1], ["Mi contraseña", 1], ["Mi número de teléfono", 1], ["Mi libro favorito", 0]],
              "Gustos y aficiones se pueden contar. Dirección, teléfono y contraseñas son datos personales: se guardan."),
            E("Un juego online te pide tu nombre completo y tu dirección para darte monedas. ¿Qué haces?", ["Los escribo, quiero las monedas", "No los doy y se lo cuento a un adulto", "Pongo solo la dirección"], 1,
              "Ningún juego necesita tu dirección. Esos datos pueden acabar en manos de cualquiera."),
            E("En internet, ¿qué nombre usas?", ["Un apodo, como «Ardilla Veloz»", "Mi nombre y apellidos", "Mi dirección"], 0,
              "Un apodo te protege: nadie sabe quién eres."),
            E("¿Qué foto de perfil es más segura?", ["Un dibujo o un avatar", "Una foto de mi cara con el uniforme", "Una foto de mi casa"], 0,
              "Un avatar no da pistas de quién eres ni dónde estás.")
          ] },
        { id: "patio", ciudad: "Valencia", nombre: "El patio digital", guia: "caramelo", i5: "4.2.3", i6: "4.2.2",
          intro: "En internet también hay un patio. Vamos a cuidarnos entre todos.",
          items: [
            E("En el chat de clase alguien escribe algo feo sobre un compañero. ¿Qué haces?", ["Lo reenvío para que lo vean más", "No lo difundo y se lo cuento a un adulto", "Escribo algo peor"], 1,
              "Reenviar también hace daño. Lo mejor: no difundirlo, apoyar al compañero y avisar a un adulto."),
            { t: "ordena", txt: "Alguien te manda mensajes que te molestan. Elige los 3 pasos que harías (hay uno que NO se hace).",
              pasos: ["No contesto", "Hago una captura para guardar la prueba", "Se lo cuento a un adulto de confianza"], trampas: ["Lo borro todo y me lo callo"], antes: [],
              exp: "Parar, guardar la prueba y pedir ayuda. Callárselo no lo soluciona." },
            E("¿Puedes subir a internet una foto de tu amiga sin preguntarle?", ["Sí, si sale guapa", "No: primero le pido permiso", "Sí, si la subo de noche"], 1,
              "Antes de publicar una foto de otra persona hay que pedirle permiso.", I("4.2.3", "4.2.1")),
            E("¿Qué es el ciberacoso?", ["Molestar, insultar o burlarse de alguien una y otra vez por internet", "Un juego en equipo", "Mandar un emoji"], 0,
              "Cuando se repite y hace daño, es ciberacoso. Siempre se cuenta a un adulto.")
          ] },
        { id: "huella", ciudad: "Andorra", nombre: "Huella digital", guia: "pini",
          intro: "Mis huellas en el barro se borran con la lluvia. Las de internet, ¡no!",
          items: [
            E("Lo que subes a internet…", ["Se puede quedar mucho tiempo y verlo mucha gente", "Desaparece al día siguiente", "Solo lo ves tú"], 0,
              "Por eso hay que pensarlo antes de publicar."),
            E("Antes de publicar algo, piensa…", ["¿Me importaría que lo viera mi profe o mi abuela?", "¿Tiene muchos colores?", "Nada"], 0,
              "Si no te gustaría que lo vieran ellos, mejor no lo subas."),
            CL("¿Lo subes o no?", ["😀 Lo subo", "🔒 No lo subo"],
              [["Un dibujo de mi perro", 0], ["Una foto de mi pasaporte", 1], ["La foto de la puerta de mi casa con el número", 1], ["Una canción que he inventado", 0]],
              "Documentos y lugares donde vives no se publican."),
            E("¿Puedes abrirte cualquier red social con 11 años?", ["No: la mayoría piden 14 años o más; hay que esperar o usarlas con la familia", "Sí, todas, sin preguntar", "Sí, si mientes en la edad"], 0,
              "La edad mínima está para protegerte.")
          ] }
      ],
      medio: [
        { id: "datos", ciudad: "Hamburgo", nombre: "La mochila de datos", guia: "caramelo",
          intro: "Todo lo que subimos deja huella, como las mías en el barro. ¡Mira qué llevas en la mochila!",
          items: [
            CL("¿Lo publicas o te lo guardas?", ["😀 Lo publico", "🔒 Me lo guardo"],
              [["Mi apodo del juego: «Ardilla Veloz»", 0], ["Una foto de mi casa con el número del portal", 1], ["El dibujo que he hecho en clase", 0],
               ["Dónde estoy ahora mismo (mi ubicación)", 1], ["El nombre de mi cole y mi clase", 1], ["Mi película favorita", 0]],
              "Con tu ubicación, tu casa o tu cole, alguien que no conoces podría saber dónde encontrarte."),
            E("¿Qué es la huella digital?", ["La marca del dedo en la pantalla", "El rastro de lo que publico y hago en internet, que puede quedarse mucho tiempo", "Un tipo de contraseña"], 1,
              "Lo que subes deja rastro y puede verlo mucha gente durante años. Piensa antes de publicar."),
            E("Un concurso de internet pide: nombre, edad, dirección, teléfono y una foto. ¿Qué haces?", ["Lo relleno todo rápido", "Se lo enseño a mi familia antes de rellenar nada", "Pongo los datos de un amigo"], 1,
              "Con tantos datos, es mejor que lo vea un adulto. Y nunca se ponen los datos de otra persona.")
          ] },
        { id: "patio", ciudad: "Múnich", nombre: "El patio digital", guia: "caramelo", i5: "4.2.3", i6: "4.2.2",
          intro: "Cuando alguien lo pasa mal en la red, la Ciberpatrulla sabe qué hacer.",
          items: [
            { t: "ordena", txt: "Te están acosando por un chat. Elige los 4 pasos que harías y ponlos en el orden en que los harías (sobran dos que NO se hacen).",
              pasos: ["Paro: no contesto", "Guardo pruebas (capturas)", "Bloqueo y denuncio en la aplicación", "Se lo cuento a un adulto de confianza"],
              trampas: ["Contesto con insultos", "Reenvío el mensaje a la clase"], antes: [[1, 2]],
              exp: "Lo importante: guardar las pruebas ANTES de bloquear, porque al bloquear puedes perder los mensajes. Contárselo a un adulto vale en cualquier momento." },
            E("Alguien ha creado un perfil con tu nombre y tu foto y escribe cosas feas. ¿Cómo se llama esto?", ["Suplantación de identidad", "Una broma sin importancia", "Netiqueta"], 0,
              "Hacerse pasar por otra persona es suplantación. Se denuncia y se cuenta a un adulto."),
            E("Ves que en un grupo se burlan de un compañero todos los días. ¿Qué haces?", ["Me río para no quedar mal", "No lo difundo, apoyo a mi compañero y aviso a un adulto", "Me salgo y me olvido"], 1,
              "Quien mira y calla también cuenta. Apoyar y avisar ayuda a parar el acoso."),
            E("Un grupo de clase decide no dejar entrar a un compañero en el chat para dejarlo solo. ¿Es ciberacoso?", ["Sí, dejar fuera a alguien a propósito también hace daño", "No, es una broma", "Solo si hay insultos"], 0,
              "Excluir a alguien una y otra vez también es acoso.")
          ] },
        { id: "perfil", ciudad: "Colonia", nombre: "Perfil de la Ciberpatrulla", guia: "caramelo",
          intro: "Vamos a revisar los ajustes de un perfil. ¡Que no se escape ningún dato!",
          items: [
            { t: "perfil", txt: "Deja este perfil seguro: activa lo que protege y desactiva lo que da pistas.",
              ajustes: [{ x: "🔒 Cuenta privada", on: true }, { x: "📍 Compartir mi ubicación en tiempo real", on: false }, { x: "🪪 Mi nombre completo en el perfil", on: false },
                { x: "🙈 Que solo mis amigos vean mis fotos", on: true }, { x: "📞 Mostrar mi teléfono", on: false }],
              exp: "Privado, solo amigos y sin datos personales a la vista." },
            E("Un desconocido comenta todas tus fotos y te pide quedar. ¿Qué haces?", ["Quedo con él", "No contesto, lo bloqueo y se lo cuento a mi familia", "Le doy mi dirección"], 1,
              "Nunca se queda con alguien conocido solo por internet.", I("4.2.2", "4.2.2")),
            E("Una cuenta famosa sortea un móvil si le mandas tus datos por privado. ¿Qué haces?", ["Se los mando", "No mando datos sin preguntar a mi familia: puede ser una trampa", "Le mando los de mi hermano"], 1,
              "Muchos sorteos falsos sirven para conseguir datos.")
          ] }
      ],
      dificil: [
        { id: "datos", ciudad: "La Valeta", nombre: "La mochila de datos", guia: "caramelo",
          intro: "Vamos a configurar mi perfil de la red social del plan lector. ¡Que quede bien seguro!",
          items: [
            { t: "perfil", txt: "Deja el perfil de Caramelo seguro: activa lo que protege y desactiva lo que da pistas sobre él.",
              ajustes: [{ x: "🔒 Cuenta privada (solo me ven mis amigos)", on: true }, { x: "📍 Mostrar dónde estoy", on: false },
                { x: "🪪 Usar mi nombre y apellidos como usuario", on: false }, { x: "🎨 Foto de perfil: un avatar dibujado", on: true },
                { x: "✉️ Que cualquiera me pueda escribir", on: false }, { x: "🎂 Mostrar mi fecha de nacimiento", on: false }],
              exp: "Cuenta privada, avatar y apodo; sin ubicación, sin nombre real y sin fecha de nacimiento." },
            CL("¿Lo publicas o no?", ["😀 Lo publico", "⛔ No lo publico"],
              [["Un vídeo de mi perro haciendo trucos (no se ve mi casa)", 0], ["Una foto de mi billete de avión con el código de reserva", 1],
               ["Un selfi con el uniforme y el nombre del cole", 1], ["Mi dibujo de Europa para el concurso", 0], ["La captura de una conversación privada de un amigo", 1, I("4.2.3", "4.2.1")]],
              "Códigos, lugares y conversaciones de otros no se publican."),
            E("Quieres subir una foto de la excursión en la que salen tus compañeros. ¿Qué haces?", ["La subo, salimos todos bien", "Pido permiso a cada uno (y a sus familias) antes", "La subo y luego pregunto"], 1,
              "La imagen de cada persona es suya: sin permiso, no se publica.", I("4.2.3", "4.2.1")),
            E("Borras una foto que subiste hace un mes. ¿Ha desaparecido para siempre?", ["Sí, del todo", "No siempre: alguien pudo guardarla o compartirla", "Solo si apago el móvil"], 1,
              "Lo que se publica puede copiarse. Por eso hay que pensarlo antes.")
          ] },
        { id: "patio", ciudad: "Nicosia", nombre: "El patio digital", guia: "caramelo", i5: "4.2.3", i6: "4.2.2",
          intro: "Entrenamiento de convivencia de expertos. ¡Demuéstralo!",
          items: [
            { t: "ordena", txt: "Protocolo de la Ciberpatrulla ante el ciberacoso. Elige los 5 pasos y ponlos en el orden en que los harías (sobran dos).",
              pasos: ["Paro y no contesto", "Guardo pruebas (capturas con la fecha)", "Bloqueo a quien me acosa", "Lo denuncio en la red social", "Se lo cuento a un adulto de confianza"],
              trampas: ["Le respondo para que pare", "Publico su foto para vengarme"], antes: [[1, 2], [1, 3]],
              exp: "Lo importante: guardar las pruebas ANTES de bloquear y de denunciar, porque luego puedes perder los mensajes. Lo demás puede ir en otro orden. Vengarse empeora las cosas." },
            E("Alguien entra en tu cuenta y escribe a tus amigos como si fueras tú. ¿Qué haces primero?", ["Nada, ya se cansará", "Cambio la contraseña, aviso a un adulto y digo a mis contactos que no era yo", "Hago lo mismo con su cuenta"], 1,
              "Recuperar la cuenta, pedir ayuda y avisar a los contactos frena la suplantación."),
            E("Te mandan una foto que deja en ridículo a un compañero. ¿Qué haces?", ["La reenvío, es graciosa", "No la reenvío, la borro y aviso a un adulto", "La guardo para más tarde"], 1,
              "Si la reenvías, tú también haces daño. Romper la cadena es de valientes."),
            E("Necesitas ayuda por un problema en internet (acoso, cuenta robada…). ¿A qué teléfono gratuito puede llamar tu familia?", ["Al 017, la línea de ayuda en ciberseguridad", "Al número que salga en un anuncio", "A nadie, hay que callarse"], 0,
              "El 017 es una línea gratuita y confidencial para dudas y problemas de ciberseguridad.")
          ] },
        { id: "cabeza", ciudad: "Reikiavik", nombre: "Redes con cabeza", guia: "pini", i5: "4.2.3", i6: "4.2.2",
          intro: "Una misión en el norte: usar las redes con cabeza.",
          items: [
            E("Un reto viral pide hacer algo peligroso y grabarlo. ¿Qué haces?", ["Lo hago para tener «me gusta»", "No lo hago ni lo comparto, y lo cuento a un adulto", "Reto a mis amigos"], 1,
              "Ningún «me gusta» vale más que tu salud."),
            E("Un amigo comparte un vídeo en el que se burlan de alguien. Si le das a «me gusta»…", ["También participas en el acoso", "No pasa nada", "Le ayudas"], 0,
              "Cada «me gusta» o reenvío hace más grande el daño."),
            E("¿Qué hace el algoritmo de una red social?", ["Elige qué te enseña según lo que miras, para que pases más tiempo", "Nada", "Protege tu contraseña"], 0,
              "Saberlo te ayuda a decidir cuánto tiempo pasas en ella.", I("4.2.2", "4.2.1")),
            CL("¿Buena o mala huella digital?", ["👍 Buena huella", "👎 Mala huella"],
              [["Un comentario amable en el blog del cole", 0], ["Un insulto en un vídeo", 1], ["Un trabajo de clase publicado con permiso", 0], ["Una foto de otra persona sin permiso", 1]],
              "Lo que publicas habla de ti. ¡Que sea algo de lo que estés orgulloso!", I("4.2.2", "4.2.1"))
          ] }
      ]
    },
    ac: [
      { id: "ac-datos", ciudad: "Barcelona", nombre: "Mis secretos", guia: "caramelo", i5: "4.2.2",
        intro: "Soy Caramelo. Hay cosas que no se dicen en internet.",
        items: [
          CL("¿Lo digo o me lo guardo?", ["😀 Lo digo", "🔒 Me lo guardo"], [["🎨 Mi color favorito", 0], ["🏠 Dónde vivo", 1], ["📞 Mi teléfono", 1], ["🐶 Mi animal favorito", 0]],
            "Dónde vives y tu teléfono son secretos."),
          E("En un juego, ¿qué foto pones?", ["🐿️ Un dibujo", "🤳 Mi cara"], 0, "¡Muy bien! Un dibujo."),
          E("Un juego te pide dónde vives.", ["🙋 Aviso a un adulto", "⌨️ Lo escribo"], 0, "Muy bien. No lo escribas y avisa.")
        ] },
      { id: "ac-patio", ciudad: "Valencia", nombre: "El patio digital", guia: "caramelo", i5: "4.2.3",
        intro: "En internet nos cuidamos.",
        items: [
          E("Alguien te escribe algo feo 😢.", ["🙋 Se lo cuento a un adulto", "😡 Le contesto feo"], 0, "Muy bien. Cuéntaselo a un adulto."),
          E("¿Contestas a quien te molesta?", SI_NO, 1, "No contestes. Pide ayuda."),
          E("Se ríen de un compañero en internet.", ["🤝 Le ayudo y aviso", "😂 Me río también"], 0, "¡Muy bien! Le ayudas y avisas."),
          E("Lo que subes a internet…", ["📌 Se queda", "💨 Se borra solo"], 0, "Sí. Se queda. Piensa antes de subir.", I("4.2.2"))
        ] }
    ]
  }
  ];
})();

// Una parada por su slug.
window.CIBER_PARADA = (slug) => (window.CIBER_PARADAS || []).find((p) => p.slug === slug) || null;
// Nombre en la hoja: el trimestre (SA) va delante para que el Excel lo ponga en su trimestre.
window.CIBER_DESTINO = (p) => `Piensa · Ciberpatrulla · SA${p.trimestre} ${p.corto}`;
// Indicadores que evalúa una parada en un curso ("5", "6", "5º" o "6º"); con ac, los de la versión con dibujos (solo 5.º).
window.CIBER_INDICADORES = function (curso, slug, ac) {
  const p = window.CIBER_PARADA(slug); if (!p) return [];
  const k = /6/.test(String(curso)) ? "i6" : "i5", out = [];
  const add = (c) => { if (c && out.indexOf(c) < 0) out.push(c); };
  const misiones = ac ? p.ac : [].concat(p.niveles.facil, p.niveles.medio, p.niveles.dificil);
  misiones.forEach((e) => e.items.forEach((it) => {
    add(it[k] || e[k] || p[k]); (it.fichas || []).forEach((f) => add(f[k] || it[k] || e[k] || p[k]));
  }));
  return out.sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
};
