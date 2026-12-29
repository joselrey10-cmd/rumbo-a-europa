/*
  CIBERPATRULLA PINI · CONTENIDO DEL JUEGO (editable)
  ---------------------------------------------------
  Juego propio de ciberseguridad para 5.º y 6.º (solo alumnado). Tres niveles: fácil, medio y difícil.
  Cada nivel tiene 6 estaciones (una por tema) en 6 ciudades de Europa.

  · Cada pregunta o ficha lleva el indicador de logro de 5.º (i5) y de 6.º (i6) que evalúa
    (códigos de js/indicadores.js). Si una estación no dice nada, vale el i5/i6 de la estación.
  · Nota de cada indicador en un nivel = aciertos ÷ preguntas de ese indicador × techo del nivel.
    Cada pregunta se contesta una sola vez: los fallos cuentan.
  · TECHO (pedido del profe, 29-dic): fácil hasta 2,5 · medio hasta 4 · difícil hasta 5.
    En el indicador vale el mejor nivel.
  · Personajes: GUIAS (cambia nombre, foto o frase sin tocar nada más).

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
  TECHO: { facil: 2.5, medio: 4, dificil: 5 },
  NIVELES_EN_ORDEN: true,     // el medio se abre al terminar el fácil con media ≥ MEDIA_MINIMA (sobre 5); el difícil, igual con el medio
  MEDIA_MINIMA: 2.5,
  ENVIO: true,                // manda las notas a la hoja del profe (false = solo se ven en este ordenador)
  DESTINO: "Piensa · Ciberpatrulla Pini"
};

window.CIBER_GUIAS = {
  pini:     { nombre: "Pini",     foto: "../img/pini.png",               rol: "Líder de la Ciberpatrulla" },
  caramelo: { nombre: "Caramelo", foto: "img/caramelo.jpg",              rol: "Experto en convivir en la red" },
  cartonio: { nombre: "Cartonio", foto: "img/cartonio.jpg",              rol: "Inventor de escudos digitales" },
  max:      { nombre: "Max",      foto: "img/max.jpg",                   rol: "Olfateador de mensajes trampa" },
  frijolito:{ nombre: "Frijolito",foto: "img/frijolito.jpg",             rol: "Vigía de las webs" }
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

// Fichas para construir contraseñas (estación «Caja fuerte»).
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

window.CIBER_NIVELES = [
  /* ===================================================== FÁCIL ===================================================== */
  {
    id: "facil", nombre: "Fácil", titulo: "Patrulla junior", ruta: "Ruta del Atlántico", color: "#2f8f5b",
    intro: "Primer viaje de la Ciberpatrulla. Aprende las reglas básicas para navegar seguro.",
    estaciones: [
      { id: "clave", ciudad: "Lisboa", nombre: "La caja fuerte de claves", guia: "cartonio", i5: "4.1.1", i6: "4.1.1",
        intro: "¡Hola! Soy Cartonio. Guardo los secretos en cajas de cartón muy fuertes… pero la mejor caja fuerte es una buena contraseña.",
        items: [
          { t: "elige", txt: "¿Cuál de estas contraseñas es más difícil de adivinar?", ops: ["123456", "pini", "nubeTigre7salta"], ok: 2,
            exp: "Varias palabras juntas con un número son mucho más difíciles de adivinar que «123456» o un nombre." },
          { t: "elige", txt: "Tu mejor amigo te pide tu contraseña de Educacyl para ayudarte con un juego. ¿Qué haces?",
            ops: ["Se la doy, es mi amigo", "No se la doy: mi contraseña solo la sabemos mi familia y yo", "Se la escribo en un papel"], ok: 1,
            exp: "Las contraseñas no se comparten, ni con los amigos. Si alguien la sabe, puede entrar como si fueras tú." },
          { t: "clave", txt: "Construye una contraseña con al menos 2 palabras y un número. Tiene que tener 10 letras o más.",
            reglas: { min: 10, palabras: 2, num: true } },
          { t: "elige", txt: "¿Dónde NO debes apuntar tu contraseña?", ops: ["En un pósit pegado en la pantalla", "En un sitio seguro que conoce mi familia", "En mi memoria"], ok: 0,
            exp: "Un pósit en la pantalla lo puede leer cualquiera que pase por delante." }
        ] },
      { id: "buzon", ciudad: "Oporto", nombre: "El buzón de Max", guia: "max", i5: "4.1.4", i6: "4.1.3",
        intro: "¡Guau! Soy Max y tengo muy buen olfato para las trampas. Ayúdame a separar los mensajes fiables de los peligrosos.",
        items: [
          { t: "mensaje", tipo: "correo", de: "Tu profe de TIAC <profe.tiac@educa.jcyl.es>", asunto: "Tarea de mañana",
            cuerpo: "Hola, tripulación: mañana traed los auriculares para grabar el pódcast. ¡Un saludo!", trampa: false,
            exp: "Es de una dirección del cole (@educa.jcyl.es), no pide datos ni mete prisa: es fiable." },
          { t: "mensaje", tipo: "correo", de: "Premios Superjuegos <premios@super-juegos-gratis.xyz>", asunto: "¡¡HAS GANADO UNA CONSOLA!!",
            cuerpo: "Pulsa aquí en los próximos 5 minutos y escribe tu dirección de casa para recibirla.", trampa: true, pistas: ["rem", "premio", "prisa", "datos"],
            exp: "Nadie regala consolas por correo. Remitente raro, premio, prisa y te pide la dirección: ¡trampa!" },
          { t: "mensaje", tipo: "sms", de: "Número desconocido", cuerpo: "Hola, soy tu primo, he cambiado de número. Pásame el código de 6 cifras que te acaba de llegar.", trampa: true, pistas: ["rem", "datos"],
            exp: "Los códigos que te llegan al móvil no se dan nunca. Si de verdad es tu primo, que te llame tu familia." },
          { t: "mensaje", tipo: "correo", de: "Biblioteca del cole <biblioteca@educa.jcyl.es>", asunto: "Libros nuevos en la biblioteca",
            cuerpo: "Han llegado 20 libros nuevos de aventuras. Podéis pedirlos en el recreo.", trampa: false,
            exp: "Remitente del cole, información normal y sin pedir nada: fiable." }
        ] },
      { id: "web", ciudad: "Madrid", nombre: "El navegador vigía", guia: "frijolito", i5: "4.1.3", i6: "4.1.3",
        intro: "Soy Frijolito. Desde debajo de mi sombrero lo veo todo: antes de entrar en una web, mira la dirección y el candado.",
        items: [
          { t: "web", url: "https://www.educa.jcyl.es", candado: true, titulo: "Portal de Educación de Castilla y León",
            texto: "Noticias, calendario escolar y acceso a tu cuenta Educacyl.", entrar: true,
            exp: "Dirección conocida, con candado y «https»: es la web oficial." },
          { t: "web", url: "http://juegos-gratis-ya.win/descarga", candado: false, titulo: "¡¡1000 JUEGOS GRATIS!!",
            texto: "Escribe la contraseña de tu correo para empezar la descarga.", entrar: false,
            exp: "Sin candado, nombre raro y te pide la contraseña del correo. ¡Sal de ahí y avisa a un adulto!" },
          { t: "elige", txt: "¿Qué significa el candado 🔒 al lado de la dirección de una web?",
            ops: ["Que lo que escribo viaja protegido (cifrado)", "Que la web es de la policía", "Que no puedo entrar"], ok: 0,
            exp: "El candado y el «https» dicen que la conexión va protegida. Aun así, hay que mirar que la dirección sea la de verdad." },
          { t: "web", url: "https://www.rae.es", candado: true, titulo: "Real Academia Española",
            texto: "Diccionario de la lengua española. Busca el significado de una palabra.", entrar: true,
            exp: "Web oficial conocida, con candado: puedes entrar a buscar palabras." }
        ] },
      { id: "datos", ciudad: "Burdeos", nombre: "La mochila de datos", guia: "caramelo", i5: "4.2.2", i6: "4.2.1",
        intro: "¡Hola! Soy Caramelo. En mi mochila llevo cosas que puedo enseñar… y otras que me guardo solo para mí.",
        items: [
          { t: "clasifica", txt: "¿Lo puedes contar en internet o te lo guardas?", cajas: ["😀 Lo puedo contar", "🔒 Me lo guardo"],
            fichas: [
              { x: "Mi color favorito", c: 0 }, { x: "Mi dirección de casa", c: 1 }, { x: "Mi contraseña", c: 1 },
              { x: "Mi número de teléfono", c: 1 }, { x: "Mi libro favorito", c: 0 }
            ], exp: "Gustos y aficiones se pueden contar. Dirección, teléfono y contraseñas son datos personales: se guardan." },
          { t: "elige", txt: "Un juego online te pide tu nombre completo y tu dirección para darte monedas. ¿Qué haces?",
            ops: ["Los escribo, quiero las monedas", "No los doy y se lo cuento a un adulto", "Pongo solo la dirección"], ok: 1,
            exp: "Ningún juego necesita tu dirección. Esos datos pueden acabar en manos de cualquiera." }
        ] },
      { id: "patio", ciudad: "Lyon", nombre: "El patio digital", guia: "caramelo", i5: "4.2.3", i6: "4.2.2",
        intro: "En internet también hay un patio. Vamos a cuidarnos entre todos.",
        items: [
          { t: "elige", txt: "En el chat de clase alguien escribe algo feo sobre un compañero. ¿Qué haces?",
            ops: ["Lo reenvío para que lo vean más", "No lo difundo y se lo cuento a un adulto", "Escribo algo peor"], ok: 1,
            exp: "Reenviar también hace daño. Lo mejor: no difundirlo, apoyar al compañero y avisar a un adulto." },
          { t: "ordena", txt: "Alguien te manda mensajes que te molestan. Elige los 3 pasos que harías (hay uno que NO se hace).",
            pasos: ["No contesto", "Hago una captura para guardar la prueba", "Se lo cuento a un adulto de confianza"],
            trampas: ["Lo borro todo y me lo callo"], antes: [],
            exp: "Parar, guardar la prueba y pedir ayuda. Callárselo no lo soluciona." },
          { t: "elige", txt: "¿Puedes subir a internet una foto de tu amiga sin preguntarle?", i6: "4.2.1",
            ops: ["Sí, si sale guapa", "No: primero le pido permiso", "Sí, si la subo de noche"], ok: 1,
            exp: "Antes de publicar una foto de otra persona hay que pedirle permiso." }
        ] },
      { id: "bulos", ciudad: "París", nombre: "Cazabulos", guia: "pini", i5: "2.1.3", i6: "1.1.3",
        intro: "Última parada: ¡París! Aquí cazamos noticias falsas, los bulos.",
        items: [
          { t: "elige", txt: "Te llega: «¡URGENTE! Mañana no hay cole en toda España. Reenvía a todos». ¿Qué haces?",
            ops: ["Lo reenvío a toda la clase", "Lo compruebo en la web del cole o pregunto a un adulto antes", "Me quedo en casa"], ok: 1,
            exp: "Antes de compartir, se comprueba en un sitio fiable. Si es un bulo, no lo reenvíes." },
          { t: "clasifica", txt: "¿Te fías o lo compruebas antes?", cajas: ["👍 Me fío", "🔍 Lo compruebo"],
            fichas: [
              { x: "El ayuntamiento anuncia en su web, con fecha, que la biblioteca abre el sábado", c: 0 },
              { x: "¡¡INCREÍBLE!! Un gato aprende a hablar inglés en 3 días", c: 1 },
              { x: "Si no reenvías este mensaje, tu móvil se borrará", c: 1 },
              { x: "El cole publica en su web el menú del comedor de enero", c: 0 }
            ], exp: "Si viene de una web oficial con fecha, es fiable. Si es increíble, asusta o pide reenviar, compruébalo." },
          { t: "elige", txt: "¿Cuál es una pista de que una noticia puede ser falsa?",
            ops: ["Tiene autor, fecha y fuente", "El titular está en MAYÚSCULAS y mete prisa", "Sale en varios periódicos serios"], ok: 1,
            exp: "Los bulos suelen gritar (mayúsculas), asustar y meter prisa para que los compartas sin pensar." }
        ] }
    ]
  },

  /* ===================================================== MEDIO ===================================================== */
  {
    id: "medio", nombre: "Medio", titulo: "Agente de la red", ruta: "Ruta del Norte", color: "#e07a1f",
    intro: "Ahora las trampas están mejor escondidas. En los mensajes trampa, además, tendrás que señalar las pistas.",
    estaciones: [
      { id: "clave", ciudad: "Bruselas", nombre: "La caja fuerte de claves", guia: "cartonio", i5: "4.1.1", i6: "4.1.1",
        intro: "Mis cajas de cartón ahora llevan triple cerrojo. ¿Sabes hacer una frase secreta?",
        items: [
          { t: "clave", txt: "Construye una frase secreta: 3 palabras o más, alguna mayúscula (botón Aa), un número y un símbolo. Mínimo 12 caracteres y sin datos personales.",
            reglas: { min: 12, palabras: 3, may: true, num: true, sim: true } },
          { t: "elige", txt: "Si cogemos la primera letra de cada palabra de «Mi perro Toby come 3 galletas» y añadimos un símbolo, sale…",
            ops: ["MpTc3g!", "toby", "123galletas"], ok: 0,
            exp: "Es un truco para recordar contraseñas largas: una frase que solo tú sabes se convierte en una clave difícil." },
          { t: "elige", txt: "¿Es buena idea usar la misma contraseña para todo (correo, juegos, Teams)?",
            ops: ["Sí, así no se me olvida", "No: si la descubren en un sitio, pueden entrar en todos", "Solo si es larga"], ok: 1,
            exp: "Cada cuenta, su contraseña. Si una se escapa, las demás siguen a salvo." },
          { t: "elige", txt: "Has terminado de trabajar en un ordenador del cole. ¿Qué haces antes de irte?", i6: "4.1.2",
            ops: ["Me voy y ya está", "Cierro sesión en todas mis cuentas", "Apago la pantalla"], ok: 1,
            exp: "Si no cierras sesión, el siguiente que se siente puede entrar con tu cuenta." },
          { t: "elige", txt: "Crees que alguien sabe tu contraseña. ¿Qué haces?",
            ops: ["Nada, seguro que no la usa", "La cambio cuanto antes y se lo cuento a un adulto", "Se la digo a más gente para despistar"], ok: 1,
            exp: "Cámbiala enseguida. Así la contraseña vieja ya no sirve." }
        ] },
      { id: "buzon", ciudad: "Ámsterdam", nombre: "El buzón de Max", guia: "max", i5: "4.1.4", i6: "4.1.3",
        intro: "Los tramposos copian nombres de verdad. Fíjate bien en cada detalle y marca las pistas.",
        items: [
          { t: "mensaje", tipo: "correo", de: "Soporte Educacyl <soporte@educacyl-cuentas.com>", asunto: "Tu cuenta se cerrará HOY",
            cuerpo: "Para no perder tu cuenta, escribe tu usuario y tu contraseña en este enlace: educacyl-cuentas.com/entrar", trampa: true, pistas: ["rem", "enl", "prisa", "datos"],
            exp: "Las cuentas del cole son @educa.jcyl.es. Nadie de verdad te pide la contraseña por correo." },
          { t: "mensaje", tipo: "correo", de: "Club de ajedrez <ajedrez@educa.jcyl.es>", asunto: "Torneo del viernes",
            cuerpo: "Os esperamos el viernes a las 16:00 en el gimnasio. Traed la autorización firmada por vuestra familia.", trampa: false,
            exp: "Remitente del cole y un aviso normal. Fiable." },
          { t: "mensaje", tipo: "correo", de: "Tienda MegaCromos <ofertas@megacromos.shop>", asunto: "Sobres GRATIS para ti", i5: "4.3.3",
            cuerpo: "Descarga el archivo adjunto cromos_gratis.exe y consigue 50 sobres.", adjunto: "cromos_gratis.exe", trampa: true, pistas: ["rem", "premio", "adj"],
            exp: "Un archivo .exe es un programa: puede meter un virus en el ordenador. ¡No lo abras!" },
          { t: "mensaje", tipo: "chat", de: "LeoGamer_99 (no lo conoces)", cuerpo: "Te regalo 5000 gemas del juego si me dices tu usuario y tu contraseña 😉", trampa: true, pistas: ["rem", "premio", "datos"],
            exp: "Un desconocido con un regalo a cambio de tu contraseña: es para robarte la cuenta." },
          { t: "elige", txt: "Un archivo que termina en «.exe» y te llega de alguien que no conoces puede ser…", i5: "4.3.3",
            ops: ["Un programa que instala un virus", "Una foto inofensiva", "Un mensaje de voz"], ok: 0,
            exp: "Los .exe son programas. Si no sabes de dónde vienen, no se abren." }
        ] },
      { id: "web", ciudad: "Hamburgo", nombre: "El navegador vigía", guia: "frijolito", i5: "4.1.3", i6: "4.1.3",
        intro: "¡Miau, ojo! Algunas webs trampa también tienen candado. Mira bien el nombre.",
        items: [
          { t: "web", url: "https://www.educa-jcyl-premios.top/login", candado: true, titulo: "Gana una tablet",
            texto: "Escribe tu usuario y contraseña de Educacyl para participar en el sorteo.", entrar: false,
            exp: "Tiene candado, pero el nombre no es el del cole y te pide la contraseña. El candado solo no basta." },
          { t: "web", url: "https://www.aemet.es", candado: true, titulo: "Agencia Estatal de Meteorología",
            texto: "Consulta el tiempo de mañana en tu pueblo.", entrar: true,
            exp: "Web oficial del tiempo, con candado. Puedes entrar." },
          { t: "elige", txt: "Entras en una web y sale: «Usamos cookies». [Aceptar todas] [Rechazar las no necesarias] [Configurar]. ¿Qué pulsas?", i5: "4.2.1", i6: "4.2.1",
            ops: ["Aceptar todas", "Rechazar las no necesarias", "Cierro el ordenador"], ok: 1,
            exp: "Rechazando las no necesarias, la web funciona igual y guarda menos datos sobre ti." },
          { t: "elige", txt: "¿Qué son las cookies de una web?", i5: "4.2.1", i6: "4.2.1",
            ops: ["Pequeños archivos que guardan lo que haces en esa web", "Galletas que te mandan a casa", "Un tipo de antivirus"], ok: 0,
            exp: "Las cookies recuerdan lo que haces (idioma, lo que miras…). Algunas sirven para enseñarte publicidad." },
          { t: "web", url: "http://www.pinitienda.es/pago", candado: false, titulo: "Paga tu pedido",
            texto: "Escribe el número de la tarjeta de tus padres.", entrar: false,
            exp: "Sin candado y pidiendo una tarjeta: sal y avisa a tu familia. Las compras las hace un adulto." }
        ] },
      { id: "datos", ciudad: "Copenhague", nombre: "La mochila de datos", guia: "caramelo", i5: "4.2.2", i6: "4.2.1",
        intro: "Todo lo que subimos deja huella, como las mías en el barro. ¡Mira qué llevas en la mochila!",
        items: [
          { t: "clasifica", txt: "¿Lo publicas o te lo guardas?", cajas: ["😀 Lo publico", "🔒 Me lo guardo"],
            fichas: [
              { x: "Mi apodo del juego: «Ardilla Veloz»", c: 0 }, { x: "Una foto de mi casa con el número del portal", c: 1 },
              { x: "El dibujo que he hecho en clase", c: 0 }, { x: "Dónde estoy ahora mismo (mi ubicación)", c: 1 },
              { x: "El nombre de mi cole y mi clase", c: 1 }, { x: "Mi película favorita", c: 0 }
            ], exp: "Con tu ubicación, tu casa o tu cole, alguien que no conoces podría saber dónde encontrarte." },
          { t: "elige", txt: "¿Qué es la huella digital?",
            ops: ["La marca del dedo en la pantalla", "El rastro de lo que publico y hago en internet, que puede quedarse mucho tiempo", "Un tipo de contraseña"], ok: 1,
            exp: "Lo que subes deja rastro y puede verlo mucha gente durante años. Piensa antes de publicar." },
          { t: "elige", txt: "Un concurso de internet pide: nombre, edad, dirección, teléfono y una foto. ¿Qué haces?",
            ops: ["Lo relleno todo rápido", "Se lo enseño a mi familia antes de rellenar nada", "Pongo los datos de un amigo"], ok: 1,
            exp: "Con tantos datos, es mejor que lo vea un adulto. Y nunca se ponen los datos de otra persona." }
        ] },
      { id: "patio", ciudad: "Berlín", nombre: "El patio digital", guia: "caramelo", i5: "4.2.3", i6: "4.2.2",
        intro: "Cuando alguien lo pasa mal en la red, la Ciberpatrulla sabe qué hacer.",
        items: [
          { t: "ordena", txt: "Te están acosando por un chat. Elige los 4 pasos que harías y ponlos en el orden en que los harías (sobran dos que NO se hacen).",
            pasos: ["Paro: no contesto", "Guardo pruebas (capturas)", "Bloqueo y denuncio en la aplicación", "Se lo cuento a un adulto de confianza"],
            trampas: ["Contesto con insultos", "Reenvío el mensaje a la clase"], antes: [[1, 2]],
            exp: "Lo importante: guardar las pruebas ANTES de bloquear, porque al bloquear puedes perder los mensajes. Contárselo a un adulto vale en cualquier momento." },
          { t: "elige", txt: "Alguien ha creado un perfil con tu nombre y tu foto y escribe cosas feas. ¿Cómo se llama esto?",
            ops: ["Suplantación de identidad", "Una broma sin importancia", "Netiqueta"], ok: 0,
            exp: "Hacerse pasar por otra persona es suplantación. Se denuncia y se cuenta a un adulto." },
          { t: "elige", txt: "Ves que en un grupo se burlan de un compañero todos los días. ¿Qué haces?",
            ops: ["Me río para no quedar mal", "No lo difundo, apoyo a mi compañero y aviso a un adulto", "Me salgo y me olvido"], ok: 1,
            exp: "Quien mira y calla también cuenta. Apoyar y avisar ayuda a parar el acoso." }
        ] },
      { id: "bulos", ciudad: "Praga", nombre: "Cazabulos", guia: "pini", i5: "2.1.3", i6: "1.1.3",
        intro: "Los bulos corren más que yo saltando de pino en pino. ¡A cazarlos!",
        items: [
          { t: "clasifica", txt: "¿Te fías o lo compruebas antes?", cajas: ["👍 Me fío", "🔍 Lo compruebo"],
            fichas: [
              { x: "Noticia con autor y fecha que también sale en otros medios", c: 0 },
              { x: "Audio: «Mi tío, que es médico, dice que…» (no dice quién es)", c: 1 },
              { x: "Foto de un tiburón nadando por una calle inundada, sin fuente", c: 1 },
              { x: "La web del Ministerio de Educación publica el calendario escolar", c: 0 }
            ], exp: "Sin autor ni fuente, o con algo increíble, toca comprobar." },
          { t: "elige", txt: "Una inteligencia artificial te da un dato para tu trabajo. ¿Qué haces?", i6: "1.1.2",
            ops: ["Lo copio tal cual", "Lo compruebo en otra web fiable antes de usarlo", "Le pregunto otra vez hasta que me guste"], ok: 1,
            exp: "Las IA a veces se equivocan o se inventan datos. Siempre se comprueba en una fuente fiable." },
          { t: "elige", txt: "¿Qué haces ANTES de compartir una noticia?",
            ops: ["Miro quién la escribe, la fecha y si sale en otro medio", "La comparto si tiene muchos «me gusta»", "La comparto si me la manda un amigo"], ok: 0,
            exp: "Autor, fecha y otra fuente: los tres superpoderes del cazabulos." }
        ] }
    ]
  },

  /* ===================================================== DIFÍCIL ===================================================== */
  {
    id: "dificil", nombre: "Difícil", titulo: "Experto en ciberseguridad", ruta: "Ruta del Este", color: "#c8102e",
    intro: "La misión más dura: trampas muy bien disfrazadas, virus y bulos hechos con inteligencia artificial.",
    estaciones: [
      { id: "clave", ciudad: "Viena", nombre: "La caja fuerte de claves", guia: "cartonio", i5: "4.1.1", i6: "4.1.1",
        intro: "He inventado un escudo de dos capas. ¿Sabes qué es la verificación en dos pasos?",
        items: [
          { t: "clave", txt: "Contraseña de experto: 3 palabras o más, mayúscula, número y símbolo, 14 caracteres o más y sin datos personales.",
            reglas: { min: 14, palabras: 3, may: true, num: true, sim: true } },
          { t: "elige", txt: "¿Qué es la verificación en dos pasos?",
            ops: ["Escribir la contraseña dos veces", "Además de la contraseña, pedir un código que llega a otro aparato o a una app", "Tener dos cuentas"], ok: 1,
            exp: "Aunque alguien sepa tu contraseña, sin el segundo código no puede entrar." },
          { t: "elige", txt: "Te llega un código de verificación que no has pedido y alguien te escribe pidiéndotelo. ¿Qué haces?",
            ops: ["Se lo doy, será un error", "No lo doy nunca y aviso a un adulto: alguien intenta entrar en mi cuenta", "Lo publico para saber de quién es"], ok: 1,
            exp: "Si te llega un código sin pedirlo, alguien tiene tu contraseña: no lo des y cámbiala con ayuda." },
          { t: "elige", txt: "¿Qué contraseña es mejor?", ops: ["Pini2015!", "Ardilla2015", "Tres-Pinos-Bailan-Jota#8"], ok: 2,
            exp: "Las dos primeras usan el nombre de la mascota y un año fácil de adivinar. La frase larga con símbolos es la más fuerte." },
          { t: "elige", txt: "Tu familia guarda las contraseñas en un gestor de contraseñas protegido con una clave maestra. Eso es…",
            ops: ["Una forma segura de guardarlas", "Peligrosísimo", "Lo mismo que un pósit"], ok: 0,
            exp: "Un gestor guarda las claves cifradas. Solo hay que recordar una, la maestra, ¡y que sea muy fuerte!" }
        ] },
      { id: "buzon", ciudad: "Budapest", nombre: "El buzón de Max", guia: "max", i5: "4.1.4", i6: "4.1.3",
        intro: "Estos tramposos son profesionales. Algunos casi copian la dirección del cole. ¡Lupa en mano!",
        items: [
          { t: "mensaje", tipo: "sms", de: "PAQUETES-24", cuerpo: "Tu paquete está retenido. Paga 1,99 € hoy o se devolverá: paquetes-envio24.info/pago", trampa: true, pistas: ["enl", "prisa", "datos"],
            exp: "Un enlace raro para pagar con prisa: así roban los datos de las tarjetas." },
          { t: "mensaje", tipo: "correo", de: "Tu profe de TIAC <profe.tiac@educa.jcyl.es>", asunto: "Rúbrica del pódcast",
            cuerpo: "Como os dije en clase, os adjunto la rúbrica del pódcast en PDF.", adjunto: "rubrica_podcast.pdf", trampa: false,
            exp: "Remitente del cole, lo que se habló en clase y un PDF: fiable." },
          { t: "mensaje", tipo: "correo", de: "Tu profe de TIAC <profe.tiac@educa-jcyl.net>", asunto: "URGENTE: tu nota de TIAC",
            cuerpo: "Abre el archivo y activa las macros para ver tu nota antes de esta noche.", adjunto: "notas.zip", trampa: true, pistas: ["rem", "adj", "prisa"],
            exp: "¡Fíjate! «educa-jcyl.net» no es «educa.jcyl.es». Copia el nombre del profe, mete prisa y trae un archivo peligroso." },
          { t: "mensaje", tipo: "chat", de: "Grupo «5.º oficial» (nuevo)", i5: "4.3.3",
            cuerpo: "Instala esta app para ver quién mira tu perfil 👀 miraperfil.apk", adjunto: "miraperfil.apk", trampa: true, pistas: ["enl", "adj", "premio"],
            exp: "Las apps de fuera de la tienda oficial pueden ser espías (spyware). Y nadie puede ver quién mira tu perfil." },
          { t: "elige", txt: "Un programa escondido dentro de un juego «gratis» que abre la puerta de tu ordenador a otros se llama…", i5: "4.3.3",
            ops: ["Troyano", "Antivirus", "Cookie"], ok: 0,
            exp: "Como el caballo de Troya: parece un regalo, pero dentro trae una trampa." },
          { t: "elige", txt: "Un programa que espía lo que escribes y lo que miras se llama…", i5: "4.3.3",
            ops: ["Adware", "Spyware", "Navegador"], ok: 1,
            exp: "Spyware = programa espía. El adware es el que te llena la pantalla de anuncios." },
          { t: "elige", txt: "¿Qué ayuda a proteger el ordenador?", i5: "4.3.3",
            ops: ["Actualizarlo y tener el antivirus activado", "Quitar el antivirus para que vaya más rápido", "Instalar todo lo que encuentre"], ok: 0,
            exp: "Las actualizaciones tapan agujeros de seguridad y el antivirus detecta programas malos." }
        ] },
      { id: "web", ciudad: "Varsovia", nombre: "El navegador vigía", guia: "frijolito", i5: "4.1.3", i6: "4.1.3",
        intro: "Mis ojos de gato ven letras cambiadas y nombres escondidos. ¡Lee la dirección entera!",
        items: [
          { t: "web", url: "https://www.educa.jcyl.es.cuentas-seguras.top/entrar", candado: true, titulo: "Educacyl · Inicia sesión",
            texto: "Tu sesión ha caducado. Vuelve a escribir tu usuario y contraseña.", entrar: false,
            exp: "Lo que manda es el final: «…cuentas-seguras.top». Empieza como la del cole para engañarte." },
          { t: "web", url: "https://www.bibIiotecapini.es", candado: true, titulo: "Biblioteca Pini",
            texto: "Inicia sesión con tu cuenta del cole para reservar libros.", entrar: false,
            exp: "Mira bien: «bibIiotecapini» tiene una I mayúscula en lugar de una l. Es una web disfrazada." },
          { t: "web", url: "https://www.educa.jcyl.es/es/calendario-escolar", candado: true, titulo: "Calendario escolar",
            texto: "Días festivos y vacaciones del curso.", entrar: true,
            exp: "Es la web oficial (termina en educa.jcyl.es y luego viene la página). Puedes entrar." },
          { t: "elige", txt: "Pulsas «Aceptar todas las cookies» en muchas webs. ¿Qué puede pasar?", i5: "4.2.1", i6: "4.2.1",
            ops: ["Nada, no sirven para nada", "Varias empresas guardan lo que haces para enseñarte publicidad", "El ordenador se apaga"], ok: 1,
            exp: "Las cookies de publicidad siguen lo que haces de web en web para conocer tus gustos." },
          { t: "elige", txt: "¿Cómo se borran las cookies del navegador?", i5: "4.2.1", i6: "4.2.1",
            ops: ["Apagando la pantalla", "En Configuración → Privacidad → Borrar datos de navegación", "No se pueden borrar"], ok: 1,
            exp: "En la configuración del navegador puedes borrar cookies e historial." }
        ] },
      { id: "datos", ciudad: "Vilna", nombre: "La mochila de datos", guia: "caramelo", i5: "4.2.2", i6: "4.2.1",
        intro: "Vamos a configurar mi perfil de la red social del plan lector. ¡Que quede bien seguro!",
        items: [
          { t: "perfil", txt: "Deja el perfil de Caramelo seguro: activa lo que protege y desactiva lo que da pistas sobre él.",
            ajustes: [
              { x: "🔒 Cuenta privada (solo me ven mis amigos)", on: true },
              { x: "📍 Mostrar dónde estoy", on: false },
              { x: "🪪 Usar mi nombre y apellidos como usuario", on: false },
              { x: "🎨 Foto de perfil: un avatar dibujado", on: true },
              { x: "✉️ Que cualquiera me pueda escribir", on: false },
              { x: "🎂 Mostrar mi fecha de nacimiento", on: false }
            ], exp: "Cuenta privada, avatar y apodo; sin ubicación, sin nombre real y sin fecha de nacimiento." },
          { t: "clasifica", txt: "¿Lo publicas o no?", cajas: ["😀 Lo publico", "⛔ No lo publico"],
            fichas: [
              { x: "Un vídeo de mi perro haciendo trucos (no se ve mi casa)", c: 0 },
              { x: "Una foto de mi billete de avión con el código de reserva", c: 1 },
              { x: "Un selfi con el uniforme y el nombre del cole", c: 1 },
              { x: "Mi dibujo de Europa para el concurso", c: 0 },
              { x: "La captura de una conversación privada de un amigo", c: 1, i5: "4.2.3" }
            ], exp: "Códigos, lugares y conversaciones de otros no se publican." },
          { t: "elige", txt: "Quieres subir una foto de la excursión en la que salen tus compañeros. ¿Qué haces?", i5: "4.2.3",
            ops: ["La subo, salimos todos bien", "Pido permiso a cada uno (y a sus familias) antes", "La subo y luego pregunto"], ok: 1,
            exp: "La imagen de cada persona es suya: sin permiso, no se publica." },
          { t: "elige", txt: "Borras una foto que subiste hace un mes. ¿Ha desaparecido para siempre?",
            ops: ["Sí, del todo", "No siempre: alguien pudo guardarla o compartirla", "Solo si apago el móvil"], ok: 1,
            exp: "Lo que se publica puede copiarse. Por eso hay que pensarlo antes." }
        ] },
      { id: "patio", ciudad: "Helsinki", nombre: "El patio digital", guia: "caramelo", i5: "4.2.3", i6: "4.2.2",
        intro: "Último entrenamiento de convivencia. Aquí ya sabes mucho: ¡demuéstralo!",
        items: [
          { t: "ordena", txt: "Protocolo de la Ciberpatrulla ante el ciberacoso. Elige los 5 pasos y ponlos en el orden en que los harías (sobran dos).",
            pasos: ["Paro y no contesto", "Guardo pruebas (capturas con la fecha)", "Bloqueo a quien me acosa", "Lo denuncio en la red social", "Se lo cuento a un adulto de confianza"],
            trampas: ["Le respondo para que pare", "Publico su foto para vengarme"], antes: [[1, 2], [1, 3]],
            exp: "Lo importante: guardar las pruebas ANTES de bloquear y de denunciar, porque luego puedes perder los mensajes. Lo demás puede ir en otro orden. Vengarse empeora las cosas." },
          { t: "elige", txt: "Alguien entra en tu cuenta y escribe a tus amigos como si fueras tú. ¿Qué haces primero?",
            ops: ["Nada, ya se cansará", "Cambio la contraseña, aviso a un adulto y digo a mis contactos que no era yo", "Hago lo mismo con su cuenta"], ok: 1,
            exp: "Recuperar la cuenta, pedir ayuda y avisar a los contactos frena la suplantación." },
          { t: "elige", txt: "Te mandan una foto que deja en ridículo a un compañero. ¿Qué haces?",
            ops: ["La reenvío, es graciosa", "No la reenvío, la borro y aviso a un adulto", "La guardo para más tarde"], ok: 1,
            exp: "Si la reenvías, tú también haces daño. Romper la cadena es de valientes." },
          { t: "elige", txt: "Necesitas ayuda por un problema en internet (acoso, cuenta robada…). ¿A qué teléfono gratuito puede llamar tu familia?",
            ops: ["Al 017, la línea de ayuda en ciberseguridad", "Al número que salga en un anuncio", "A nadie, hay que callarse"], ok: 0,
            exp: "El 017 es una línea gratuita y confidencial para dudas y problemas de ciberseguridad." }
        ] },
      { id: "bulos", ciudad: "Estocolmo", nombre: "Cazabulos", guia: "pini", i5: "2.1.3", i6: "1.1.3",
        intro: "Última misión en Estocolmo: ¡bulos hechos con inteligencia artificial! Si la superas, eres experto.",
        items: [
          { t: "clasifica", txt: "¿Te fías o lo compruebas antes?", cajas: ["👍 Me fío", "🔍 Lo compruebo"],
            fichas: [
              { x: "Vídeo de un famoso diciendo algo increíble; la boca no va a la vez que la voz", c: 1 },
              { x: "Artículo de una enciclopedia con las fuentes al final", c: 0 },
              { x: "Captura de una «noticia» sin enlace a la web original", c: 1 },
              { x: "Noticia del periódico de tu provincia con autor y fecha de hoy", c: 0 },
              { x: "Cadena: «Una empresa regala 500 € si reenvías esto a 10 personas»", c: 1 }
            ], exp: "Sin fuente original, con detalles raros o con premios por reenviar: se comprueba antes." },
          { t: "elige", txt: "Las imágenes hechas con inteligencia artificial…", i6: "1.1.2",
            ops: ["Siempre se notan", "Pueden parecer reales: hay que mirar detalles raros (manos, letras, sombras) y buscar la fuente", "Siempre son verdad"], ok: 1,
            exp: "Las IA hacen imágenes muy reales. Busca detalles raros y de dónde sale la imagen." },
          { t: "elige", txt: "¿Qué hace un buen detective de bulos?",
            ops: ["Busca la fuente original, mira la fecha y lo contrasta en otro medio", "Se fía si tiene muchas visitas", "Comparte primero y pregunta después"], ok: 0,
            exp: "Fuente, fecha y contraste. ¡Ya eres experto de la Ciberpatrulla!" }
        ] }
    ]
  }
];

// Indicadores que evalúa el juego en un curso ("5", "6", "5º" o "6º"), en orden. Lo usan el panel del profe, Mis notas y familias.
window.CIBER_INDICADORES = function (curso) {
  const k = /6/.test(String(curso)) ? "i6" : "i5", out = [];
  const add = (c) => { if (c && out.indexOf(c) < 0) out.push(c); };
  window.CIBER_NIVELES.forEach((n) => n.estaciones.forEach((e) => e.items.forEach((it) => {
    add(it[k] || e[k]); (it.fichas || []).forEach((f) => add(f[k] || it[k] || e[k]));
  })));
  return out.sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
};
